import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music, Award, HelpCircle, CheckCircle2, XCircle, RotateCcw, Play } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface AuditoryPitchSimulatorProps {
  difficultyLevel?: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI?: number;
  currentTier?: number;
  soundEnabled?: boolean;
  isPaused?: boolean;
}

export const AuditoryPitchSimulator: React.FC<AuditoryPitchSimulatorProps> = ({
  difficultyLevel = 'intermediate',
  onRecordTrial,
  currentBPI = 680,
  currentTier = 5,
  soundEnabled = true,
  isPaused = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [trialCount, setTrialCount] = useState(0);
  const [audioState, setAudioState] = useState<'idle' | 'playing_tone1' | 'pause' | 'playing_tone2' | 'waiting_choice'>('idle');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [baseFreq, setBaseFreq] = useState<number>(440);
  const [targetFreq, setTargetFreq] = useState<number>(445);
  const [deltaHz, setDeltaHz] = useState<number>(5);
  const [toneStartTime, setToneStartTime] = useState<number>(0);
  const [isHowToOpen, setIsHowToOpen] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);
  const pausedAtRef = useRef<number | null>(null);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const pausedMidToneRef = useRef(false);

  const clearAudioTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearAudioTimers();
    };
  }, []);

  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = Date.now();
      }
      if (audioState !== 'waiting_choice' && audioState !== 'idle') {
        clearAudioTimers();
        pausedMidToneRef.current = true;
      }
      return;
    }

    if (pausedAtRef.current !== null) {
      setToneStartTime((prev) => prev + (Date.now() - (pausedAtRef.current ?? Date.now())));
      pausedAtRef.current = null;
    }

    if (pausedMidToneRef.current && isPlaying) {
      pausedMidToneRef.current = false;
      startNewTrial();
    }
  }, [isPaused, isPlaying, audioState]);

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const playTone = (freq: number, durationMs: number, onEnd?: () => void) => {
    try {
      const ctx = getAudioContext();
      if (!ctx) {
        if (onEnd) setTimeout(onEnd, durationMs);
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Smooth attack and decay envelope to prevent speaker pop
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (durationMs / 1000));

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + (durationMs / 1000));

      const endTimer = window.setTimeout(() => {
        if (onEnd && !isPausedRef.current) onEnd();
      }, durationMs);
      timersRef.current.push(endTimer);
    } catch (e) {
      console.warn('Audio tone synthesis error:', e);
      if (onEnd) {
        const fallbackTimer = window.setTimeout(() => {
          if (!isPausedRef.current) onEnd();
        }, durationMs);
        timersRef.current.push(fallbackTimer);
      }
    }
  };

  const startNewTrial = () => {
    if (isPausedRef.current) return;
    clearAudioTimers();
    setFeedback(null);
    // Base frequency in human vocal / musical range (300Hz - 600Hz)
    const base = Math.floor(320 + Math.random() * 240);
    
    // Frequency delta calibrated to difficulty
    let delta = 8;
    if (difficultyLevel === 'easy') delta = 14 - Math.min(6, streak * 0.5);
    else if (difficultyLevel === 'intermediate') delta = 6 - Math.min(3, streak * 0.3);
    else delta = Math.max(1.5, 3.5 - Math.min(2, streak * 0.2));

    const isHigher = Math.random() > 0.5;
    const target = isHigher ? base + delta : base - delta;

    setBaseFreq(base);
    setTargetFreq(target);
    setDeltaHz(Math.round(delta * 10) / 10);

    // Play Sequence: Tone 1 (450ms) -> Silence (300ms) -> Tone 2 (450ms)
    setAudioState('playing_tone1');
    playTone(base, 450, () => {
      setAudioState('pause');
      const gapTimer = window.setTimeout(() => {
        if (isPausedRef.current) return;
        setAudioState('playing_tone2');
        playTone(target, 450, () => {
          setAudioState('waiting_choice');
          setToneStartTime(Date.now());
        });
      }, 300);
      timersRef.current.push(gapTimer);
    });
  };

  const handleResponse = (choice: 'higher' | 'lower') => {
    if (isPausedRef.current || audioState !== 'waiting_choice') return;

    const latency = Date.now() - toneStartTime;
    const actualIsHigher = targetFreq > baseFreq;
    const isCorrect = (choice === 'higher' && actualIsHigher) || (choice === 'lower' && !actualIsHigher);

    if (isCorrect) {
      triggerHaptic('correct');
      setFeedback('correct');
      setScore((prev) => prev + 120 + Math.round(Math.max(0, (2000 - latency) / 20)));
      setStreak((prev) => prev + 1);
    } else {
      triggerHaptic('tap');
      setFeedback('wrong');
      setStreak(0);
    }

    setTrialCount((prev) => prev + 1);
    onRecordTrial(isCorrect, latency);

    const nextTimer = window.setTimeout(() => {
      if (!isPausedRef.current) startNewTrial();
    }, 900);
    timersRef.current.push(nextTimer);
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setScore(0);
    setStreak(0);
    setTrialCount(0);
    startNewTrial();
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Header and stats */}
      <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-slate-800 rounded-2xl">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
            <Music className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Auditory Pitch Acuity</h4>
            <span className="text-[10px] font-mono text-cyan-400">Δf Sensitivity: {deltaHz} Hz</span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">SCORE</span>
            <strong className="text-cyan-400 font-black">{score}</strong>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">STREAK</span>
            <strong className="text-amber-400 font-black">{streak} 🔥</strong>
          </div>
          <button
            onClick={() => setIsHowToOpen(!isHowToOpen)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isHowToOpen && (
        <div className="p-3 bg-cyan-950/30 border border-cyan-500/30 rounded-2xl text-xs text-slate-300 leading-relaxed space-y-1">
          <strong className="text-cyan-300 block font-mono">PARADIGM: Micro-Tonal Frequency Discrimination</strong>
          <p>
            Listen carefully to two sequential pure tones. Decide whether <strong>Tone 2 is HIGHER or LOWER in pitch</strong> than Tone 1. 
            Calibrates primary auditory cortex (A1) and tonotopic spectral mapping.
          </p>
        </div>
      )}

      {!isPlaying ? (
        <div className="p-8 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-cyan-500/10 border-2 border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Volume2 className="w-8 h-8 animate-bounce" />
          </div>
          <h3 className="text-lg font-black text-white">Test Your Frequency Pitch Acuity</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Trains auditory temporal fidelity, pitch discrimination, and auditory sensory memory buffer.
          </p>
          <button
            onClick={handleStartGame}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase font-mono tracking-wider rounded-xl transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2 mx-auto"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Pitch Discrimination</span>
          </button>
        </div>
      ) : (
        <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-6">
          {/* Animated audio speaker wave display */}
          <div className="py-6 flex flex-col items-center justify-center space-y-3">
            <div className="flex items-center justify-center gap-1.5 h-16">
              {[40, 70, 95, 60, 85, 100, 75, 45, 90, 65, 30].map((h, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-150 ${
                    audioState.startsWith('playing')
                      ? 'bg-cyan-400 shadow-md shadow-cyan-400/50'
                      : 'bg-slate-800'
                  }`}
                  style={{
                    height: audioState.startsWith('playing') ? `${h}%` : '20%',
                    transform: audioState.startsWith('playing') ? `scaleY(${1 + Math.sin(Date.now() / 100 + i) * 0.2})` : 'none'
                  }}
                />
              ))}
            </div>

            <div className="text-xs font-mono font-bold">
              {audioState === 'playing_tone1' && <span className="text-blue-400 animate-pulse">▶ Playing Tone 1 (Reference: {baseFreq} Hz)...</span>}
              {audioState === 'pause' && <span className="text-slate-500">··· Silence Gap ···</span>}
              {audioState === 'playing_tone2' && <span className="text-amber-400 animate-pulse">▶ Playing Tone 2 (Target)...</span>}
              {audioState === 'waiting_choice' && <span className="text-emerald-400">⚡ Was Tone 2 HIGHER or LOWER?</span>}
            </div>
          </div>

          {/* Feedback badge */}
          {feedback && (
            <div className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 ${
              feedback === 'correct' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}>
              {feedback === 'correct' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              <span>{feedback === 'correct' ? `Spot on! Delta: ${deltaHz}Hz` : `Missed! Tone 2 was ${targetFreq > baseFreq ? 'Higher' : 'Lower'}`}</span>
            </div>
          )}

          {/* Response Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              disabled={audioState !== 'waiting_choice'}
              onClick={() => handleResponse('higher')}
              className="py-3.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-mono font-bold text-xs uppercase rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <span>▲ Tone 2 is HIGHER</span>
            </button>
            <button
              disabled={audioState !== 'waiting_choice'}
              onClick={() => handleResponse('lower')}
              className="py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-mono font-bold text-xs uppercase rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <span>▼ Tone 2 is LOWER</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-900">
            <span>Completed Trials: {trialCount}</span>
            <button
              onClick={startNewTrial}
              className="text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Replay Pair</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

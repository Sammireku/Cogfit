import React, { useState, useEffect, useRef } from 'react';
import { Zap, ShieldAlert, Award, HelpCircle, CheckCircle2, XCircle, RotateCcw, Play } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface InhibitionImpulseSimulatorProps {
  difficultyLevel?: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI?: number;
  currentTier?: number;
  soundEnabled?: boolean;
  isPaused?: boolean;
}

type StimulusType = 'go' | 'no_go';

export const InhibitionImpulseSimulator: React.FC<InhibitionImpulseSimulatorProps> = ({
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
  const [trialIndex, setTrialIndex] = useState(0);
  const [commissionErrors, setCommissionErrors] = useState(0); // Pressed on Red/No-Go
  const [omissionErrors, setOmissionErrors] = useState(0); // Missed on Green/Go
  const [currentStimulus, setCurrentStimulus] = useState<{ type: StimulusType; shape: string; color: string } | null>(null);
  const [stimulusTimestamp, setStimulusTimestamp] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isHowToOpen, setIsHowToOpen] = useState(false);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const expireTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const nextSpawnTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const trialActiveRef = useRef<boolean>(false);
  const isPausedRef = useRef<boolean>(isPaused);
  isPausedRef.current = isPaused;
  const wasPausedWhilePlayingRef = useRef<boolean>(false);

  const clearAllTimers = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (expireTimeoutRef.current) {
      clearTimeout(expireTimeoutRef.current);
      expireTimeoutRef.current = null;
    }
    if (nextSpawnTimeoutRef.current) {
      clearTimeout(nextSpawnTimeoutRef.current);
      nextSpawnTimeoutRef.current = null;
    }
  };

  const spawnNextStimulus = () => {
    if (isPausedRef.current) return;
    clearAllTimers();
    trialActiveRef.current = false;
    setCurrentStimulus(null);
    setFeedback(null);

    // Dynamic inter-stimulus jitter interval (500ms - 1200ms)
    const jitter = Math.floor(500 + Math.random() * 650);

    timeoutRef.current = setTimeout(() => {
      if (isPausedRef.current) return;
      // Go frequency is 75% to build prepotent motor habituation; No-Go is 25%
      const isGo = Math.random() > 0.28;
      const type: StimulusType = isGo ? 'go' : 'no_go';

      setCurrentStimulus({
        type,
        shape: isGo ? 'circle' : 'shield',
        color: isGo ? '#10b981' : '#ef4444'
      });

      trialActiveRef.current = true;
      const now = Date.now();
      setStimulusTimestamp(now);

      // Duration target is on-screen before auto-expiring
      let durationMs = 850;
      if (difficultyLevel === 'difficult') durationMs = 600;
      else if (difficultyLevel === 'easy') durationMs = 1100;

      expireTimeoutRef.current = setTimeout(() => {
        if (trialActiveRef.current && !isPausedRef.current) {
          trialActiveRef.current = false;
          // If was a GO stimulus and user did not press -> Omission error
          if (type === 'go') {
            triggerHaptic('tap');
            setFeedback('MISSED GO TARGET!');
            setOmissionErrors((prev) => prev + 1);
            setStreak(0);
            onRecordTrial(false, durationMs);
          } else {
            // Was NO-GO and user successfully withheld -> Correct inhibition!
            triggerHaptic('correct');
            setFeedback('PERFECT INHIBITION! 🛡️');
            setScore((prev) => prev + 100);
            setStreak((prev) => prev + 1);
            onRecordTrial(true, 300);
          }
          setTrialIndex((prev) => prev + 1);
          nextSpawnTimeoutRef.current = setTimeout(spawnNextStimulus, 500);
        }
      }, durationMs);
    }, jitter);
  };

  const handleUserAction = () => {
    if (isPausedRef.current || !trialActiveRef.current || !currentStimulus) return;
    trialActiveRef.current = false;

    clearAllTimers();

    const latency = Date.now() - stimulusTimestamp;

    if (currentStimulus.type === 'go') {
      // Correct Go trigger
      triggerHaptic('correct');
      const speedBonus = Math.max(0, Math.round((700 - latency) / 3));
      setScore((prev) => prev + 80 + speedBonus);
      setStreak((prev) => prev + 1);
      setFeedback(`FAST RESPONSE: ${latency}ms ⚡`);
      onRecordTrial(true, latency);
    } else {
      // False alarm commission error on NO-GO!
      triggerHaptic('tap');
      setCommissionErrors((prev) => prev + 1);
      setStreak(0);
      setFeedback('IMPULSE FAULT: Pressed on NO-GO! 🛑');
      onRecordTrial(false, latency);
    }

    setTrialIndex((prev) => prev + 1);
    nextSpawnTimeoutRef.current = setTimeout(spawnNextStimulus, 600);
  };

  // Pause & resume loop cleanly
  useEffect(() => {
    if (!isPlaying) {
      wasPausedWhilePlayingRef.current = false;
      return;
    }
    if (isPaused) {
      wasPausedWhilePlayingRef.current = true;
      trialActiveRef.current = false;
      clearAllTimers();
      setCurrentStimulus(null);
    } else if (wasPausedWhilePlayingRef.current) {
      wasPausedWhilePlayingRef.current = false;
      spawnNextStimulus();
    }
  }, [isPaused, isPlaying]);

  // Keyboard Spacebar listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isPlaying && !isPaused) {
        e.preventDefault();
        handleUserAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPlaying, isPaused, currentStimulus]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setScore(0);
    setStreak(0);
    setTrialIndex(0);
    setCommissionErrors(0);
    setOmissionErrors(0);
    spawnNextStimulus();
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Header and stats */}
      <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-slate-800 rounded-2xl">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <ShieldAlert className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Inhibition Impulse Control</h4>
            <span className="text-[10px] font-mono text-rose-400">Go / No-Go Motor Gating</span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">SCORE</span>
            <strong className="text-rose-400 font-black">{score}</strong>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">COMMISSIONS</span>
            <strong className="text-amber-400 font-black">{commissionErrors} 🛑</strong>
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
        <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded-2xl text-xs text-slate-300 leading-relaxed space-y-1">
          <strong className="text-rose-300 block font-mono">PARADIGM: Prefrontal Motor Response Inhibition</strong>
          <p>
            When a <strong>GREEN ORB</strong> appears, <strong>TAP IMMEDIATELY / HIT SPACEBAR</strong> as fast as you can.
            When a <strong>RED SHIELD</strong> appears, <strong>DO NOT TAP!</strong> Freeze your motor impulse!
          </p>
        </div>
      )}

      {!isPlaying ? (
        <div className="p-8 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/10 border-2 border-rose-500/30 flex items-center justify-center text-rose-400">
            <Zap className="w-8 h-8 animate-bounce" />
          </div>
          <h3 className="text-lg font-black text-white">Train Motor Impulse Suppression</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Grounded in clinical Go/No-Go paradigms targeting the ventrolateral prefrontal cortex (vlPFC) and basal ganglia motor brakes.
          </p>
          <button
            onClick={handleStartGame}
            className="px-6 py-3 bg-gradient-to-r from-rose-500 to-amber-600 hover:from-rose-400 hover:to-amber-500 text-white font-black text-xs uppercase font-mono tracking-wider rounded-xl transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2 mx-auto"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Go / No-Go Arena</span>
          </button>
        </div>
      ) : (
        <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-6">
          {/* Main Visual Stimulus Stage */}
          <div
            onClick={handleUserAction}
            className="w-full h-64 rounded-2xl bg-slate-900 border-2 border-dashed border-slate-800 flex flex-col items-center justify-center cursor-pointer select-none active:scale-[0.99] transition-all relative overflow-hidden"
          >
            {currentStimulus ? (
              <div className="flex flex-col items-center justify-center space-y-2 animate-in zoom-in-75 duration-100">
                <div
                  className="w-28 h-28 rounded-full flex items-center justify-center shadow-2xl transition-transform active:scale-95"
                  style={{
                    backgroundColor: currentStimulus.color,
                    boxShadow: `0 0 35px ${currentStimulus.color}70`
                  }}
                >
                  {currentStimulus.type === 'go' ? (
                    <Zap className="w-14 h-14 text-slate-950 fill-current animate-pulse" />
                  ) : (
                    <ShieldAlert className="w-14 h-14 text-white fill-current animate-bounce" />
                  )}
                </div>
                <span className="font-mono text-sm font-black uppercase tracking-wider text-white">
                  {currentStimulus.type === 'go' ? 'GO! TAP FAST!' : 'STOP! DO NOT TAP!'}
                </span>
              </div>
            ) : (
              <span className="text-xs font-mono text-slate-600 animate-pulse">
                [ Focus on Center... Standby ]
              </span>
            )}

            {/* Tap cue overlay */}
            <div className="absolute bottom-2 text-[10px] font-mono text-slate-500">
              Tap screen or press [SPACEBAR]
            </div>
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div className={`p-2.5 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 ${
              feedback.includes('FAST') || feedback.includes('PERFECT')
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}>
              <span>{feedback}</span>
            </div>
          )}

          {/* Manual Tap Pad for Mobile */}
          <button
            onClick={handleUserAction}
            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-black text-sm uppercase font-mono tracking-wider rounded-2xl transition-all shadow-lg cursor-pointer active:scale-95"
          >
            ⚡ TAP HERE ON "GO" (PRESS SPACE)
          </button>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-900">
            <span>Trials: {trialIndex}</span>
            <span>Omission Misses: {omissionErrors}</span>
            <span>False-Alarm Commissions: {commissionErrors}</span>
          </div>
        </div>
      )}
    </div>
  );
};

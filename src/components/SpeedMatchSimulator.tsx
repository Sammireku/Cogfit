import React, { useState, useEffect, useRef } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import confetti from 'canvas-confetti';
import { Zap, Flame, Award, CheckCircle, XCircle, HelpCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface SpeedMatchSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

// Cognitive symbols with colors for matching
const SYMBOLS = [
  { char: '▲', color: '#10B981', name: 'Green Triangle' },
  { char: '■', color: '#3B82F6', name: 'Blue Square' },
  { char: '◆', color: '#8B5CF6', name: 'Purple Diamond' },
  { char: '●', color: '#EF4444', name: 'Red Circle' },
  { char: '★', color: '#F59E0B', name: 'Gold Star' },
  { char: '✖', color: '#EC4899', name: 'Pink Cross' },
];

export const SpeedMatchSimulator: React.FC<SpeedMatchSimulatorProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
  isPaused = false,
}) => {
  const { user, progress } = useAuth();
  const profile = AGE_BRACKETS[activeAgeBracket];

  // Game States
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [currentSymbol, setCurrentSymbol] = useState<typeof SYMBOLS[0] | null>(null);
  const [previousSymbol, setPreviousSymbol] = useState<typeof SYMBOLS[0] | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [totalTrials, setTotalTrials] = useState(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const pausedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
    } else if (pausedAtRef.current !== null) {
      const pausedDuration = performance.now() - pausedAtRef.current;
      setStartTime((prev) => prev + pausedDuration);
      pausedAtRef.current = null;
    }
  }, [isPaused, isPlaying]);

  // Time Limit adjusts based on difficulty: Easy gets 4s, Intermediate 2.5s, Difficult 1.5s
  const baseTimeLimit =
    difficultyLevel === 'easy' ? 4.0 : difficultyLevel === 'intermediate' ? 2.5 : 1.5;
  const gameTimeLimit = Math.max(1.0, baseTimeLimit - (currentTier - 1) * 0.1);

  // Web Audio feedback chimes
  const playMatchSound = (isCorrect: boolean) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (isCorrect) {
        // Double-ding
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.08); // A5
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        // Dull synth buzz
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(164.81, ctx.currentTime); // E3
        osc.frequency.exponentialRampToValueAtTime(110.00, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      }
    } catch (e) {}
  };

  const playClickSound = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {}
  };

  const startNewGame = () => {
    setIsPlaying(true);
    setScore(0);
    setStreak(0);
    setTotalTrials(0);
    setFeedback(null);
    setIsCorrectFeedback(null);

    // Initial symbol
    const initial = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    setCurrentSymbol(initial);
    setPreviousSymbol(null);
    setStartTime(performance.now());
  };

  const handleResponse = (isMatchDeclared: boolean) => {
    if (!isPlaying || isPaused || !currentSymbol) return;

    playClickSound();
    const latencyMs = Math.round(performance.now() - startTime);

    // Determine correct answer
    // For the first card, there is no previous card, so it is never a match
    let correct = false;
    if (previousSymbol) {
      const actualMatch = previousSymbol.char === currentSymbol.char;
      correct = isMatchDeclared === actualMatch;
    } else {
      correct = !isMatchDeclared; // If first card, declaring mismatch is correct
    }

    // Update stats
    if (correct) {
      setScore((prev) => prev + 100 + streak * 10);
      setStreak((prev) => prev + 1);
      setFeedback(`CORRECT! +${100 + streak * 10} PTS`);
      setIsCorrectFeedback(true);
      playMatchSound(true);

      if (streak + 1 >= 5) {
        confetti({ particleCount: 15, spread: 35, origin: { y: 0.75 } });
      }
    } else {
      setStreak(0);
      setFeedback('MISMATCH! Focus on the prior shape.');
      setIsCorrectFeedback(false);
      playMatchSound(false);
    }

    onRecordTrial(correct, latencyMs);
    setTotalTrials((prev) => prev + 1);

    // Sync trial results to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'speedmatch',
        correct,
        latencyMs,
        profile.id,
        progress,
        correct ? 100 + streak * 10 : 0
      ).catch((err) => console.error('Error recording speedmatch trial to Firestore:', err));
    }

    // Set up next step
    const nextPrev = currentSymbol;
    setPreviousSymbol(nextPrev);

    // 40% probability of a true match to keep players sharp
    const matchProbability = Math.random() < 0.45;
    let nextSymbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    if (matchProbability && nextPrev) {
      nextSymbol = nextPrev;
    }

    setCurrentSymbol(nextSymbol);
    setStartTime(performance.now());
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      {/* Top HUD */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${
              streak >= 3
                ? 'bg-amber-500/10 border-amber-500/50 text-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.25)] animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="text-[10px] font-mono">Streak: {streak}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">How to Play</span>
          </button>

          <div className="bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800 text-right font-mono">
            <span className="text-[10px] text-slate-400 block">BPI</span>
            <span className="text-xs font-bold text-emerald-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Main Game Card */}
      <div className="my-auto text-center space-y-5 py-4 relative z-10">
        {!isPlaying ? (
          <div className="space-y-4 py-8">
            <div className="w-16 h-16 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/30">
              <Zap className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Speed Match Arena</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                Determine as fast as possible if the current glowing shape matches the shape shown directly before it!
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Start Speed Matching
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-xs font-mono text-slate-400 tracking-wide uppercase">
              Reaction Limit: <span className="text-blue-400 font-bold font-mono">{gameTimeLimit.toFixed(1)}s</span> · Shapes: {totalTrials + 1}
            </div>

            {/* Glowing active symbol canvas */}
            <div className="flex justify-center items-center h-44 w-44 mx-auto rounded-3xl bg-slate-950 border border-slate-800 shadow-inner relative overflow-hidden group">
              <div
                className="absolute inset-0 opacity-15 pointer-events-none filter blur-xl transition-all"
                style={{ backgroundColor: currentSymbol?.color }}
              />
              <span
                key={currentSymbol?.char}
                className="text-7xl font-black select-none animate-in zoom-in-75 duration-100"
                style={{ color: currentSymbol?.color }}
              >
                {currentSymbol?.char}
              </span>
            </div>

            {/* Response actions block */}
            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
              <button
                onClick={() => handleResponse(false)}
                className="py-3 px-5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 hover:text-white font-black rounded-2xl text-sm transition-all transform active:scale-95 cursor-pointer shadow-md"
              >
                ✖ DIFFERENT
              </button>
              <button
                onClick={() => handleResponse(true)}
                className="py-3 px-5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black rounded-2xl text-sm transition-all transform active:scale-95 cursor-pointer shadow-lg shadow-emerald-600/20"
              >
                ✓ MATCH (Yes)
              </button>
            </div>

            {/* Stable fixed-height feedback container */}
            <div className="h-12 flex items-center justify-center max-w-xs mx-auto">
              {feedback ? (
                <div
                  className={`w-full p-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 animate-in fade-in duration-100 ${
                    isCorrectFeedback
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}
                >
                  {isCorrectFeedback ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-red-400" />
                  )}
                  <span>{feedback}</span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-500 font-mono italic">
                  {previousSymbol ? 'Does this match the prior shape?' : 'Tap MATCH for the very first card!'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tutorial modal */}
      <ResponsiveModalShell
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        variant="dark"
        maxWidthClass="max-w-sm"
        title="How to Play Speed Match"
        icon={<Zap className="w-4 h-4 text-blue-400" />}
        footer={
          <button
            type="button"
            onClick={() => setIsTutorialOpen(false)}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Got It — Back to Game
          </button>
        }
      >
        <div className="text-xs space-y-2.5 leading-relaxed text-slate-200">
          <p>
            This speed challenge exercises your <strong>working memory update rate</strong> and <strong>processing speed</strong>.
          </p>
          <p>1. A shape will appear in the center.</p>
          <p>
            2. Tap <strong className="text-emerald-400">MATCH</strong> if the shape is identical to the one shown immediately before.
          </p>
          <p>
            3. Tap <strong className="text-slate-300">DIFFERENT</strong> if they do not match.
          </p>
          <p className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-400 font-mono">
            Tip: The first card has no predecessor, so tap DIFFERENT on card #1!
          </p>
        </div>
      </ResponsiveModalShell>
    </div>
  );
};

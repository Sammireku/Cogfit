import React, { useState, useEffect, useRef } from 'react';
import { ProfileType, StroopStimulus, AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import confetti from 'canvas-confetti';
import { Zap, Flame, Award, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import { GameTutorialModal } from './GameTutorialModal';
import { triggerHaptic } from '../utils/haptics';
import { LevelScoreModal } from './LevelScoreModal';

interface StroopGameSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
}

const COLOR_PALETTE: Record<string, { hex: string; bgClass: string }> = {
  RED: { hex: '#EF4444', bgClass: 'bg-red-500 hover:bg-red-600 text-white animate-in zoom-in-90' },
  BLUE: { hex: '#3B82F6', bgClass: 'bg-blue-500 hover:bg-blue-600 text-white animate-in zoom-in-90' },
  GREEN: { hex: '#10B981', bgClass: 'bg-emerald-500 hover:bg-emerald-600 text-white animate-in zoom-in-90' },
  YELLOW: { hex: '#F59E0B', bgClass: 'bg-amber-500 hover:bg-amber-600 text-white animate-in zoom-in-90' },
  PURPLE: { hex: '#8B5CF6', bgClass: 'bg-purple-500 hover:bg-purple-600 text-white animate-in zoom-in-90' },
  ORANGE: { hex: '#F97316', bgClass: 'bg-orange-500 hover:bg-orange-600 text-white animate-in zoom-in-90' },
  CYAN: { hex: '#06B6D4', bgClass: 'bg-cyan-500 hover:bg-cyan-600 text-white animate-in zoom-in-90' },
  MAGENTA: { hex: '#EC4899', bgClass: 'bg-pink-500 hover:bg-pink-600 text-white animate-in zoom-in-90' },
};

// Synthetic sound generation helper
const playFeedbackSound = (isCorrect: boolean, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isCorrect) {
      // Pleasant high double-beep ding
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else {
      // Low dull synth buzzer
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(146.83, ctx.currentTime); // D3
      osc.frequency.exponentialRampToValueAtTime(98.00, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    }
  } catch (e) {
    console.warn('Audio synthesis skipped:', e);
  }
};

export const StroopGameSimulator: React.FC<StroopGameSimulatorProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
}) => {
  const profile = AGE_BRACKETS[activeAgeBracket];

  // Game States
  const [isPlaying, setIsPlaying] = useState(false);
  const [stimulus, setStimulus] = useState<StroopStimulus | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<number>(profile.stroopTimeLimit + 5);
  const [feedback, setFeedback] = useState<{
    message: string;
    isCorrect: boolean;
    latencyMs: number;
  } | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Floating Score Feedback state
  const [pointsEarnedText, setPointsEarnedText] = useState<string | null>(null);

  // 10-chances Session States
  const [sessionCount, setSessionCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isSessionFinished, setIsSessionFinished] = useState(false);

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const { user, progress } = useAuth();

  // Available colors based on profile and difficulty level
  const getAvailableColorNames = () => {
    const all = Object.keys(COLOR_PALETTE);
    let count = profile.stroopColorCount;
    if (difficultyLevel === 'easy') {
      count = Math.min(3, count);
    } else if (difficultyLevel === 'difficult') {
      count = Math.min(all.length, count + 2);
    }
    return all.slice(0, count);
  };

  // Generate new trial
  const startNewTrial = (currentCount: number, currentCorrect: number) => {
    const colorNames = getAvailableColorNames();
    const targetInkColorName = colorNames[Math.floor(Math.random() * colorNames.length)];

    let wordTextName = colorNames[Math.floor(Math.random() * colorNames.length)];
    if (Math.random() < 0.7 && colorNames.length > 1) {
      while (wordTextName === targetInkColorName) {
        wordTextName = colorNames[Math.floor(Math.random() * colorNames.length)];
      }
    }

    const newStimulus: StroopStimulus = {
      text: wordTextName,
      colorName: targetInkColorName,
      colorHex: COLOR_PALETTE[targetInkColorName].hex,
      isCongruent: targetInkColorName === wordTextName,
    };

    setStimulus(newStimulus);
    setOptions(colorNames);

    // Dynamic timer adjusts to baseline Difficulty Level
    const baseLimit =
      difficultyLevel === 'easy'
        ? profile.stroopTimeLimit + 8
        : difficultyLevel === 'difficult'
        ? profile.stroopTimeLimit + 2
        : profile.stroopTimeLimit + 5;
    const dynamicLimit = Math.max(1.0, baseLimit - currentCorrect);

    setTimeRemaining(dynamicLimit);
    setFeedback(null);
    startTimeRef.current = performance.now();
    setIsPlaying(true);
  };

  // Reset trial state when active age bracket changes
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setStimulus(null);
    setFeedback(null);
    setScore(0);
    setStreak(0);
    setSessionCount(0);
    setCorrectCount(0);
    setIsSessionFinished(false);
    setTimeRemaining(profile.stroopTimeLimit + 5);
  }, [activeAgeBracket]);

  // Handle countdown timer
  useEffect(() => {
    if (!isPlaying) return;

    timerRef.current = window.setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 0.1));
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  // Handle timeout safely in an effect outside render
  useEffect(() => {
    if (isPlaying && timeRemaining <= 0) {
      handleAnswerSelect('', true); // Timeout
    }
  }, [isPlaying, timeRemaining]);

  // Handle player answer select
  const handleAnswerSelect = (selectedColorName: string, isTimeout: boolean = false) => {
    if (!isPlaying || !stimulus) return;
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const latencyMs = Math.round(performance.now() - startTimeRef.current);
    const isCorrect = !isTimeout && selectedColorName === stimulus.colorName;
    const pointsEarned = isCorrect ? Math.max(100, 2000 - latencyMs) : 0;

    const nextSessionCount = sessionCount + 1;
    setSessionCount(nextSessionCount);

    let nextCorrectCount = correctCount;

    // Trigger haptic tactile feedback and audio cue
    if (isCorrect) {
      triggerHaptic('correct');
    } else if (isTimeout) {
      triggerHaptic('timeout');
    } else {
      triggerHaptic('error');
    }

    playFeedbackSound(isCorrect, soundEnabled);

    if (isCorrect) {
      nextCorrectCount += 1;
      setCorrectCount(nextCorrectCount);
      setScore((prev) => prev + pointsEarned);

      // Floating score points visual cue
      setPointsEarnedText(`+${pointsEarned} PTS`);
      setTimeout(() => setPointsEarnedText(null), 1000);

      setStreak((prev) => {
        const nextStreak = prev + 1;
        if (nextStreak % 5 === 0) {
          confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
        }
        return nextStreak;
      });
      setFeedback({
        message: `CORRECT! Ink color was ${stimulus.colorName} (${latencyMs}ms)`,
        isCorrect: true,
        latencyMs,
      });
    } else {
      setStreak(0);
      setFeedback({
        message: isTimeout
          ? `TIME OUT! Ink color was ${stimulus.colorName}`
          : `INCORRECT! Selected ${selectedColorName}, but ink color was ${stimulus.colorName}`,
        isCorrect: false,
        latencyMs,
      });
    }

    onRecordTrial(isCorrect, latencyMs);

    // Sync to Firestore if user is logged in
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'stroop',
        isCorrect,
        latencyMs,
        profile.id,
        progress,
        pointsEarned
      ).catch(() => {});
    }

    // Auto-advance to next round after 1s (15 trials per level)
    setTimeout(() => {
      if (nextSessionCount >= 15) {
        setIsSessionFinished(true);
        if (nextCorrectCount >= 8) {
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
        }
      } else {
        startNewTrial(nextSessionCount, nextCorrectCount);
      }
    }, 1000);
  };

  const baseLimit = profile.stroopTimeLimit + 5;
  const dynamicLimit = Math.max(1.2, baseLimit - correctCount);
  const progressPct = Math.max(0, (timeRemaining / dynamicLimit) * 100);

  // Keyboard hotkey support (1, 2, 3, 4) for lightning-fast answers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isSessionFinished) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const index = parseInt(e.key, 10) - 1;
        if (options[index]) {
          e.preventDefault();
          handleAnswerSelect(options[index]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isSessionFinished, options]);

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      {/* Decorative cyber grid ambient background effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* Interactive Game Tutorial Modal */}
      <GameTutorialModal
        gameType="stroop"
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Top HUD Row */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div className={`flex items-center gap-1.5 font-mono px-2 py-0.5 rounded-lg border transition-all ${
            streak >= 3
              ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)] animate-pulse'
              : 'border-transparent text-slate-400'
          }`}>
            <Flame className={`w-4 h-4 ${streak >= 3 ? 'text-amber-400 fill-amber-500 animate-bounce' : 'text-orange-400'}`} />
            <span className="text-[10px] sm:text-xs">Streak:</span>
            <span className="font-black text-amber-300 text-sm">{streak}</span>
          </div>

          {/* Session Trial Tracker */}
          <div className="flex items-center gap-1.5 font-mono bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800 text-[10px] sm:text-xs">
            <span className="text-slate-400">Chance:</span>
            <span className="font-bold text-blue-400">{isSessionFinished ? 10 : Math.min(10, sessionCount + (isPlaying || feedback ? 1 : 0))}/10</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to Play</span>
          </button>

          <div className="bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800 text-right font-mono">
            <span className="text-[10px] text-slate-400 block">BPI</span>
            <span className="text-xs font-bold text-emerald-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="my-auto text-center space-y-6 py-6 w-full relative z-10">
        {/* Post-Level Score Modal */}
        <LevelScoreModal
          isOpen={isSessionFinished}
          gameTitle="Stroop Task"
          currentLevel={1}
          maxLevels={4}
          score={score}
          correctAnswers={correctCount}
          totalQuestions={15}
          averageLatencyMs={520}
          onRetry={() => {
            setScore(0);
            setStreak(0);
            setSessionCount(0);
            setCorrectCount(0);
            setIsSessionFinished(false);
            setFeedback(null);
            setStimulus(null);
            setIsPlaying(false);
            startNewTrial(0, 0);
          }}
          onNextLevel={() => {
            setScore(0);
            setStreak(0);
            setSessionCount(0);
            setCorrectCount(0);
            setIsSessionFinished(false);
            setFeedback(null);
            setStimulus(null);
            setIsPlaying(false);
            startNewTrial(0, 0);
          }}
          onClose={() => {
            setIsSessionFinished(false);
            setIsPlaying(false);
          }}
        />

        {!stimulus && !isPlaying ? (
          <div className="space-y-4 py-8">
            <div className="w-16 h-16 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center mx-auto border border-blue-500/30">
              <Zap className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Stroop Speed Test</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                Match the <strong className="text-amber-400">INK COLOR</strong> of the text word as fast as possible!
              </p>
            </div>
            <button
              onClick={() => startNewTrial(0, 0)}
              className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Start Game
            </button>
          </div>
        ) : (
          <div className="space-y-6 relative">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Select the button matching the <span className="underline text-amber-400 font-bold">INK COLOR</span>
            </p>

            {/* Timer Progress Bar */}
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-100 ${
                  progressPct > 50
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                    : progressPct > 20
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                    : 'bg-gradient-to-r from-red-500 to-red-400'
                }`}
                style={{ width: `${progressPct}%` }}
              ></div>
            </div>

            {/* Conflicting Text Word Canvas with score floating indicator inside */}
            <div className="py-9 px-4 bg-slate-950/95 rounded-2xl border border-slate-800 shadow-inner flex items-center justify-center relative overflow-hidden">
              {/* Subtle tech background decoration inside word canvas */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />

              {/* Floating points gain indicator */}
              {pointsEarnedText && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <span className="text-2xl font-black text-amber-400 font-mono tracking-wider animate-bounce drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]">
                    {pointsEarnedText}
                  </span>
                </div>
              )}

              <span
                key={stimulus ? (stimulus.text + stimulus.colorHex) : 'empty'}
                className="font-black tracking-widest select-none transition-all drop-shadow-md animate-in zoom-in-75 duration-150 inline-block text-center"
                style={{
                  color: stimulus?.colorHex,
                  fontSize: `${38 * profile.fontSizeMultiplier}px`,
                }}
              >
                {stimulus?.text}
              </span>
            </div>

            {/* Answer Options Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {options.map((colName, optIdx) => {
                const palette = COLOR_PALETTE[colName];
                return (
                  <button
                    key={colName}
                    disabled={!isPlaying}
                    onClick={() => handleAnswerSelect(colName)}
                    className={`py-3.5 px-3 min-h-[48px] rounded-2xl font-bold text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md ${palette.bgClass} hover:shadow-[0_0_15px_rgba(255,255,255,0.08)] disabled:opacity-50 cursor-pointer relative flex items-center justify-center gap-1.5`}
                  >
                    <span>{colName}</span>
                    <span className="text-[10px] font-mono opacity-60 bg-black/30 px-1.5 py-0.5 rounded-md font-bold">
                      [{optIdx + 1}]
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Real-time Feedback Toast - Fixed Height Frame Container to Prevent Shift */}
            <div className="h-14 flex items-center justify-center w-full">
              {feedback ? (
                <div
                  className={`w-full p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in duration-150 ${
                    feedback.isCorrect
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                      : 'bg-red-500/15 border-red-500 text-red-300'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 text-red-500" />
                  )}
                  <span className="truncate">{feedback.message}</span>
                </div>
              ) : (
                <div className="text-slate-500 text-xs italic font-mono">
                  {isPlaying ? 'Analyze color and respond...' : 'Get ready!'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

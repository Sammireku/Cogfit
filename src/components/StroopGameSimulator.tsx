import React, { useState, useEffect, useRef } from 'react';
import { StroopStimulus, AgeBracketKey } from '../types/godot';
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
  isPaused?: boolean;
}

const TOTAL_TRIALS = 15;

const COLOR_PALETTE: Record<string, { hex: string; glyph: string; label: string; bgClass: string }> = {
  RED: {
    hex: '#EF4444',
    glyph: '●',
    label: 'Red',
    bgClass: 'bg-[#EF4444] hover:bg-[#DC2626] text-white animate-in zoom-in-90',
  },
  BLUE: {
    hex: '#2563EB',
    glyph: '■',
    label: 'Blue',
    bgClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white animate-in zoom-in-90',
  },
  GREEN: {
    hex: '#10B981',
    glyph: '▲',
    label: 'Green',
    bgClass: 'bg-[#10B981] hover:bg-[#059669] text-white animate-in zoom-in-90',
  },
  YELLOW: {
    hex: '#F59E0B',
    glyph: '◆',
    label: 'Amber',
    bgClass: 'bg-[#F59E0B] hover:bg-[#D97706] text-white animate-in zoom-in-90',
  },
  PURPLE: {
    hex: '#635BFF',
    glyph: '★',
    label: 'Violet',
    bgClass: 'bg-[#635BFF] hover:bg-[#5148E5] text-white animate-in zoom-in-90',
  },
  ORANGE: {
    hex: '#F97360',
    glyph: '⬟',
    label: 'Coral',
    bgClass: 'bg-[#F97360] hover:bg-[#EA614E] text-white animate-in zoom-in-90',
  },
  CYAN: {
    hex: '#0891B2',
    glyph: '⬡',
    label: 'Cyan',
    bgClass: 'bg-[#0891B2] hover:bg-[#0E7490] text-white animate-in zoom-in-90',
  },
  MAGENTA: {
    hex: '#DB2777',
    glyph: '✚',
    label: 'Pink',
    bgClass: 'bg-[#DB2777] hover:bg-[#BE185D] text-white animate-in zoom-in-90',
  },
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
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(146.83, ctx.currentTime); // D3
      osc.frequency.exponentialRampToValueAtTime(98.0, ctx.currentTime + 0.22);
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
  isPaused = false,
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

  // 15-trial Session States
  const [sessionCount, setSessionCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isSessionFinished, setIsSessionFinished] = useState(false);

  const timerRef = useRef<number | null>(null);
  const advanceTimeoutRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedAtRef = useRef<number | null>(null);
  const pendingAdvanceRef = useRef<{ nextSessionCount: number; nextCorrectCount: number } | null>(null);
  const isPausedRef = useRef<boolean>(isPaused);
  isPausedRef.current = isPaused;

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
    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    pendingAdvanceRef.current = null;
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  // Adjust reaction clock and deferred trial advance when paused/resumed
  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      return;
    }

    if (pausedAtRef.current !== null) {
      startTimeRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }

    if (pendingAdvanceRef.current) {
      const pending = pendingAdvanceRef.current;
      pendingAdvanceRef.current = null;
      if (pending.nextSessionCount >= TOTAL_TRIALS) {
        setIsSessionFinished(true);
        if (pending.nextCorrectCount >= 8) {
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
        }
      } else {
        startNewTrial(pending.nextSessionCount, pending.nextCorrectCount);
      }
    }
  }, [isPaused, isPlaying]);

  // Handle countdown timer
  useEffect(() => {
    if (!isPlaying || isPaused) return;

    timerRef.current = window.setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 0.1));
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isPaused]);

  // Handle timeout safely in an effect outside render
  useEffect(() => {
    if (isPlaying && !isPaused && timeRemaining <= 0) {
      handleAnswerSelect('', true); // Timeout
    }
  }, [isPlaying, isPaused, timeRemaining]);

  // Handle player answer select
  const handleAnswerSelect = (selectedColorName: string, isTimeout: boolean = false) => {
    if (!isPlaying || isPausedRef.current || !stimulus) return;
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const latencyMs = Math.round(performance.now() - startTimeRef.current);
    const isCorrect = !isTimeout && selectedColorName === stimulus.colorName;
    const pointsEarned = isCorrect ? Math.max(100, 2000 - latencyMs) : 0;

    const nextSessionCount = sessionCount + 1;
    setSessionCount(nextSessionCount);

    let nextCorrectCount = correctCount;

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
        message: `Match! Ink was ${COLOR_PALETTE[stimulus.colorName]?.label || stimulus.colorName} (${latencyMs}ms)`,
        isCorrect: true,
        latencyMs,
      });
    } else {
      setStreak(0);
      setFeedback({
        message: isTimeout
          ? `Time's up! Ink was ${COLOR_PALETTE[stimulus.colorName]?.label || stimulus.colorName}`
          : `Ink was ${COLOR_PALETTE[stimulus.colorName]?.label || stimulus.colorName}, not ${COLOR_PALETTE[selectedColorName]?.label || selectedColorName}`,
        isCorrect: false,
        latencyMs,
      });
    }

    onRecordTrial(isCorrect, latencyMs);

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
    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    advanceTimeoutRef.current = window.setTimeout(() => {
      if (isPausedRef.current) {
        pendingAdvanceRef.current = { nextSessionCount, nextCorrectCount };
        return;
      }
      if (nextSessionCount >= TOTAL_TRIALS) {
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
  const progressPct = Math.max(0, Math.min(100, (timeRemaining / dynamicLimit) * 100));

  // Keyboard hotkey support (1, 2, 3, 4) for lightning-fast answers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isPaused || isSessionFinished) return;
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
  }, [isPlaying, isPaused, isSessionFinished, options]);

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 sm:p-6 bg-white border border-[#E8E8F0] rounded-3xl shadow-sm relative overflow-hidden min-h-[540px]">
      {/* Interactive Game Tutorial Modal */}
      <GameTutorialModal
        gameType="stroop"
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Minimal Light Top HUD Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF9F5] px-3.5 py-2.5 rounded-2xl border border-[#E8E8F0] text-xs relative z-10">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-1.5 font-bold tabular-nums">
            <Award className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-[#64748B] hidden sm:inline">Score</span>
            <span className="font-extrabold text-[#1E1B4B] text-sm">{score}</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-xl font-bold tabular-nums transition-all ${
              streak >= 3
                ? 'bg-[#FEF3C7] text-[#92400E]'
                : 'text-[#64748B]'
            }`}
          >
            <Flame
              className={`w-3.5 h-3.5 ${
                streak >= 3 ? 'text-[#D97706] fill-[#F59E0B]' : 'text-[#F97360]'
              }`}
            />
            <span className="text-sm font-extrabold">{streak}x</span>
          </div>

          <div className="flex items-center gap-1 bg-white px-2.5 py-0.5 rounded-xl border border-[#E8E8F0] font-bold tabular-nums text-[11px] sm:text-xs">
            <span className="text-[#64748B]">Trial</span>
            <span className="font-extrabold text-[#635BFF]">
              {isSessionFinished
                ? TOTAL_TRIALS
                : Math.min(TOTAL_TRIALS, sessionCount + (isPlaying || feedback ? 1 : 0))}
              /{TOTAL_TRIALS}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-[#EFEBFF] hover:bg-[#E2DBFF] text-[#4C1D95] rounded-xl font-bold text-[11px] transition-all cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to Play</span>
          </button>

          <div className="bg-white px-2.5 py-1 rounded-xl border border-[#E8E8F0] text-right tabular-nums leading-tight">
            <span className="text-[9px] font-bold text-[#64748B] uppercase block">BPI</span>
            <span className="text-xs font-extrabold text-[#059669]">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="my-auto text-center space-y-6 py-6 w-full relative z-10">
        {/* Post-Level Score Modal */}
        <LevelScoreModal
          isOpen={isSessionFinished}
          gameTitle="Stroop Clash"
          currentLevel={currentTier}
          maxLevels={4}
          score={score}
          correctAnswers={correctCount}
          totalQuestions={TOTAL_TRIALS}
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
          <div className="space-y-5 py-8">
            <div className="w-16 h-16 rounded-2xl bg-[#FFF2F0] text-[#F97360] flex items-center justify-center mx-auto border border-[#FADBD6]">
              <Zap className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#F97360]">
                Stroop Clash
              </p>
              <h3 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
                Match the Ink Color
              </h3>
              <p className="text-xs text-[#64748B] max-w-xs mx-auto leading-relaxed">
                Ignore the written word and tap the color button matching its ink as fast as you can.
              </p>
            </div>
            <button
              onClick={() => startNewTrial(0, 0)}
              className="px-8 py-3.5 min-h-[48px] bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 text-sm cursor-pointer"
            >
              Start Game
            </button>
          </div>
        ) : (
          <div className="space-y-5 relative">
            {/* Smooth Timer Progress Bar */}
            <div className="w-full bg-[#F1F0F7] h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-100 rounded-full ${
                  progressPct > 50
                    ? 'bg-[#10B981]'
                    : progressPct > 20
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#F97360]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Warm Blush Stimulus Card (PDF Slide 8) */}
            <div className="py-12 px-6 bg-[#FFF2F0] rounded-3xl border border-[#FADBD6] flex flex-col items-center justify-center gap-3 relative overflow-hidden">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#F97360]">
                Match Ink Color
              </span>

              {/* Floating points gain indicator */}
              {pointsEarnedText && (
                <div className="absolute top-3 right-4 pointer-events-none z-10">
                  <span className="text-sm font-extrabold text-[#059669] bg-[#D1FAE5] px-2.5 py-1 rounded-full tabular-nums animate-bounce">
                    {pointsEarnedText}
                  </span>
                </div>
              )}

              <span
                key={stimulus ? stimulus.text + stimulus.colorHex : 'empty'}
                className="font-extrabold tracking-wide select-none transition-all animate-in zoom-in-75 duration-150 inline-block text-center leading-none"
                style={{
                  color: stimulus?.colorHex,
                  fontSize: `${44 * profile.fontSizeMultiplier}px`,
                }}
              >
                {stimulus?.text}
              </span>
            </div>

            {/* Answer Buttons with Geometric Shape Glyphs (Dyscalculia-friendly) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
              {options.map((colName, optIdx) => {
                const palette = COLOR_PALETTE[colName];
                return (
                  <button
                    key={colName}
                    disabled={!isPlaying || isPaused}
                    onClick={() => handleAnswerSelect(colName)}
                    className={`py-3.5 px-4 min-h-[52px] rounded-2xl font-extrabold text-sm tracking-wide transition-all transform active:scale-95 shadow-sm hover:shadow-md ${palette.bgClass} disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2`}
                  >
                    <span className="text-base leading-none opacity-95" aria-hidden="true">
                      {palette.glyph}
                    </span>
                    <span>{palette.label}</span>
                    {optIdx < 4 && (
                      <span className="text-[10px] font-bold opacity-75 bg-black/15 px-1.5 py-0.5 rounded-md hidden sm:inline tabular-nums">
                        {optIdx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Fixed-Height Feedback Banner to Prevent Layout Shift */}
            <div className="h-12 flex items-center justify-center w-full">
              {feedback ? (
                <div
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in duration-150 ${
                    feedback.isCorrect
                      ? 'bg-[#D1FAE5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FFF2F0] border-[#FADBD6] text-[#9A3412]'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle className="w-4 h-4 text-[#059669] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#F97360] shrink-0" />
                  )}
                  <span className="truncate">{feedback.message}</span>
                </div>
              ) : (
                <div className="text-[#94A3B8] text-xs font-medium">
                  {isPlaying ? 'Tap the matching ink color or press 1–4' : 'Get ready…'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

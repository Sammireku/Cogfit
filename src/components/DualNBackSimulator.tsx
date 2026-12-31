import React, { useState, useEffect, useRef } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import confetti from 'canvas-confetti';
import { Brain, Volume2, Target, CheckCircle2, XCircle, Award, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import { GameTutorialModal } from './GameTutorialModal';

interface DualNBackSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

const SYMBOL_LIST = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ'];

export const DualNBackSimulator: React.FC<DualNBackSimulatorProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
  isPaused = false,
}) => {
  const profile = AGE_BRACKETS[activeAgeBracket];

  const nValue =
    difficultyLevel === 'easy' ? 1 : difficultyLevel === 'difficult' ? 3 : 2;
  const gridSize = difficultyLevel === 'difficult' ? 4 : 3;
  const totalCells = gridSize * gridSize;
  const { user, progress } = useAuth();

  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<Array<{ pos: number; symbol: string }>>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [posMatchPressed, setPosMatchPressed] = useState(false);
  const [symbolMatchPressed, setSymbolMatchPressed] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isCorrect: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  const stepTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedAtRef = useRef<number | null>(null);
  const historyRef = useRef(history);
  historyRef.current = history;
  const posMatchRef = useRef(posMatchPressed);
  posMatchRef.current = posMatchPressed;
  const symbolMatchRef = useRef(symbolMatchPressed);
  symbolMatchRef.current = symbolMatchPressed;

  const speedIntervalSec = Math.max(1.0, profile.stroopTimeLimit * 0.8 - (currentTier - 1) * 0.1);

  useEffect(() => {
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    setIsPlaying(false);
    setHistory([]);
    setCurrentStepIndex(-1);
    setFeedback(null);
  }, [activeAgeBracket, difficultyLevel]);

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    };
  }, []);

  // Adjust reaction clock on pause/resume
  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
    } else if (pausedAtRef.current !== null) {
      startTimeRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
  }, [isPaused, isPlaying]);

  // Step auto-advance timer respecting isPaused
  useEffect(() => {
    if (stepTimerRef.current) {
      clearInterval(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (!isPlaying || isPaused || currentStepIndex < 0) return;

    stepTimerRef.current = window.setInterval(() => {
      evaluateStepResponse(historyRef.current);
    }, speedIntervalSec * 1000);

    return () => {
      if (stepTimerRef.current) {
        clearInterval(stepTimerRef.current);
        stepTimerRef.current = null;
      }
    };
  }, [isPlaying, isPaused, currentStepIndex, speedIntervalSec]);

  const startNewGame = () => {
    setHistory([]);
    setCurrentStepIndex(-1);
    setFeedback(null);
    setScore(0);
    setIsPlaying(true);
    triggerNextStep([]);
  };

  const triggerNextStep = (currentHistory: Array<{ pos: number; symbol: string }>) => {
    if (currentHistory.length >= 15) {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
      setIsPlaying(false);
      setFeedback({ message: 'Session complete! Great focus.', isCorrect: true });
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
      return;
    }

    const nextPos = Math.floor(Math.random() * totalCells);
    const nextSymbol = SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)];

    const updatedHistory = [...currentHistory, { pos: nextPos, symbol: nextSymbol }];
    setHistory(updatedHistory);
    setCurrentStepIndex(updatedHistory.length - 1);
    setPosMatchPressed(false);
    setSymbolMatchPressed(false);
    startTimeRef.current = performance.now();

    playToneForSymbol(nextSymbol);
  };

  const playToneForSymbol = (symbol: string) => {
    try {
      if (!soundEnabled) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freqMap: Record<string, number> = {
        α: 261.63,
        β: 293.66,
        γ: 329.63,
        δ: 349.23,
        ε: 392.0,
        ζ: 440.0,
        η: 493.88,
        θ: 523.25,
      };
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqMap[symbol] || 440, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.warn('Failed to synthesize N-Back audio tone:', e);
    }
  };

  const evaluateStepResponse = (currentHistory: Array<{ pos: number; symbol: string }>) => {
    const idx = currentHistory.length - 1;
    if (idx < nValue) {
      triggerNextStep(currentHistory);
      return;
    }

    const currentItem = currentHistory[idx];
    const nBackItem = currentHistory[idx - nValue];

    const isActualPosMatch = currentItem.pos === nBackItem.pos;
    const isActualSymbolMatch = currentItem.symbol === nBackItem.symbol;

    const isPosCorrect = posMatchRef.current === isActualPosMatch;
    const isSymbolCorrect = symbolMatchRef.current === isActualSymbolMatch;

    const isCorrect = isPosCorrect && isSymbolCorrect;
    const latencyMs = Math.round(performance.now() - startTimeRef.current);

    if (isCorrect) {
      setScore((prev) => prev + 150);
      setFeedback({ message: 'Match confirmed!', isCorrect: true });
    } else {
      setFeedback({
        message: `Missed · Pos: ${isActualPosMatch ? 'Yes' : 'No'}, Symbol: ${
          isActualSymbolMatch ? 'Yes' : 'No'
        }`,
        isCorrect: false,
      });
    }

    onRecordTrial(isCorrect, latencyMs);

    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'nback',
        isCorrect,
        latencyMs,
        profile.id,
        progress,
        isCorrect ? 150 : 0
      ).catch((err) => console.error('Error saving trial to Firestore:', err));
    }

    triggerNextStep(currentHistory);
  };

  const handlePositionMatchClick = () => {
    if (isPaused || currentStepIndex < nValue) return;
    setPosMatchPressed(true);
  };

  const handleSymbolMatchClick = () => {
    if (isPaused || currentStepIndex < nValue) return;
    setSymbolMatchPressed(true);
  };

  const currentItem = currentStepIndex >= 0 ? history[currentStepIndex] : null;

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 sm:p-6 bg-white border border-[#E8E8F0] rounded-3xl shadow-sm relative overflow-hidden min-h-[540px]">
      <GameTutorialModal
        gameType="nback"
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Minimal Light Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF9F5] px-3.5 py-2.5 rounded-2xl border border-[#E8E8F0] text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold tabular-nums">
            <Award className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-[#64748B] hidden sm:inline">Score</span>
            <span className="font-extrabold text-[#1E1B4B] text-sm">{score}</span>
          </div>

          <div className="flex items-center gap-1.5 font-bold tabular-nums">
            <Brain className="w-4 h-4 text-[#635BFF]" />
            <span className="font-extrabold text-[#635BFF] text-sm">{nValue}-Back</span>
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

      {/* Main Stage */}
      <div className="my-auto text-center space-y-5 py-5">
        {!isPlaying ? (
          <div className="space-y-5 py-4">
            <div className="w-16 h-16 rounded-2xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center mx-auto">
              <Brain className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#635BFF]">
                Dual {nValue}-Back
              </p>
              <h3 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
                Match {nValue} Step{nValue > 1 ? 's' : ''} Back
              </h3>
              <p className="text-xs text-[#64748B] max-w-xs mx-auto leading-relaxed">
                Tap Position or Audio whenever the tile or symbol repeats from{' '}
                <strong className="text-[#635BFF]">{nValue} step{nValue > 1 ? 's' : ''} ago</strong>.
              </p>
            </div>

            <div className="p-4 bg-[#FAF9F5] rounded-2xl border border-[#E8E8F0] text-left max-w-md mx-auto space-y-2 text-xs text-[#5C5B7A]">
              <span className="font-extrabold text-[#4C1D95] text-[11px] uppercase tracking-wider block">
                Quick Example ({nValue}-Back)
              </span>
              {nValue === 3 ? (
                <div className="space-y-1">
                  <p>1. α (top-left) · 2. β (center) · 3. γ (bottom-right)</p>
                  <p className="font-bold text-[#065F46] bg-[#D1FAE5] px-2.5 py-1.5 rounded-xl">
                    4. α (top-left) → Match! Repeats step 1.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p>1. α (top-left) · 2. β (center)</p>
                  <p className="font-bold text-[#065F46] bg-[#D1FAE5] px-2.5 py-1.5 rounded-xl">
                    3. β (center) → Match! Repeats {nValue} step{nValue > 1 ? 's' : ''} back.
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={startNewGame}
              className="px-8 py-3.5 min-h-[48px] bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold rounded-2xl transition-all shadow-md active:scale-95 text-sm cursor-pointer"
            >
              Start {nValue}-Back
            </button>
          </div>
        ) : (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between text-xs font-bold text-[#5C5B7A] max-w-xs mx-auto tabular-nums">
              <span>Step {currentStepIndex + 1} / 15</span>
              <span>{speedIntervalSec.toFixed(1)}s pace</span>
            </div>

            {/* Airy Grid Stage (PDF Slide 8) */}
            <div
              className="grid gap-2.5 p-3.5 bg-[#FAF9F5] rounded-3xl border border-[#E8E8F0] mx-auto max-w-xs"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalCells }).map((_, idx) => {
                const isActivePos = currentItem?.pos === idx;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-2xl border flex items-center justify-center transition-all ${
                      isActivePos
                        ? 'bg-[#635BFF] border-[#5148E5] shadow-lg shadow-[#635BFF]/30 text-white font-extrabold text-2xl'
                        : 'bg-white border-[#E8E8F0]'
                    }`}
                  >
                    {isActivePos && currentItem?.symbol}
                  </div>
                );
              })}
            </div>

            {/* Pastel Dual Action Buttons (PDF Slide 8) */}
            <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
              <button
                onClick={handlePositionMatchClick}
                disabled={currentStepIndex < nValue}
                className={`py-3.5 px-4 min-h-[48px] rounded-2xl font-extrabold text-xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  posMatchPressed
                    ? 'bg-[#635BFF] text-white shadow-md'
                    : 'bg-[#EFEBFF] hover:bg-[#E2DBFF] text-[#4C1D95]'
                } disabled:opacity-45`}
              >
                <Target className="w-4 h-4" />
                <span>Position</span>
              </button>

              <button
                onClick={handleSymbolMatchClick}
                disabled={currentStepIndex < nValue}
                className={`py-3.5 px-4 min-h-[48px] rounded-2xl font-extrabold text-xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  symbolMatchPressed
                    ? 'bg-[#10B981] text-white shadow-md'
                    : 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46]'
                } disabled:opacity-45`}
              >
                <Volume2 className="w-4 h-4" />
                <span>Symbol</span>
              </button>
            </div>

            <div className="h-12 flex items-center justify-center max-w-xs mx-auto">
              {feedback ? (
                <div
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 ${
                    feedback.isCorrect
                      ? 'bg-[#D1FAE5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FFF2F0] border-[#FADBD6] text-[#9A3412]'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#F97360] shrink-0" />
                  )}
                  <span className="truncate">{feedback.message}</span>
                </div>
              ) : (
                <span className="text-xs text-[#94A3B8] font-medium">
                  {currentStepIndex >= nValue
                    ? 'Tap matches before the timer advances.'
                    : 'Watching initial sequence…'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

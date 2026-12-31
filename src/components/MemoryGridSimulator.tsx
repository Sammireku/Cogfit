import React, { useState, useEffect } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import confetti from 'canvas-confetti';
import { Layers, RotateCcw, CheckCircle, XCircle, Award, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import { GameTutorialModal } from './GameTutorialModal';

const playMemoryFeedbackSound = (isCorrect: boolean, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isCorrect) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440.0, ctx.currentTime);
      osc.frequency.setValueAtTime(554.37, ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220.0, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110.0, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    }
  } catch (e) {
    console.warn('Memory audio error:', e);
  }
};

const playSelectionTapSound = (soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.02, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {}
};

interface MemoryGridSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

export const MemoryGridSimulator: React.FC<MemoryGridSimulatorProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
  isPaused = false,
}) => {
  const profile = AGE_BRACKETS[activeAgeBracket];

  const gridSize =
    difficultyLevel === 'easy' ? 3 : difficultyLevel === 'difficult' ? 5 : 4;
  const totalCells = gridSize * gridSize;

  const [pattern, setPattern] = useState<number[]>([]);
  const [userSelected, setUserSelected] = useState<number[]>([]);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'recalling' | 'result'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  const { user, progress } = useAuth();
  const showTimerRef = React.useRef<number | null>(null);
  const pausedAtRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (showTimerRef.current) clearTimeout(showTimerRef.current);
    setPhase('idle');
    setPattern([]);
    setUserSelected([]);
    setFeedback(null);
  }, [activeAgeBracket, difficultyLevel]);

  useEffect(() => {
    return () => {
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
    };
  }, []);

  // Adjust recall latency clock & reveal transition on pause/resume
  useEffect(() => {
    if (isPaused) {
      if (pausedAtRef.current === null && (phase === 'recalling' || phase === 'showing')) {
        pausedAtRef.current = performance.now();
      }
      if (phase === 'showing' && showTimerRef.current) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
      return;
    }

    if (pausedAtRef.current !== null) {
      if (phase === 'recalling') {
        setStartTime((prev) => prev + (performance.now() - (pausedAtRef.current ?? performance.now())));
      }
      pausedAtRef.current = null;
    }

    if (phase === 'showing' && !showTimerRef.current) {
      showTimerRef.current = window.setTimeout(() => {
        setPhase('recalling');
        setStartTime(performance.now());
      }, 1600);
    }
  }, [isPaused, phase]);

  const startNewGame = () => {
    if (showTimerRef.current) clearTimeout(showTimerRef.current);
    const patternCount =
      difficultyLevel === 'easy'
        ? 3
        : difficultyLevel === 'difficult'
        ? Math.min(7, totalCells - 2)
        : Math.min(5, totalCells - 2);

    const newPattern: number[] = [];
    while (newPattern.length < patternCount) {
      const idx = Math.floor(Math.random() * totalCells);
      if (!newPattern.includes(idx)) {
        newPattern.push(idx);
      }
    }

    setPattern(newPattern);
    setUserSelected([]);
    setFeedback(null);
    setPhase('showing');

    showTimerRef.current = window.setTimeout(() => {
      setPhase('recalling');
      setStartTime(performance.now());
      showTimerRef.current = null;
    }, 2500);
  };

  const handleCellClick = (cellIdx: number) => {
    if (isPaused || phase !== 'recalling' || userSelected.includes(cellIdx)) return;

    playSelectionTapSound(soundEnabled);

    const nextSelected = [...userSelected, cellIdx];
    setUserSelected(nextSelected);

    if (!pattern.includes(cellIdx)) {
      const latencyMs = Math.round(performance.now() - startTime);
      setPhase('result');
      setFeedback('Wrong tile — try the next pattern.');
      playMemoryFeedbackSound(false, soundEnabled);
      onRecordTrial(false, latencyMs);

      if (user && progress) {
        recordGameTrialToFirestore(
          user.uid,
          'memory',
          false,
          latencyMs,
          profile.id,
          progress,
          0
        ).catch((err) => console.error('Error saving trial to Firestore:', err));
      }
      return;
    }

    if (nextSelected.length === pattern.length) {
      const latencyMs = Math.round(performance.now() - startTime);
      setPhase('result');
      setFeedback('Perfect recall! All tiles matched.');
      playMemoryFeedbackSound(true, soundEnabled);
      setScore((prev) => prev + 250);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
      onRecordTrial(true, latencyMs);

      if (user && progress) {
        recordGameTrialToFirestore(
          user.uid,
          'memory',
          true,
          latencyMs,
          profile.id,
          progress,
          250
        ).catch((err) => console.error('Error saving trial to Firestore:', err));
      }
    }
  };

  const matchedCount = userSelected.filter((idx) => pattern.includes(idx)).length;

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 sm:p-6 bg-white border border-[#E8E8F0] rounded-3xl shadow-sm relative overflow-hidden min-h-[540px]">
      <GameTutorialModal
        gameType="memory"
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
            <Layers className="w-4 h-4 text-[#635BFF]" />
            <span className="font-extrabold text-[#635BFF] text-sm">
              {gridSize}×{gridSize}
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

      {/* Main Grid Stage */}
      <div className="my-auto text-center space-y-5 py-5">
        {phase === 'idle' ? (
          <div className="space-y-5 py-8">
            <div className="w-16 h-16 rounded-2xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center mx-auto">
              <Layers className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#635BFF]">
                Memory Grid · Tier {currentTier}
              </p>
              <h3 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
                Replay Glowing Tiles
              </h3>
              <p className="text-xs text-[#64748B] max-w-xs mx-auto leading-relaxed">
                Memorize the highlighted squares before they fade, then tap them back in any order.
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="px-8 py-3.5 min-h-[48px] bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold rounded-2xl transition-all shadow-md active:scale-95 text-sm cursor-pointer"
            >
              Start Game
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider">
              {phase === 'showing' && (
                <span className="text-[#635BFF] animate-pulse">Memorize glowing tiles…</span>
              )}
              {phase === 'recalling' && (
                <span className="text-[#059669]">Tap matching tiles</span>
              )}
              {phase === 'result' && (
                <span className="text-[#1E1B4B]">Round Complete</span>
              )}
            </div>

            {/* Airy Light Grid (PDF Slide 8) */}
            <div
              className="grid gap-2.5 p-3.5 bg-[#FAF9F5] rounded-3xl border border-[#E8E8F0] mx-auto max-w-sm"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalCells }).map((_, idx) => {
                const isPatternCell = pattern.includes(idx);
                const isUserChosen = userSelected.includes(idx);

                let bgClass =
                  'bg-[#EDEDF5] border-transparent hover:bg-[#E2E2F0]';

                if (phase === 'showing' && isPatternCell) {
                  bgClass =
                    'bg-[#635BFF] border-[#635BFF] shadow-lg shadow-[#635BFF]/30 scale-[1.04]';
                } else if (phase === 'recalling') {
                  if (isUserChosen) {
                    bgClass = isPatternCell
                      ? 'bg-[#10B981] border-[#059669] shadow-md'
                      : 'bg-[#F97360] border-[#EA614E] shadow-md';
                  }
                } else if (phase === 'result') {
                  if (isPatternCell) {
                    bgClass = 'bg-[#635BFF] border-[#5148E5]';
                  } else if (isUserChosen && !isPatternCell) {
                    bgClass = 'bg-[#F97360] border-[#EA614E]';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={phase !== 'recalling'}
                    onClick={() => handleCellClick(idx)}
                    className={`aspect-square rounded-2xl border transition-all transform active:scale-95 cursor-pointer ${bgClass}`}
                    aria-label={`Grid tile ${idx + 1}`}
                  />
                );
              })}
            </div>

            {/* Status Counter Pill (PDF Slide 8) */}
            <div className="inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-[#1E1B4B] text-white text-xs font-extrabold tabular-nums">
              {matchedCount} / {pattern.length} Tiles Matched
            </div>

            {/* Fixed-height Feedback */}
            <div className="h-12 flex items-center justify-center w-full max-w-sm mx-auto">
              {feedback ? (
                <div
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 ${
                    feedback.includes('Perfect')
                      ? 'bg-[#D1FAE5] border-[#A7F3D0] text-[#065F46]'
                      : 'bg-[#FFF2F0] border-[#FADBD6] text-[#9A3412]'
                  }`}
                >
                  {feedback.includes('Perfect') ? (
                    <CheckCircle className="w-4 h-4 text-[#059669] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#F97360] shrink-0" />
                  )}
                  <span>{feedback}</span>
                </div>
              ) : (
                <div className="text-[#94A3B8] text-xs font-medium">
                  {phase === 'showing' ? 'Study positions carefully…' : 'Select each tile you saw.'}
                </div>
              )}
            </div>

            {phase === 'result' && (
              <button
                onClick={startNewGame}
                className="px-6 py-3 bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold rounded-xl transition-colors shadow-sm text-xs flex items-center gap-2 mx-auto cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Next Round</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

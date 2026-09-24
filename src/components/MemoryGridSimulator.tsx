import React, { useState, useEffect } from 'react';
import { ProfileType, AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import confetti from 'canvas-confetti';
import { Layers, RotateCcw, CheckCircle, XCircle, Award, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import { GameTutorialModal } from './GameTutorialModal';

// Synthetic sound generation helper for Memory Grid success/failure
const playMemoryFeedbackSound = (isCorrect: boolean, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isCorrect) {
      // Gentle chime arpeggio
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440.00, ctx.currentTime); // A4
      osc.frequency.setValueAtTime(554.37, ctx.currentTime + 0.08); // C#5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.16); // E5
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else {
      // Soft buzzer warning tone
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220.00, ctx.currentTime); // A3
      osc.frequency.exponentialRampToValueAtTime(110.00, ctx.currentTime + 0.2);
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

// Tactical feedback sound on cell touch selection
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
}

export const MemoryGridSimulator: React.FC<MemoryGridSimulatorProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
}) => {
  const profile = AGE_BRACKETS[activeAgeBracket];
  
  // Grid size adapts based on chosen difficulty level
  const gridSize =
    difficultyLevel === 'easy'
      ? 3
      : difficultyLevel === 'difficult'
      ? 5
      : 4; // intermediate is 4x4
  const totalCells = gridSize * gridSize;

  const [pattern, setPattern] = useState<number[]>([]);
  const [userSelected, setUserSelected] = useState<number[]>([]);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'recalling' | 'result'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  const { user, progress } = useAuth();

  // Reset phase when active profile or difficulty changes
  useEffect(() => {
    setPhase('idle');
    setPattern([]);
    setUserSelected([]);
    setFeedback(null);
  }, [activeAgeBracket, difficultyLevel]);

  // Generate random pattern based on grid size & difficulty
  const startNewGame = () => {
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

    // Show pattern for 2.5s then hide
    setTimeout(() => {
      setPhase('recalling');
      setStartTime(performance.now());
    }, 2500);
  };

  const handleCellClick = (cellIdx: number) => {
    if (phase !== 'recalling' || userSelected.includes(cellIdx)) return;

    // Trigger synthetic selection beep
    playSelectionTapSound(soundEnabled);

    const nextSelected = [...userSelected, cellIdx];
    setUserSelected(nextSelected);

    // Check if cell is wrong
    if (!pattern.includes(cellIdx)) {
      const latencyMs = Math.round(performance.now() - startTime);
      setPhase('result');
      setFeedback('WRONG CELL! Pattern missed.');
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

    // Check if complete pattern matched
    if (nextSelected.length === pattern.length) {
      const latencyMs = Math.round(performance.now() - startTime);
      setPhase('result');
      setFeedback('PERFECT RECALL! All cells matched.');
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

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      {/* Immersive subtle ambient background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* Interactive Game Tutorial Modal */}
      <GameTutorialModal
        gameType="memory"
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Top HUD */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">Grid:</span>
            <span className="font-bold text-emerald-300 text-sm">{gridSize}x{gridSize}</span>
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

      {/* Main Grid Canvas */}
      <div className="my-auto text-center space-y-4 py-4 relative z-10">
        {phase === 'idle' ? (
          <div className="space-y-4 py-8">
            <div className="w-16 h-16 rounded-full bg-emerald-600/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <Layers className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Spatial Memory Grid</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                Memorize the highlighted grid cells before they disappear!
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Start Game
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              {phase === 'showing' && <span className="text-amber-400 font-bold animate-pulse">MEMORIZE PATTERN NOW...</span>}
              {phase === 'recalling' && <span className="text-emerald-400 font-bold">TAP MATCHED PATTERN CELLS!</span>}
              {phase === 'result' && <span className="text-blue-400 font-bold">TRIAL COMPLETE</span>}
            </div>

            {/* Interactive Grid */}
            <div
              className="grid gap-2 p-3 bg-slate-950 rounded-2xl border border-slate-800 mx-auto shadow-inner max-w-sm"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalCells }).map((_, idx) => {
                const isPatternCell = pattern.includes(idx);
                const isUserChosen = userSelected.includes(idx);

                let bgClass = 'bg-slate-900 border-slate-800 hover:border-slate-700';

                if (phase === 'showing' && isPatternCell) {
                  bgClass = 'bg-gradient-to-tr from-amber-400 to-yellow-300 border-amber-300 shadow-lg shadow-amber-500/40 animate-pulse scale-[1.03]';
                } else if (phase === 'recalling') {
                  if (isUserChosen) {
                    bgClass = isPatternCell
                      ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 border-emerald-400 shadow-md shadow-emerald-500/20'
                      : 'bg-gradient-to-tr from-red-500 to-pink-500 border-red-400 shadow-md';
                  }
                } else if (phase === 'result') {
                  if (isPatternCell) {
                    bgClass = 'bg-gradient-to-tr from-emerald-500 to-teal-400 border-emerald-400';
                  } else if (isUserChosen && !isPatternCell) {
                    bgClass = 'bg-gradient-to-tr from-red-500 to-pink-500 border-red-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={phase !== 'recalling'}
                    onClick={() => handleCellClick(idx)}
                    className={`aspect-square rounded-xl border transition-all transform active:scale-90 cursor-pointer ${bgClass}`}
                  ></button>
                );
              })}
            </div>

            {/* Result Feedback - Stable Fixed Height Block to Prevent Shift */}
            <div className="h-14 flex items-center justify-center w-full max-w-xs mx-auto">
              {feedback ? (
                <div
                  className={`w-full p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in duration-150 ${
                    feedback.includes('PERFECT')
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                      : 'bg-red-500/15 border-red-500 text-red-300'
                  }`}
                >
                  {feedback.includes('PERFECT') ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 text-red-500" />
                  )}
                  <span>{feedback}</span>
                </div>
              ) : (
                <div className="text-slate-500 text-xs italic font-mono">
                  {phase === 'showing' ? 'Study the pattern highlights...' : 'Select the matching tiles.'}
                </div>
              )}
            </div>

            {phase === 'result' && (
              <button
                onClick={startNewGame}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-md text-xs flex items-center gap-2 mx-auto cursor-pointer"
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

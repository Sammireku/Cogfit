import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, Play, RotateCcw, Shuffle, Star, Trophy } from 'lucide-react';
import { AgeBracketKey } from '../types/godot';
import { triggerHaptic } from '../utils/haptics';
import { LevelChapterPicker } from './LevelChapterPicker';

interface TileSlideSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

type GamePhase = 'TITLE' | 'PLAYING' | 'LEVEL_CLEAR';
type TileTheme = 'numbers' | 'prism' | 'reverse';

interface SlideLevelDef {
  id: number;
  title: string;
  size: number;
  shuffleSteps: number;
  theme: TileTheme;
  parMoves: number;
}

const THEMES: TileTheme[] = ['numbers', 'prism', 'reverse'];
const THEME_NAMES: Record<TileTheme, string> = {
  numbers: 'Classic',
  prism: 'Prism Spectrum',
  reverse: 'Reverse Order',
};

const SLIDE_LEVELS: SlideLevelDef[] = Array.from({ length: 60 }, (_, idx) => {
  const id = idx + 1;
  const theme = THEMES[idx % 3];
  if (id <= 18) {
    const shuffleSteps = 12 + Math.round(((id - 1) / 17) * 38);
    return {
      id,
      title: `${THEME_NAMES[theme]} 8`,
      size: 3,
      shuffleSteps,
      theme,
      parMoves: Math.round(16 + (id - 1) * 1.4),
    };
  }
  if (id <= 48) {
    const localIdx = id - 19;
    const shuffleSteps = 24 + Math.round((localIdx / 29) * 66);
    return {
      id,
      title: `${THEME_NAMES[theme]} 15`,
      size: 4,
      shuffleSteps,
      theme,
      parMoves: Math.round(42 + localIdx * 1.8),
    };
  }
  const localIdx = id - 49;
  const shuffleSteps = 40 + Math.round((localIdx / 11) * 70);
  return {
    id,
    title: `${THEME_NAMES[theme]} 24`,
    size: 5,
    shuffleSteps,
    theme,
    parMoves: Math.round(80 + localIdx * 5),
  };
});

const PRISM_PALETTE = [
  '#E11D48', '#F43F5E', '#F97360', '#FB923C',
  '#EA580C', '#D97706', '#F59E0B', '#CA8A04',
  '#65A30D', '#16A34A', '#10B981', '#059669',
  '#0D9488', '#0891B2', '#06B6D4', '#0284C7',
  '#2563EB', '#3B82F6', '#4F46E5', '#635BFF',
  '#7C3AED', '#9333EA', '#C026D3', '#DB2777',
];

function getGoalBoard(size: number, theme: TileTheme): number[] {
  const total = size * size;
  if (theme === 'reverse') {
    const arr = Array.from({ length: total - 1 }, (_, i) => total - 1 - i);
    return [...arr, 0];
  }
  const arr = Array.from({ length: total - 1 }, (_, i) => i + 1);
  return [...arr, 0];
}

// Guaranteed 100% solvable shuffle by walking random valid blank swaps from goal state
function createShuffledBoard(size: number, theme: TileTheme, steps: number): number[] {
  const board = getGoalBoard(size, theme);
  let blankIdx = board.indexOf(0);
  let prevBlank = -1;

  for (let s = 0; s < steps; s++) {
    const r = Math.floor(blankIdx / size);
    const c = blankIdx % size;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(blankIdx - size);
    if (r < size - 1) neighbors.push(blankIdx + size);
    if (c > 0) neighbors.push(blankIdx - 1);
    if (c < size - 1) neighbors.push(blankIdx + 1);
    const candidates = neighbors.filter((n) => n !== prevBlank);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? neighbors[0];
    board[blankIdx] = board[pick];
    board[pick] = 0;
    prevBlank = blankIdx;
    blankIdx = pick;
  }

  // Ensure it's not accidentally already solved while preserving solvability parity
  const goal = getGoalBoard(size, theme);
  if (board.every((v, i) => v === goal[i])) {
    const bIdx = size * size - 1;
    const m1 = bIdx - 1;
    const m2 = m1 - size;
    board[bIdx] = board[m1];
    board[m1] = board[m2];
    board[m2] = 0;
  }

  return board;
}

const playSlideSound = (isWin: boolean, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    if (isWin) {
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.34);
    } else {
      osc.frequency.setValueAtTime(340, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(480, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    }
  } catch {}
};

export const TileSlideSimulator: React.FC<TileSlideSimulatorProps> = ({
  difficultyLevel,
  onRecordTrial,
  soundEnabled,
  isPaused = false,
}) => {
  const initialIdx = difficultyLevel === 'easy' ? 0 : difficultyLevel === 'difficult' ? 4 : 1;
  const [levelIdx, setLevelIdx] = useState(initialIdx);
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const level = SLIDE_LEVELS[levelIdx];
  const goal = getGoalBoard(level.size, level.theme);

  const [board, setBoard] = useState<number[]>(() =>
    createShuffledBoard(level.size, level.theme, level.shuffleSteps)
  );
  const [moves, setMoves] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const progressMilestonesRef = useRef<number>(0);

  const correctCount = board.reduce((sum, val, idx) => (val !== 0 && val === goal[idx] ? sum + 1 : sum), 0);
  const maxTiles = level.size * level.size - 1;
  const pct = Math.round((correctCount / maxTiles) * 100);

  const startLevel = useCallback((idx: number) => {
    const lv = SLIDE_LEVELS[idx];
    setLevelIdx(idx);
    setBoard(createShuffledBoard(lv.size, lv.theme, lv.shuffleSteps));
    setMoves(0);
    setShowPreview(false);
    progressMilestonesRef.current = 0;
    setPhase('PLAYING');
    startTimeRef.current = Date.now();
  }, []);

  const checkSolved = useCallback(
    (nextBoard: number[]) => {
      const target = getGoalBoard(level.size, level.theme);
      const exact = nextBoard.reduce((sum, val, idx) => (val !== 0 && val === target[idx] ? sum + 1 : sum), 0);

      // Emit trial hits as milestones lock into place to reward steady Roadmap progress
      const milestone = Math.floor(exact / 2);
      if (milestone > progressMilestonesRef.current) {
        progressMilestonesRef.current = milestone;
        onRecordTrial(true, Math.max(300, Math.min(3500, Date.now() - startTimeRef.current)));
      }

      if (exact === level.size * level.size - 1) {
        playSlideSound(true, soundEnabled);
        triggerHaptic('levelUp');
        onRecordTrial(true, Math.max(300, Math.min(3500, Date.now() - startTimeRef.current)));
        setPhase('LEVEL_CLEAR');
      }
    },
    [level.size, level.theme, onRecordTrial, soundEnabled]
  );

  // Supports sliding a single adjacent tile OR pushing multiple tiles along the same row/col!
  const slideTileAt = useCallback(
    (idx: number) => {
      if (phase !== 'PLAYING' || isPaused) return;
      const blankIdx = board.indexOf(0);
      if (idx === blankIdx) return;

      const size = level.size;
      const tr = Math.floor(idx / size);
      const tc = idx % size;
      const br = Math.floor(blankIdx / size);
      const bc = blankIdx % size;

      if (tr !== br && tc !== bc) return;

      const next = board.slice();
      if (tr === br) {
        const step = tc > bc ? 1 : -1;
        for (let c = bc; c !== tc; c += step) {
          next[br * size + c] = next[br * size + c + step];
        }
        next[idx] = 0;
      } else {
        const step = tr > br ? 1 : -1;
        for (let r = br; r !== tr; r += step) {
          next[r * size + bc] = next[(r + step) * size + bc];
        }
        next[idx] = 0;
      }

      setBoard(next);
      setMoves((m) => m + 1);
      playSlideSound(false, soundEnabled);
      triggerHaptic('tap');
      checkSolved(next);
    },
    [board, checkSolved, isPaused, level.size, phase, soundEnabled]
  );

  // Keyboard arrow keys move tiles into the blank space
  useEffect(() => {
    if (phase !== 'PLAYING' || isPaused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const size = level.size;
      const blankIdx = board.indexOf(0);
      const br = Math.floor(blankIdx / size);
      const bc = blankIdx % size;
      if (e.key === 'ArrowLeft' && bc < size - 1) {
        e.preventDefault();
        slideTileAt(blankIdx + 1);
      } else if (e.key === 'ArrowRight' && bc > 0) {
        e.preventDefault();
        slideTileAt(blankIdx - 1);
      } else if (e.key === 'ArrowUp' && br < size - 1) {
        e.preventDefault();
        slideTileAt(blankIdx + size);
      } else if (e.key === 'ArrowDown' && br > 0) {
        e.preventDefault();
        slideTileAt(blankIdx - size);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [board, isPaused, level.size, phase, slideTileAt]);

  const stars = moves <= level.parMoves ? 3 : moves <= level.parMoves * 1.5 ? 2 : 1;

  return (
    <div className="w-full max-w-lg mx-auto space-y-3 select-none">
      {/* Compact HUD */}
      <div className="bg-white border border-[#E8E8F0] rounded-2xl p-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <span className="text-[#1E1B4B]">
            <span className="text-[#635BFF]">Level {level.id}/{SLIDE_LEVELS.length}</span>
            <span className="text-[#CBD5E1] mx-1.5">·</span>
            <span>{level.title}</span>
          </span>
          <span className="text-[#5C5B7A] tabular-nums">
            {correctCount}/{maxTiles} placed · {moves} moves
          </span>
        </div>
        <div className="w-full h-2 bg-[#F1F0F7] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F97360] via-[#635BFF] to-[#10B981] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Sliding Board */}
      <div className="relative bg-white border border-[#E8E8F0] rounded-3xl p-3 sm:p-4 shadow-sm">
        <div
          className="grid gap-1.5 sm:gap-2 aspect-square w-full max-w-[380px] mx-auto bg-[#EEF0F6] p-2 rounded-2xl"
          style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))` }}
        >
          {(showPreview ? goal : board).map((val, idx) => {
            if (val === 0) {
              return <div key={`blank-${idx}`} className="rounded-xl bg-[#E2E5F0]/60" />;
            }
            const isPlaced = val === goal[idx];
            const paletteIdx = Math.min(PRISM_PALETTE.length - 1, Math.max(0, val - 1));
            const bgColor = level.theme === 'prism' ? PRISM_PALETTE[paletteIdx] : undefined;

            return (
              <button
                key={`${val}-${showPreview ? 'p' : 'b'}`}
                type="button"
                disabled={showPreview}
                onClick={() => slideTileAt(idx)}
                style={bgColor ? { backgroundColor: bgColor } : undefined}
                className={`rounded-xl font-extrabold flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer tabular-nums shadow-xs ${
                  level.size === 3
                    ? 'text-2xl sm:text-3xl'
                    : level.size === 4
                    ? 'text-lg sm:text-2xl'
                    : 'text-sm sm:text-lg'
                } ${
                  level.theme === 'prism'
                    ? `text-white border-2 ${isPlaced ? 'border-white ring-2 ring-[#1E1B4B]/20' : 'border-white/50'}`
                    : isPlaced
                    ? 'bg-[#D1FAE5] text-[#065F46] border-2 border-[#10B981]'
                    : 'bg-white text-[#1E1B4B] border border-[#CBD5E1] hover:border-[#635BFF]'
                }`}
                aria-label={`Tile ${val}`}
              >
                {val}
              </button>
            );
          })}
        </div>

        {/* Title Overlay */}
        {phase === 'TITLE' && (
          <div className="absolute inset-0 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-3.5 sm:p-5 text-center space-y-2.5 sm:space-y-3 overflow-y-auto z-20">
            <div className="space-y-0.5 max-w-xs">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E1B4B]">Tile Slide</h3>
              <p className="text-[11px] sm:text-xs text-[#5C5B7A]">
                Slide tiles (or push a whole row/column) into the blank space to restore order.
              </p>
            </div>
            <LevelChapterPicker
              selectedLevel={levelIdx + 1}
              onSelectLevel={(lv) => setLevelIdx(lv - 1)}
              totalLevels={SLIDE_LEVELS.length}
            />
            <p className="text-[11px] font-semibold text-[#635BFF]">
              {level.title} · {level.size}×{level.size} · Target:{' '}
              {level.theme === 'reverse' ? `${maxTiles} down to 1` : `1 to ${maxTiles}`}
            </p>
            <button
              type="button"
              onClick={() => startLevel(levelIdx)}
              className="px-6 py-2.5 rounded-2xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Level {level.id}</span>
            </button>
          </div>
        )}

        {/* Level Clear Overlay */}
        {phase === 'LEVEL_CLEAR' && (
          <div className="absolute inset-0 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] flex items-center justify-center">
              <Trophy className="w-7 h-7 text-[#D97706]" />
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-6 h-6 ${s <= stars ? 'text-[#F59E0B] fill-[#FBBF24]' : 'text-[#E2E8F0]'}`}
                />
              ))}
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-[#1E1B4B]">Puzzle Solved!</h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A] tabular-nums">
                {moves} moves (par {level.parMoves})
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => setPhase('TITLE')}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
              >
                Levels
              </button>
              <button
                type="button"
                onClick={() => startLevel(levelIdx)}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-extrabold cursor-pointer"
              >
                Replay
              </button>
              {levelIdx + 1 < SLIDE_LEVELS.length ? (
                <button
                  type="button"
                  onClick={() => startLevel(Math.min(SLIDE_LEVELS.length - 1, levelIdx + 1))}
                  className="px-5 py-2.5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Next Level</span>
                </button>
              ) : (
                <span className="px-4 py-2.5 rounded-xl bg-[#ECFDF5] text-[#059669] text-xs font-extrabold">
                  All 60 Cleared!
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#7C7B99] tabular-nums">
          Par {level.parMoves} moves · {level.size}×{level.size}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={phase !== 'PLAYING' || isPaused}
            onPointerDown={() => setShowPreview(true)}
            onPointerUp={() => setShowPreview(false)}
            onPointerLeave={() => setShowPreview(false)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFEBFF] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#635BFF]" />
            <span>Hold Goal</span>
          </button>
          <button
            type="button"
            disabled={phase !== 'PLAYING' || isPaused}
            onClick={() => startLevel(levelIdx)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FEF3C7] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Reshuffle</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('TITLE')}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF2F0] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#F97360]" />
            <span>Levels</span>
          </button>
        </div>
      </div>
    </div>
  );
};

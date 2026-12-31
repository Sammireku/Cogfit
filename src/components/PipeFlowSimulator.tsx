import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, Play, RotateCcw, Star, Trash2, Trophy } from 'lucide-react';
import { AgeBracketKey } from '../types/godot';
import { triggerHaptic } from '../utils/haptics';

interface PipeFlowSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

type Coord = [number, number];
type GamePhase = 'TITLE' | 'PLAYING' | 'LEVEL_CLEAR';

interface PipeColorMeta {
  id: number;
  label: string;
  stroke: string;
  nodeBg: string;
  glyph: 'circle' | 'diamond' | 'triangle' | 'star' | 'square' | 'hex';
}

const PIPE_COLORS: PipeColorMeta[] = [
  { id: 0, label: 'Ruby', stroke: '#E11D48', nodeBg: '#FFE4E6', glyph: 'circle' },
  { id: 1, label: 'Sky', stroke: '#0284C7', nodeBg: '#E0F2FE', glyph: 'diamond' },
  { id: 2, label: 'Emerald', stroke: '#059669', nodeBg: '#D1FAE5', glyph: 'triangle' },
  { id: 3, label: 'Amber', stroke: '#D97706', nodeBg: '#FEF3C7', glyph: 'star' },
  { id: 4, label: 'Violet', stroke: '#7C3AED', nodeBg: '#EDE9FE', glyph: 'square' },
  { id: 5, label: 'Coral', stroke: '#F97360', nodeBg: '#FFEDD5', glyph: 'hex' },
];

interface PipeLevelDef {
  id: number;
  title: string;
  size: number;
  solutions: Coord[][];
}

// Every level's solutions partition 100% of grid cells orthogonally with zero overlaps
const LEVELS: PipeLevelDef[] = [
  {
    id: 1,
    title: 'Warmup Grid',
    size: 4,
    solutions: [
      [[0, 0], [1, 0], [1, 1]],
      [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]],
      [[1, 2], [2, 2], [2, 1], [2, 0], [3, 0]],
      [[3, 1], [3, 2], [3, 3]],
    ],
  },
  {
    id: 2,
    title: 'Spiral Harbor',
    size: 4,
    solutions: [
      [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]],
      [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3]],
      [[1, 1], [2, 1], [2, 2], [1, 2]],
    ],
  },
  {
    id: 3,
    title: 'Corner Weave',
    size: 5,
    solutions: [
      [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4]],
      [[1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [4, 3], [4, 4]],
      [[2, 1], [2, 2], [3, 2], [3, 1], [4, 1], [4, 2]],
    ],
  },
  {
    id: 4,
    title: 'Twin Loops',
    size: 5,
    solutions: [
      [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 2]],
      [[0, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4]],
      [[1, 1], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2]],
      [[2, 1], [3, 1], [3, 2], [3, 3], [4, 3]],
    ],
  },
  {
    id: 5,
    title: 'Inner Circuit',
    size: 6,
    solutions: [
      [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [5, 1], [5, 2]],
      [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 5]],
      [[1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [3, 5], [4, 5], [5, 5]],
      [[2, 1], [2, 2], [2, 3], [3, 3], [4, 3], [5, 3], [5, 4], [4, 4]],
      [[3, 1], [3, 2], [4, 2], [4, 1]],
    ],
  },
  {
    id: 6,
    title: 'Grand Conduit',
    size: 6,
    solutions: [
      [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0]],
      [[0, 3], [0, 4], [0, 5], [1, 5], [1, 4], [1, 3]],
      [[2, 0], [2, 1], [3, 1], [3, 0], [4, 0], [5, 0]],
      [[2, 2], [3, 2], [4, 2], [5, 2], [5, 1], [4, 1]],
      [[2, 3], [2, 4], [2, 5], [3, 5], [3, 4], [3, 3]],
      [[4, 3], [4, 4], [4, 5], [5, 5], [5, 4], [5, 3]],
    ],
  },
];

const sameCell = (a: Coord, b: Coord) => a[0] === b[0] && a[1] === b[1];
const isAdjacent = (a: Coord, b: Coord) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;

const EndpointGlyph: React.FC<{ meta: PipeColorMeta }> = ({ meta }) => {
  switch (meta.glyph) {
    case 'circle':
      return <span className="w-3.5 h-3.5 rounded-full bg-white/95" />;
    case 'diamond':
      return <span className="w-3 h-3 bg-white/95 rotate-45 rounded-[2px]" />;
    case 'triangle':
      return (
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5">
          <polygon points="8,2 14,13 2,13" fill="#FFFFFF" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5">
          <polygon points="8,1.5 9.9,5.6 14.4,6.2 11.1,9.3 12,13.8 8,11.6 4,13.8 4.9,9.3 1.6,6.2 6.1,5.6" fill="#FFFFFF" />
        </svg>
      );
    case 'square':
      return <span className="w-3 h-3 rounded-[2px] bg-white/95" />;
    default:
      return (
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5">
          <polygon points="8,1.5 13.8,4.8 13.8,11.2 8,14.5 2.2,11.2 2.2,4.8" fill="#FFFFFF" />
        </svg>
      );
  }
};

const playPipeTone = (freq: number, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch {}
};

export const PipeFlowSimulator: React.FC<PipeFlowSimulatorProps> = ({
  difficultyLevel,
  onRecordTrial,
  soundEnabled,
  isPaused = false,
}) => {
  const defaultIdx = difficultyLevel === 'easy' ? 0 : difficultyLevel === 'difficult' ? 4 : 2;
  const [levelIdx, setLevelIdx] = useState(defaultIdx);
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [paths, setPaths] = useState<Record<number, Coord[]>>({});
  const [drawingColor, setDrawingColor] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [moves, setMoves] = useState(0);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const level = LEVELS[levelIdx];
  const totalCells = level.size * level.size;

  const endpointMap = useMemo(() => {
    const map = new Map<string, number>();
    level.solutions.forEach((sol, colorId) => {
      const start = sol[0];
      const end = sol[sol.length - 1];
      map.set(`${start[0]},${start[1]}`, colorId);
      map.set(`${end[0]},${end[1]}`, colorId);
    });
    return map;
  }, [level]);

  const cellOwnerMap = useMemo(() => {
    const map = new Map<string, number>();
    Object.entries(paths).forEach(([cStr, list]) => {
      const cId = Number(cStr);
      list.forEach(([r, c]) => map.set(`${r},${c}`, cId));
    });
    return map;
  }, [paths]);

  const isPairConnected = useCallback(
    (colorId: number, currentPaths: Record<number, Coord[]> = paths) => {
      const path = currentPaths[colorId];
      if (!path || path.length < 2) return false;
      const sol = level.solutions[colorId];
      const a = sol[0];
      const b = sol[sol.length - 1];
      const first = path[0];
      const last = path[path.length - 1];
      return (sameCell(first, a) && sameCell(last, b)) || (sameCell(first, b) && sameCell(last, a));
    },
    [level.solutions, paths]
  );

  const connectedPairs = level.solutions.filter((_, idx) => isPairConnected(idx)).length;
  const filledCells = cellOwnerMap.size;
  const fillPct = Math.round((filledCells / totalCells) * 100);

  const startLevel = useCallback((idx: number) => {
    setLevelIdx(idx);
    setPaths({});
    setDrawingColor(null);
    setHintsUsed(0);
    setMoves(0);
    setPhase('PLAYING');
    startTimeRef.current = Date.now();
  }, []);

  const checkWin = useCallback(
    (nextPaths: Record<number, Coord[]>) => {
      const allConnected = level.solutions.every((_, idx) => isPairConnected(idx, nextPaths));
      if (!allConnected) return;
      const covered = new Set<string>();
      Object.values(nextPaths).forEach((list) => list.forEach(([r, c]) => covered.add(`${r},${c}`)));
      if (covered.size === totalCells) {
        triggerHaptic('levelUp');
        playPipeTone(740, soundEnabled);
        onRecordTrial(true, Math.max(400, Math.min(4000, Date.now() - startTimeRef.current)));
        setDrawingColor(null);
        setPhase('LEVEL_CLEAR');
      }
    },
    [isPairConnected, level.solutions, onRecordTrial, soundEnabled, totalCells]
  );

  const beginAtCell = (r: number, c: number) => {
    if (phase !== 'PLAYING' || isPaused) return;
    const key = `${r},${c}`;
    const epColor = endpointMap.get(key);
    const ownerColor = cellOwnerMap.get(key);

    if (epColor !== undefined) {
      setPaths((prev) => ({ ...prev, [epColor]: [[r, c]] }));
      setDrawingColor(epColor);
      setMoves((m) => m + 1);
      triggerHaptic('tap');
      return;
    }

    if (ownerColor !== undefined) {
      const existing = paths[ownerColor] || [];
      const cutIdx = existing.findIndex((p) => sameCell(p, [r, c]));
      if (cutIdx >= 0) {
        setPaths((prev) => ({ ...prev, [ownerColor]: existing.slice(0, cutIdx + 1) }));
        setDrawingColor(ownerColor);
        triggerHaptic('tap');
      }
    }
  };

  const extendToCell = (r: number, c: number) => {
    if (phase !== 'PLAYING' || isPaused || drawingColor === null) return;
    const target: Coord = [r, c];
    const current = paths[drawingColor] || [];
    if (current.length === 0) return;

    const head = current[current.length - 1];
    if (sameCell(head, target)) return;

    // Backtrack if moving onto an earlier cell of the same path
    const selfIdx = current.findIndex((p) => sameCell(p, target));
    if (selfIdx >= 0) {
      setPaths((prev) => ({ ...prev, [drawingColor]: current.slice(0, selfIdx + 1) }));
      return;
    }

    if (!isAdjacent(head, target)) return;

    // Cannot enter another color's endpoint
    const epColor = endpointMap.get(`${r},${c}`);
    if (epColor !== undefined && epColor !== drawingColor) return;

    // Stop extending if head is already the OTHER endpoint of this pair
    const sol = level.solutions[drawingColor];
    const otherEp = sameCell(current[0], sol[0]) ? sol[sol.length - 1] : sol[0];
    if (current.length > 1 && sameCell(head, otherEp)) return;

    // Clear conflicting other path cleanly if crossing it
    const nextPaths: Record<number, Coord[]> = { ...paths };
    Object.keys(nextPaths).forEach((k) => {
      const cid = Number(k);
      if (cid === drawingColor) return;
      const hitIdx = nextPaths[cid].findIndex((p) => sameCell(p, target));
      if (hitIdx >= 0) {
        nextPaths[cid] = nextPaths[cid].slice(0, hitIdx);
      }
    });

    const updated = [...current, target];
    nextPaths[drawingColor] = updated;
    setPaths(nextPaths);

    if (sameCell(target, otherEp)) {
      playPipeTone(520 + drawingColor * 55, soundEnabled);
      triggerHaptic('correct');
      onRecordTrial(true, 900);
      setDrawingColor(null);
      checkWin(nextPaths);
    }
  };

  const cellFromPointer = (clientX: number, clientY: number): Coord | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const c = Math.floor(((clientX - rect.left) / rect.width) * level.size);
    const r = Math.floor(((clientY - rect.top) / rect.height) * level.size);
    if (r < 0 || r >= level.size || c < 0 || c >= level.size) return null;
    return [r, c];
  };

  const handleHint = () => {
    if (phase !== 'PLAYING' || isPaused) return;
    const incompleteIdx = level.solutions.findIndex((_, idx) => !isPairConnected(idx));
    if (incompleteIdx < 0) return;
    const sol = level.solutions[incompleteIdx];
    const nextPaths: Record<number, Coord[]> = { ...paths };
    // Clear any cells occupied by other colors along the hinted solution
    Object.keys(nextPaths).forEach((k) => {
      const cid = Number(k);
      if (cid === incompleteIdx) return;
      const overlaps = nextPaths[cid].some((p) => sol.some((s) => sameCell(s, p)));
      if (overlaps) delete nextPaths[cid];
    });
    nextPaths[incompleteIdx] = sol.map(([r, c]) => [r, c]);
    setPaths(nextPaths);
    setHintsUsed((h) => h + 1);
    playPipeTone(620, soundEnabled);
    triggerHaptic('selection');
    checkWin(nextPaths);
  };

  const stars = hintsUsed === 0 ? 3 : hintsUsed === 1 ? 2 : 1;

  return (
    <div className="w-full max-w-lg mx-auto space-y-3 select-none">
      {/* Compact HUD */}
      <div className="bg-white border border-[#E8E8F0] rounded-2xl p-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <span className="text-[#1E1B4B]">
            <span className="text-[#635BFF]">Level {level.id}</span>
            <span className="text-[#CBD5E1] mx-1.5">·</span>
            <span>{level.title}</span>
          </span>
          <span className="text-[#5C5B7A] tabular-nums">
            {connectedPairs}/{level.solutions.length} flows · {fillPct}% filled
          </span>
        </div>
        <div className="w-full h-2 bg-[#F1F0F7] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#635BFF] via-[#0284C7] to-[#10B981] transition-all duration-300"
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {/* Pipe Grid Canvas */}
      <div className="relative bg-white border border-[#E8E8F0] rounded-3xl p-3 sm:p-4 shadow-sm">
        <div
          ref={boardRef}
          className="relative aspect-square w-full max-w-[390px] mx-auto rounded-2xl bg-[#F4F4F9] p-1.5 touch-none"
          onPointerUp={() => setDrawingColor(null)}
          onPointerLeave={() => setDrawingColor(null)}
          onPointerMove={(e) => {
            if (drawingColor === null) return;
            const cell = cellFromPointer(e.clientX, e.clientY);
            if (cell) extendToCell(cell[0], cell[1]);
          }}
        >
          {/* SVG Pipe Segments */}
          <svg
            viewBox={`0 0 ${level.size * 100} ${level.size * 100}`}
            className="absolute inset-1.5 w-[calc(100%-0.75rem)] h-[calc(100%-0.75rem)] pointer-events-none z-10"
          >
            {Object.entries(paths).map(([cStr, list]) => {
              if (list.length < 2) return null;
              const meta = PIPE_COLORS[Number(cStr)] || PIPE_COLORS[0];
              const d = list
                .map(([r, c], i) => `${i === 0 ? 'M' : 'L'} ${c * 100 + 50} ${r * 100 + 50}`)
                .join(' ');
              return (
                <path
                  key={cStr}
                  d={d}
                  fill="none"
                  stroke={meta.stroke}
                  strokeWidth="36"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.92"
                />
              );
            })}
          </svg>

          {/* Interactive Cell Grid */}
          <div
            className="relative grid gap-1 w-full h-full"
            style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: level.size }).map((_, r) =>
              Array.from({ length: level.size }).map((__, c) => {
                const key = `${r},${c}`;
                const epColor = endpointMap.get(key);
                const owner = cellOwnerMap.get(key);
                const meta = epColor !== undefined ? PIPE_COLORS[epColor] : owner !== undefined ? PIPE_COLORS[owner] : null;

                return (
                  <div
                    key={key}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      beginAtCell(r, c);
                    }}
                    className="rounded-xl bg-white/95 border border-[#E6E6F0] flex items-center justify-center relative cursor-pointer"
                  >
                    {epColor !== undefined && meta && (
                      <div
                        className="relative z-20 w-[68%] h-[68%] rounded-full flex items-center justify-center shadow-md border-2 border-white"
                        style={{ backgroundColor: meta.stroke }}
                      >
                        <EndpointGlyph meta={meta} />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Title Overlay */}
        {phase === 'TITLE' && (
          <div className="absolute inset-0 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-5 text-center space-y-4">
            <div className="space-y-1 max-w-xs">
              <h3 className="text-xl font-extrabold text-[#1E1B4B]">Pipe Flow</h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A]">
                Drag between matching icons to connect every pair and fill 100% of the board without crossing paths.
              </p>
            </div>
            <div className="flex items-center gap-1.5 justify-center flex-wrap">
              {LEVELS.map((lv, idx) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setLevelIdx(idx);
                  }}
                  className={`px-3 h-9 rounded-xl text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                    levelIdx === idx
                      ? 'bg-[#1E1B4B] text-white'
                      : 'bg-[#FAF9F5] border border-[#E8E8F0] text-[#1E1B4B] hover:border-[#635BFF]'
                  }`}
                >
                  L{lv.id} · {lv.size}×{lv.size}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => startLevel(levelIdx)}
              className="px-6 py-3 rounded-2xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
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
              <h3 className="text-xl font-extrabold text-[#1E1B4B]">All Flows Connected!</h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A] tabular-nums">
                {level.title} · {moves} moves · {hintsUsed} hint{hintsUsed === 1 ? '' : 's'}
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
              <button
                type="button"
                onClick={() => startLevel((levelIdx + 1) % LEVELS.length)}
                className="px-5 py-2.5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Next Level</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#7C7B99] tabular-nums">
          {moves} moves · {level.size}×{level.size} board
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={phase !== 'PLAYING' || isPaused}
            onClick={handleHint}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FEF3C7] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Hint</span>
          </button>
          <button
            type="button"
            disabled={phase !== 'PLAYING' || isPaused}
            onClick={() => {
              setPaths({});
              setDrawingColor(null);
              triggerHaptic('tap');
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF2F0] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#F97360]" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('TITLE')}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#635BFF]" />
            <span>Levels</span>
          </button>
        </div>
      </div>
    </div>
  );
};

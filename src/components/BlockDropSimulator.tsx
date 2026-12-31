import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ChevronsDown,
  Clock,
  Layers,
  Pickaxe,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  Trophy,
} from 'lucide-react';
import { AgeBracketKey } from '../types/godot';
import { triggerHaptic } from '../utils/haptics';
import { LevelChapterPicker } from './LevelChapterPicker';

const TOTAL_LEVELS = 60;

interface BlockDropSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

type GamePhase = 'TITLE' | 'PLAYING' | 'LEVEL_CLEAR' | 'GAME_OVER';
type GameMode = 'marathon' | 'dig' | 'sprint';

const COLS = 10;
const ROWS = 16;
const STONE_ID = 9;

interface PieceDef {
  id: number;
  name: string;
  color: string;
  border: string;
  matrix: number[][];
}

const PIECES: PieceDef[] = [
  { id: 1, name: 'I', color: '#0284C7', border: '#7DD3FC', matrix: [[1, 1, 1, 1]] },
  { id: 2, name: 'O', color: '#D97706', border: '#FCD34D', matrix: [[1, 1], [1, 1]] },
  { id: 3, name: 'T', color: '#7C3AED', border: '#C4B5FD', matrix: [[0, 1, 0], [1, 1, 1]] },
  { id: 4, name: 'S', color: '#059669', border: '#6EE7B7', matrix: [[0, 1, 1], [1, 1, 0]] },
  { id: 5, name: 'Z', color: '#E11D48', border: '#FDA4AF', matrix: [[1, 1, 0], [0, 1, 1]] },
  { id: 6, name: 'J', color: '#2563EB', border: '#93C5FD', matrix: [[1, 0, 0], [1, 1, 1]] },
  { id: 7, name: 'L', color: '#F97360', border: '#FDBA74', matrix: [[0, 0, 1], [1, 1, 1]] },
];

const PIECE_BY_ID: Record<number, PieceDef> = Object.fromEntries(PIECES.map((p) => [p.id, p]));
const PIECE_COLOR_MAP: Record<number, { color: string; border: string }> = {
  ...Object.fromEntries(PIECES.map((p) => [p.id, { color: p.color, border: p.border }])),
  [STONE_ID]: { color: '#64748B', border: '#94A3B8' },
};

interface ActivePiece {
  id: number;
  matrix: number[][];
  row: number;
  col: number;
}

function createEmptyGrid(): number[][] {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function createDigGrid(level: number): number[][] {
  const g = createEmptyGrid();
  const stoneRows = Math.min(10, 3 + Math.floor((level - 1) / 7));
  const pattern = (level - 1) % 6;

  for (let i = 0; i < stoneRows; i++) {
    const r = ROWS - stoneRows + i;
    let gaps: number[] = [];
    if (pattern === 0) {
      const g1 = Math.floor(Math.random() * COLS);
      const g2 = (g1 + 3 + Math.floor(Math.random() * 4)) % COLS;
      gaps = [g1, g2];
    } else if (pattern === 1) {
      gaps = [(level + i * 2) % COLS];
    } else if (pattern === 2) {
      gaps = i % 2 === 0 ? [1, 2] : [COLS - 3, COLS - 2];
    } else if (pattern === 3) {
      const center = (4 + (level % 3)) % COLS;
      gaps = [center, (center + 1) % COLS];
    } else if (pattern === 4) {
      gaps = [0, COLS - 1];
    } else {
      gaps = [(i + level) % COLS, (i + level + 5) % COLS];
    }
    const gapSet = new Set(gaps);
    for (let c = 0; c < COLS; c++) {
      g[r][c] = gapSet.has(c) ? 0 : STONE_ID;
    }
  }
  return g;
}

function countStoneRows(grid: number[][]): number {
  return grid.filter((row) => row.some((c) => c === STONE_ID)).length;
}

function refillBag(): PieceDef[] {
  const bag = PIECES.slice();
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function spawnPiece(def: PieceDef): ActivePiece {
  const col = Math.floor((COLS - def.matrix[0].length) / 2);
  return { id: def.id, matrix: def.matrix.map((r) => r.slice()), row: 0, col };
}

function rotateMatrixCW(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) rotated[c][rows - 1 - r] = matrix[r][c];
  }
  return rotated;
}

function hasCollision(grid: number[][], matrix: number[][], row: number, col: number): boolean {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;
      const nr = row + r;
      const nc = col + c;
      if (nc < 0 || nc >= COLS || nr >= ROWS) return true;
      if (nr >= 0 && grid[nr][nc] !== 0) return true;
    }
  }
  return false;
}

function mergePiece(grid: number[][], piece: ActivePiece): number[][] {
  const next = grid.map((r) => r.slice());
  for (let r = 0; r < piece.matrix.length; r++) {
    for (let c = 0; c < piece.matrix[r].length; c++) {
      if (!piece.matrix[r][c]) continue;
      const nr = piece.row + r;
      const nc = piece.col + c;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) next[nr][nc] = piece.id;
    }
  }
  return next;
}

function clearFullLines(grid: number[][]): { nextGrid: number[][]; cleared: number } {
  const kept = grid.filter((row) => row.some((cell) => cell === 0));
  const cleared = ROWS - kept.length;
  if (cleared === 0) return { nextGrid: grid, cleared: 0 };
  return { nextGrid: [...Array.from({ length: cleared }, () => Array(COLS).fill(0)), ...kept], cleared };
}

function getGhostRow(grid: number[][], piece: ActivePiece): number {
  let gRow = piece.row;
  while (!hasCollision(grid, piece.matrix, gRow + 1, piece.col)) gRow++;
  return gRow;
}

function getDropSpeedMs(difficulty: 'easy' | 'intermediate' | 'difficult', level: number): number {
  const base = difficulty === 'easy' ? 760 : difficulty === 'difficult' ? 460 : 600;
  return Math.max(115, Math.round(base - (level - 1) * 7.5));
}

function getTargetLines(difficulty: 'easy' | 'intermediate' | 'difficult', level: number, mode: GameMode): number {
  if (mode === 'sprint') {
    const sBase = difficulty === 'easy' ? 8 : difficulty === 'difficult' ? 12 : 10;
    return Math.min(30, sBase + Math.floor((level - 1) / 3));
  }
  const base = difficulty === 'easy' ? 5 : difficulty === 'difficult' ? 7 : 6;
  return Math.min(34, base + Math.floor((level - 1) / 2));
}

const playLineClearSound = (cleared: number, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const notes = cleared >= 4 ? [523, 659, 784, 1046] : [440, 554, 659];
    notes.forEach((f, idx) => osc.frequency.setValueAtTime(f, ctx.currentTime + idx * 0.06));
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
};

const playDropTick = (soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(170, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch {}
};

const MODES: Array<{ id: GameMode; label: string; desc: string; Icon: React.ElementType }> = [
  { id: 'marathon', label: 'Marathon', desc: 'Clear rising line goals as speed increases.', Icon: Layers },
  { id: 'dig', label: 'Dig Down', desc: 'Clear every buried stone row to break through.', Icon: Pickaxe },
  { id: 'sprint', label: 'Sprint', desc: 'Race the stopwatch to clear the line target.', Icon: Clock },
];

export const BlockDropSimulator: React.FC<BlockDropSimulatorProps> = ({
  difficultyLevel,
  onRecordTrial,
  soundEnabled,
  isPaused = false,
}) => {
  const [mode, setMode] = useState<GameMode>('marathon');
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [level, setLevel] = useState(1);
  const [grid, setGrid] = useState<number[][]>(() => createEmptyGrid());
  const [active, setActive] = useState<ActivePiece>(() => spawnPiece(PIECES[2]));
  const [holdId, setHoldId] = useState<number | null>(null);
  const [holdUsed, setHoldUsed] = useState(false);
  const [queue, setQueue] = useState<PieceDef[]>(() => refillBag());
  const [score, setScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [combo, setCombo] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [initialStoneRows, setInitialStoneRows] = useState(3);
  const [callout, setCallout] = useState<string | null>(null);

  const gridRef = useRef(grid);
  const activeRef = useRef(active);
  const queueRef = useRef(queue);
  const holdIdRef = useRef(holdId);
  const holdUsedRef = useRef(holdUsed);
  const phaseRef = useRef(phase);
  const pausedRef = useRef(isPaused);
  const modeRef = useRef(mode);
  const scoreRef = useRef(score);
  const linesRef = useRef(lines);
  const comboRef = useRef(combo);
  const levelRef = useRef(level);
  const pieceSpawnTimeRef = useRef(Date.now());
  const calloutTimerRef = useRef<number | null>(null);

  useEffect(() => { gridRef.current = grid; }, [grid]);
  useEffect(() => { activeRef.current = active; }, [active]);
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { holdIdRef.current = holdId; }, [holdId]);
  useEffect(() => { holdUsedRef.current = holdUsed; }, [holdUsed]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { pausedRef.current = isPaused; }, [isPaused]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { linesRef.current = lines; }, [lines]);
  useEffect(() => { comboRef.current = combo; }, [combo]);
  useEffect(() => { levelRef.current = level; }, [level]);

  useEffect(() => {
    return () => {
      if (calloutTimerRef.current) window.clearTimeout(calloutTimerRef.current);
    };
  }, []);

  const flashCallout = useCallback((label: string) => {
    setCallout(label);
    if (calloutTimerRef.current) window.clearTimeout(calloutTimerRef.current);
    calloutTimerRef.current = window.setTimeout(() => setCallout(null), 900);
  }, []);

  const targetLines = getTargetLines(difficultyLevel, level, mode);
  const stonesLeft = countStoneRows(grid);

  const drawFromQueue = useCallback(() => {
    let q = queueRef.current.slice();
    if (q.length <= 3) q = [...q, ...refillBag()];
    const next = q.shift()!;
    setQueue(q);
    queueRef.current = q;
    return next;
  }, []);

  const startRound = useCallback(
    (nextLevel: number, chosenMode?: GameMode) => {
      const m = chosenMode ?? modeRef.current;
      const bag = [...refillBag(), ...refillBag()];
      const first = bag.shift()!;
      const initialGrid = m === 'dig' ? createDigGrid(nextLevel) : createEmptyGrid();

      setMode(m);
      modeRef.current = m;
      setLevel(nextLevel);
      levelRef.current = nextLevel;
      setGrid(initialGrid);
      gridRef.current = initialGrid;
      setInitialStoneRows(m === 'dig' ? Math.max(1, countStoneRows(initialGrid)) : 0);
      setActive(spawnPiece(first));
      activeRef.current = spawnPiece(first);
      setQueue(bag);
      queueRef.current = bag;
      setHoldId(null);
      holdIdRef.current = null;
      setHoldUsed(false);
      holdUsedRef.current = false;
      setScore(0);
      scoreRef.current = 0;
      setLines(0);
      linesRef.current = 0;
      setCombo(0);
      comboRef.current = 0;
      setElapsedSec(0);
      setCallout(null);
      setPhase('PLAYING');
      pieceSpawnTimeRef.current = Date.now();
    },
    []
  );

  // Sprint stopwatch — paused cleanly
  useEffect(() => {
    if (mode !== 'sprint' || phase !== 'PLAYING' || isPaused) return;
    const id = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [isPaused, mode, phase]);

  const lockCurrentPiece = useCallback(
    (pieceToLock: ActivePiece) => {
      const merged = mergePiece(gridRef.current, pieceToLock);
      const { nextGrid, cleared } = clearFullLines(merged);
      setGrid(nextGrid);
      gridRef.current = nextGrid;
      setHoldUsed(false);
      holdUsedRef.current = false;

      let nextScore = scoreRef.current + 10;
      let nextLines = linesRef.current;
      let nextCombo = comboRef.current;

      if (cleared > 0) {
        nextCombo += 1;
        const lineBonus = [0, 100, 260, 480, 860][cleared] || cleared * 240;
        nextScore += lineBonus * levelRef.current + (nextCombo - 1) * 50;
        nextLines += cleared;
        setLines(nextLines);
        linesRef.current = nextLines;
        setCombo(nextCombo);
        comboRef.current = nextCombo;
        flashCallout(
          cleared >= 4 ? 'Quad!' : cleared === 3 ? 'Triple!' : cleared === 2 ? 'Double!' : nextCombo >= 2 ? `Combo ${nextCombo}×` : '+1 Line'
        );
        playLineClearSound(cleared, soundEnabled);
        triggerHaptic('correct');
        const rt = Math.max(350, Math.min(4000, Date.now() - pieceSpawnTimeRef.current));
        for (let i = 0; i < cleared; i++) onRecordTrial(true, rt);
      } else {
        setCombo(0);
        comboRef.current = 0;
        playDropTick(soundEnabled);
      }

      setScore(nextScore);
      scoreRef.current = nextScore;

      const remainingStones = countStoneRows(nextGrid);
      const goal = getTargetLines(difficultyLevel, levelRef.current, modeRef.current);
      const won = modeRef.current === 'dig' ? remainingStones === 0 : nextLines >= goal;

      if (won) {
        triggerHaptic('levelUp');
        setPhase('LEVEL_CLEAR');
        return;
      }

      const nextDef = drawFromQueue();
      const spawned = spawnPiece(nextDef);
      if (hasCollision(nextGrid, spawned.matrix, spawned.row, spawned.col)) {
        triggerHaptic('error');
        onRecordTrial(false, 1200);
        setPhase('GAME_OVER');
        return;
      }

      setActive(spawned);
      activeRef.current = spawned;
      pieceSpawnTimeRef.current = Date.now();
    },
    [difficultyLevel, drawFromQueue, flashCallout, onRecordTrial, soundEnabled]
  );

  const moveHorizontal = useCallback((delta: number) => {
    if (pausedRef.current || phaseRef.current !== 'PLAYING') return;
    const p = activeRef.current;
    if (!hasCollision(gridRef.current, p.matrix, p.row, p.col + delta)) {
      const moved = { ...p, col: p.col + delta };
      setActive(moved);
      activeRef.current = moved;
      triggerHaptic('tap');
    }
  }, []);

  const rotatePiece = useCallback(() => {
    if (pausedRef.current || phaseRef.current !== 'PLAYING') return;
    const p = activeRef.current;
    const rotated = rotateMatrixCW(p.matrix);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!hasCollision(gridRef.current, rotated, p.row, p.col + kick)) {
        const next = { ...p, matrix: rotated, col: p.col + kick };
        setActive(next);
        activeRef.current = next;
        triggerHaptic('tap');
        return;
      }
    }
  }, []);

  const holdCurrentPiece = useCallback(() => {
    if (pausedRef.current || phaseRef.current !== 'PLAYING' || holdUsedRef.current) return;
    const currentId = activeRef.current.id;
    const savedId = holdIdRef.current;
    setHoldId(currentId);
    holdIdRef.current = currentId;
    setHoldUsed(true);
    holdUsedRef.current = true;
    const swapDef = savedId ? PIECE_BY_ID[savedId] : drawFromQueue();
    const spawned = spawnPiece(swapDef);
    setActive(spawned);
    activeRef.current = spawned;
    triggerHaptic('selection');
  }, [drawFromQueue]);

  const softDrop = useCallback(() => {
    if (pausedRef.current || phaseRef.current !== 'PLAYING') return;
    const p = activeRef.current;
    if (!hasCollision(gridRef.current, p.matrix, p.row + 1, p.col)) {
      const dropped = { ...p, row: p.row + 1 };
      setActive(dropped);
      activeRef.current = dropped;
    } else {
      lockCurrentPiece(p);
    }
  }, [lockCurrentPiece]);

  const hardDrop = useCallback(() => {
    if (pausedRef.current || phaseRef.current !== 'PLAYING') return;
    const p = activeRef.current;
    const gRow = getGhostRow(gridRef.current, p);
    const distance = gRow - p.row;
    if (distance > 0) {
      const nextScore = scoreRef.current + distance * 2;
      setScore(nextScore);
      scoreRef.current = nextScore;
    }
    triggerHaptic('selection');
    lockCurrentPiece({ ...p, row: gRow });
  }, [lockCurrentPiece]);

  useEffect(() => {
    if (phase !== 'PLAYING' || isPaused) return;
    const id = window.setInterval(() => softDrop(), getDropSpeedMs(difficultyLevel, level));
    return () => window.clearInterval(id);
  }, [difficultyLevel, isPaused, level, phase, softDrop]);

  useEffect(() => {
    if (phase !== 'PLAYING' || isPaused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveHorizontal(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveHorizontal(1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        rotatePiece();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        softDrop();
      } else if (e.key === ' ') {
        e.preventDefault();
        hardDrop();
      } else if (e.key === 'c' || e.key === 'C' || e.key === 'Shift') {
        e.preventDefault();
        holdCurrentPiece();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hardDrop, holdCurrentPiece, isPaused, moveHorizontal, phase, rotatePiece, softDrop]);

  const ghostRow = phase === 'PLAYING' ? getGhostRow(grid, active) : active.row;
  const ghostCells = new Set<string>();
  const activeCells = new Set<string>();
  if (phase === 'PLAYING') {
    for (let r = 0; r < active.matrix.length; r++) {
      for (let c = 0; c < active.matrix[r].length; c++) {
        if (!active.matrix[r][c]) continue;
        ghostCells.add(`${ghostRow + r},${active.col + c}`);
        activeCells.add(`${active.row + r},${active.col + c}`);
      }
    }
  }

  const nextPreview = queue.slice(0, 2);
  const holdDef = holdId ? PIECE_BY_ID[holdId] : null;
  const progressPct =
    mode === 'dig'
      ? Math.round(((initialStoneRows - stonesLeft) / Math.max(1, initialStoneRows)) * 100)
      : Math.min(100, Math.round((lines / targetLines) * 100));

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const sprintParSec = targetLines * 6;

  const earnedStars =
    phase === 'LEVEL_CLEAR'
      ? mode === 'sprint'
        ? elapsedSec <= sprintParSec
          ? 3
          : elapsedSec <= sprintParSec * 1.5
          ? 2
          : 1
        : score >= targetLines * 220
        ? 3
        : score >= targetLines * 140
        ? 2
        : 1
      : 0;

  return (
    <div className="w-full max-w-lg mx-auto space-y-3 select-none">
      {/* Top Compact HUD */}
      <div className="bg-white border border-[#E8E8F0] rounded-2xl p-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
          <span className="text-[#1E1B4B]">
            <span className="text-[#10B981]">
              {mode === 'marathon' ? 'Marathon' : mode === 'dig' ? 'Dig Down' : 'Sprint'} · L{level}/{TOTAL_LEVELS}
            </span>
            <span className="text-[#CBD5E1] mx-1.5">·</span>
            <span className="tabular-nums">{score} pts</span>
          </span>
          <span className="text-[#5C5B7A] tabular-nums flex items-center gap-2">
            {mode === 'sprint' && (
              <span className="text-[#635BFF] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatTime(elapsedSec)}
              </span>
            )}
            <span>{mode === 'dig' ? `${stonesLeft} stone rows` : `${lines}/${targetLines} lines`}</span>
          </span>
        </div>
        <div className="w-full h-2 bg-[#F1F0F7] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-[#0284C7] to-[#635BFF] transition-all duration-300"
            style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
          />
        </div>
      </div>

      {/* Playfield + Hold & Next Side Strips */}
      <div className="relative bg-white border border-[#E8E8F0] rounded-3xl p-2.5 sm:p-3 shadow-sm">
        {callout && phase === 'PLAYING' && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-[#1E1B4B] text-[#FDE68A] text-xs font-extrabold shadow-lg whitespace-nowrap">
            {callout}
          </div>
        )}

        <div className="flex items-start justify-center gap-2.5">
          {/* Hold Piece Column */}
          <div className="flex flex-col items-center gap-2 shrink-0 w-[62px]">
            <button
              type="button"
              disabled={phase !== 'PLAYING' || isPaused || holdUsed}
              onClick={holdCurrentPiece}
              className="w-full bg-[#FAF9F5] hover:bg-[#EFEBFF] disabled:opacity-50 border border-[#E8E8F0] rounded-xl p-2 flex flex-col items-center gap-1 cursor-pointer"
              aria-label="Hold Piece"
            >
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#7C7B99] flex items-center gap-0.5">
                <Bookmark className="w-2.5 h-2.5" />
                Hold
              </span>
              <div className="h-7 flex items-center justify-center">
                {holdDef ? (
                  <div
                    className="grid gap-0.5"
                    style={{ gridTemplateColumns: `repeat(${holdDef.matrix[0].length}, 9px)` }}
                  >
                    {holdDef.matrix.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="w-[9px] h-[9px] rounded-[2px]"
                          style={{ backgroundColor: val ? holdDef.color : 'transparent' }}
                        />
                      ))
                    )}
                  </div>
                ) : (
                  <span className="text-[10px] text-[#94A3B8] font-bold">C</span>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPhase('TITLE')}
              className="w-full py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#FFF2F0] border border-[#E8E8F0] text-[#5C5B7A] text-[10px] font-bold cursor-pointer"
            >
              Modes
            </button>
          </div>

          {/* 10x16 Main Grid */}
          <div
            className="grid gap-[2px] bg-[#EEF0F6] p-1.5 rounded-2xl w-full max-w-[250px] sm:max-w-[270px]"
            style={{
              gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
              aspectRatio: `${COLS} / ${ROWS}`,
            }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const key = `${r},${c}`;
                const isActive = activeCells.has(key);
                const isGhost = !isActive && ghostCells.has(key) && cell === 0;
                const colorId = isActive ? active.id : cell;
                const styleMeta = PIECE_COLOR_MAP[colorId];

                return (
                  <div
                    key={key}
                    className={`rounded-[4px] transition-colors duration-75 ${
                      colorId > 0
                        ? 'shadow-xs border'
                        : isGhost
                        ? 'border border-dashed border-[#635BFF]/55 bg-[#635BFF]/10'
                        : 'bg-white/95'
                    }`}
                    style={
                      colorId > 0 && styleMeta
                        ? { backgroundColor: styleMeta.color, borderColor: styleMeta.border }
                        : undefined
                    }
                  />
                );
              })
            )}
          </div>

          {/* Next 2 Queue Column */}
          <div className="flex flex-col items-center gap-2 shrink-0 w-[62px]">
            <div className="w-full bg-[#FAF9F5] border border-[#E8E8F0] rounded-xl p-2 flex flex-col items-center gap-2">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#7C7B99]">
                Next
              </span>
              {nextPreview.map((def, idx) => (
                <div
                  key={`${def.id}-${idx}`}
                  className="h-7 flex items-center justify-center"
                  style={{ opacity: idx === 0 ? 1 : 0.65 }}
                >
                  <div
                    className="grid gap-0.5"
                    style={{ gridTemplateColumns: `repeat(${def.matrix[0].length}, 9px)` }}
                  >
                    {def.matrix.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="w-[9px] h-[9px] rounded-[2px]"
                          style={{ backgroundColor: val ? def.color : 'transparent' }}
                        />
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Title Overlay with Mode & Level Picker */}
        {phase === 'TITLE' && (
          <div className="absolute inset-0 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-3.5 sm:p-5 text-center space-y-2.5 sm:space-y-3 overflow-y-auto z-20">
            <div className="space-y-0.5">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E1B4B]">Block Drop</h3>
              <p className="text-[11px] sm:text-xs text-[#5C5B7A] max-w-xs">
                {MODES.find((m) => m.id === mode)?.desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 w-full max-w-sm bg-[#F1F0F7] p-1 rounded-2xl">
              {MODES.map((m) => {
                const MIcon = m.Icon;
                const activeMode = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setMode(m.id);
                    }}
                    className={`py-1.5 px-1.5 rounded-xl text-[11px] font-extrabold flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${
                      activeMode ? 'bg-white text-[#10B981] shadow-xs' : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
                    }`}
                  >
                    <MIcon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            <LevelChapterPicker
              selectedLevel={level}
              onSelectLevel={setLevel}
              totalLevels={TOTAL_LEVELS}
              accentClass="bg-[#10B981] text-white"
            />

            <button
              type="button"
              onClick={() => startRound(level, mode)}
              className="px-6 py-2.5 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Level {level}</span>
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
                  className={`w-6 h-6 ${s <= earnedStars ? 'text-[#F59E0B] fill-[#FBBF24]' : 'text-[#E2E8F0]'}`}
                />
              ))}
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-[#1E1B4B]">Level {level} Cleared!</h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A] tabular-nums">
                Score <strong className="text-[#1E1B4B]">{score}</strong>
                {mode === 'sprint' ? ` · Time ${formatTime(elapsedSec)}` : ` · ${lines} lines cleared`}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => setPhase('TITLE')}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                Modes
              </button>
              <button
                type="button"
                onClick={() => startRound(level, mode)}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                Replay
              </button>
              {level < TOTAL_LEVELS ? (
                <button
                  type="button"
                  onClick={() => startRound(Math.min(TOTAL_LEVELS, level + 1), mode)}
                  className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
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

        {/* Game Over Overlay */}
        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-[#1E1B4B]">Board Full</h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A] tabular-nums">
                {mode === 'dig' ? `${stonesLeft} stone rows left` : `Cleared ${lines}/${targetLines} lines`} · {score} pts
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPhase('TITLE')}
                className="px-4 py-3 rounded-2xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                Modes
              </button>
              <button
                type="button"
                onClick={() => startRound(level, mode)}
                className="px-6 py-3 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-extrabold flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Mobile & Desktop Controls */}
      <div className="grid grid-cols-5 gap-2 max-w-[360px] mx-auto">
        <button
          type="button"
          disabled={phase !== 'PLAYING' || isPaused}
          onClick={() => moveHorizontal(-1)}
          aria-label="Move Left"
          className="min-h-[48px] rounded-2xl bg-white hover:bg-[#EFEBFF] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] flex items-center justify-center shadow-xs active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={phase !== 'PLAYING' || isPaused}
          onClick={rotatePiece}
          aria-label="Rotate"
          className="min-h-[48px] rounded-2xl bg-[#EFEBFF] hover:bg-[#DDD6FE] disabled:opacity-45 border border-[#C4B5FD] text-[#4C1D95] flex items-center justify-center shadow-xs active:scale-95 cursor-pointer"
        >
          <RotateCw className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={phase !== 'PLAYING' || isPaused}
          onClick={softDrop}
          aria-label="Soft Drop"
          className="min-h-[48px] rounded-2xl bg-white hover:bg-[#EFEBFF] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] flex items-center justify-center shadow-xs active:scale-95 cursor-pointer"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={phase !== 'PLAYING' || isPaused}
          onClick={() => moveHorizontal(1)}
          aria-label="Move Right"
          className="min-h-[48px] rounded-2xl bg-white hover:bg-[#EFEBFF] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] flex items-center justify-center shadow-xs active:scale-95 cursor-pointer"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          disabled={phase !== 'PLAYING' || isPaused}
          onClick={hardDrop}
          aria-label="Hard Drop"
          className="min-h-[48px] rounded-2xl bg-[#1E1B4B] hover:bg-[#635BFF] disabled:opacity-45 text-white flex items-center justify-center shadow-xs active:scale-95 cursor-pointer"
        >
          <ChevronsDown className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clock,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Shuffle,
  Snowflake,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { AgeBracketKey } from '../types/godot';
import { triggerHaptic } from '../utils/haptics';
import { LevelChapterPicker } from './LevelChapterPicker';

const TOTAL_LEVELS = 60;

interface PrismMatchSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

type GamePhase = 'TITLE' | 'PLAYING' | 'LEVEL_CLEAR' | 'GAME_OVER';
type GameMode = 'classic' | 'frost' | 'blitz';
type SpecialKind = 'none' | 'lineH' | 'lineV' | 'nova';

interface Cell {
  id: number;
  color: number; // 0..5, -1 when empty
  special: SpecialKind;
}

interface GemMeta {
  id: number;
  label: string;
  bg: string;
  border: string;
  fill: string;
  accent: string;
}

const GEM_TYPES: GemMeta[] = [
  { id: 0, label: 'Ruby Diamond', bg: 'bg-[#FFF1F2]', border: 'border-[#FDA4AF]', fill: '#E11D48', accent: '#FFE4E6' },
  { id: 1, label: 'Sapphire Drop', bg: 'bg-[#F0F9FF]', border: 'border-[#7DD3FC]', fill: '#0284C7', accent: '#E0F2FE' },
  { id: 2, label: 'Emerald Leaf', bg: 'bg-[#ECFDF5]', border: 'border-[#6EE7B7]', fill: '#059669', accent: '#D1FAE5' },
  { id: 3, label: 'Amber Star', bg: 'bg-[#FFFBEB]', border: 'border-[#FCD34D]', fill: '#D97706', accent: '#FEF3C7' },
  { id: 4, label: 'Violet Hex', bg: 'bg-[#F5F3FF]', border: 'border-[#C4B5FD]', fill: '#7C3AED', accent: '#EDE9FE' },
  { id: 5, label: 'Coral Heart', bg: 'bg-[#FFF2F0]', border: 'border-[#FDBA74]', fill: '#F97360', accent: '#FFEDD5' },
];

let nextGemId = 1;
const makeCell = (color: number, special: SpecialKind = 'none'): Cell => ({
  id: nextGemId++,
  color,
  special,
});

const GemGlyph: React.FC<{ type: number; special: SpecialKind }> = ({ type, special }) => {
  const gem = GEM_TYPES[type] || GEM_TYPES[0];
  let shape: React.ReactNode;
  switch (type) {
    case 0:
      shape = (
        <svg viewBox="0 0 36 36" className="w-[68%] h-[68%]">
          <polygon points="18,3 33,18 18,33 3,18" fill={gem.fill} />
          <polygon points="18,7 26,18 18,22 10,18" fill={gem.accent} opacity="0.55" />
        </svg>
      );
      break;
    case 1:
      shape = (
        <svg viewBox="0 0 36 36" className="w-[68%] h-[68%]">
          <path d="M18 3 C18 3 6 16 6 22.5 A12 12 0 0 0 30 22.5 C30 16 18 3 18 3 Z" fill={gem.fill} />
          <ellipse cx="13.5" cy="21" rx="3" ry="5" fill={gem.accent} opacity="0.55" transform="rotate(-15 13.5 21)" />
        </svg>
      );
      break;
    case 2:
      shape = (
        <svg viewBox="0 0 36 36" className="w-[68%] h-[68%]">
          <path d="M18 4 C29 6 32 16 26 25 C22 30 14 32 10 26 C4 18 7 8 18 4 Z" fill={gem.fill} />
          <path d="M18 10 Q17 20 12 28" stroke={gem.accent} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
      break;
    case 3:
      shape = (
        <svg viewBox="0 0 36 36" className="w-[72%] h-[72%]">
          <polygon
            points="18,2.5 22.6,12.2 33.2,13.6 25.5,21.1 27.4,31.6 18,26.6 8.6,31.6 10.5,21.1 2.8,13.6 13.4,12.2"
            fill={gem.fill}
          />
          <circle cx="18" cy="17" r="4.5" fill={gem.accent} opacity="0.5" />
        </svg>
      );
      break;
    case 4:
      shape = (
        <svg viewBox="0 0 36 36" className="w-[70%] h-[70%]">
          <polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill={gem.fill} />
          <polygon points="18,9 25,13 25,23 18,27 11,23 11,13" fill={gem.accent} opacity="0.4" />
        </svg>
      );
      break;
    default:
      shape = (
        <svg viewBox="0 0 36 36" className="w-[68%] h-[68%]">
          <path
            d="M18 31 C18 31 4.5 22.2 4.5 12.8 C4.5 8.1 8.1 4.8 12.2 4.8 C15 4.8 17 6.5 18 8.3 C19 6.5 21 4.8 23.8 4.8 C27.9 4.8 31.5 8.1 31.5 12.8 C31.5 22.2 18 31 18 31 Z"
            fill={gem.fill}
          />
          <circle cx="12.5" cy="12" r="2.8" fill={gem.accent} opacity="0.55" />
        </svg>
      );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {shape}
      {special === 'lineH' && (
        <span className="absolute inset-x-1 top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-white shadow-sm ring-1 ring-[#1E1B4B]/20 pointer-events-none" />
      )}
      {special === 'lineV' && (
        <span className="absolute inset-y-1 left-1/2 -translate-x-1/2 w-[3px] rounded-full bg-white shadow-sm ring-1 ring-[#1E1B4B]/20 pointer-events-none" />
      )}
      {special === 'nova' && (
        <span className="absolute inset-1 rounded-lg border-2 border-white ring-2 ring-[#F59E0B] pointer-events-none flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-white shadow-xs" />
        </span>
      )}
    </div>
  );
};

interface LevelConfig {
  size: number;
  colorCount: number;
  targetScore: number;
  moves: number;
  blitzSeconds: number;
  frostPattern: string[];
}

function createFrostMask(size: number, level: number): number[][] {
  const mask = Array.from({ length: size }, () => Array(size).fill(0));
  const mid = Math.floor(size / 2);
  const pattern = (level - 1) % 8;
  const heavyIce = level >= 15;
  const citadelIce = level >= 35;

  if (pattern === 0) {
    // Center block
    const pad = size >= 7 && level >= 20 ? 2 : 1;
    for (let r = mid - pad; r <= mid; r++) {
      for (let c = mid - pad; c <= mid; c++) {
        if (r >= 0 && r < size && c >= 0 && c < size) {
          mask[r][c] = heavyIce && r === mid - (pad > 1 ? 1 : 0) && c === mid - (pad > 1 ? 1 : 0) ? 2 : 1;
        }
      }
    }
  } else if (pattern === 1) {
    // Plus cross
    for (let i = 1; i < size - 1; i++) {
      mask[i][mid] = heavyIce && Math.abs(i - mid) <= 1 ? 2 : 1;
      mask[mid][i] = heavyIce && Math.abs(i - mid) <= 1 ? 2 : 1;
    }
  } else if (pattern === 2) {
    // Inner ring
    for (let i = 1; i < size - 1; i++) {
      mask[1][i] = 1;
      mask[size - 2][i] = 1;
      mask[i][1] = 1;
      mask[i][size - 2] = 1;
    }
    if (citadelIce) mask[mid][mid] = 2;
  } else if (pattern === 3) {
    // Checkerboard core
    for (let r = 1; r < size - 1; r++) {
      for (let c = 1; c < size - 1; c++) {
        if ((r + c) % 2 === 0) {
          mask[r][c] = citadelIce && Math.abs(r - mid) <= 1 && Math.abs(c - mid) <= 1 ? 2 : 1;
        }
      }
    }
  } else if (pattern === 4) {
    // Twin diagonals
    for (let i = 1; i < size - 1; i++) {
      mask[i][i] = heavyIce && i === mid ? 2 : 1;
      mask[i][size - 1 - i] = heavyIce && i === mid ? 2 : 1;
    }
  } else if (pattern === 5) {
    // Twin pillars
    for (let r = 1; r < size - 1; r++) {
      mask[r][1] = 1;
      mask[r][size - 2] = 1;
      if (citadelIce && (r === mid || r === mid - 1)) mask[r][mid] = 2;
    }
  } else if (pattern === 6) {
    // Diamond
    const radius = size >= 8 ? 2 : 1;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const dist = Math.abs(r - mid) + Math.abs(c - mid);
        if (dist <= radius) mask[r][c] = heavyIce && dist === 0 ? 2 : 1;
        else if (dist === radius + 1 && level >= 25 && (r + c) % 2 === 0) mask[r][c] = 1;
      }
    }
  } else {
    // Citadel
    for (let r = 1; r < size - 1; r++) {
      for (let c = 1; c < size - 1; c++) {
        const isCenter = Math.abs(r - mid) <= 1 && Math.abs(c - mid) <= 1;
        if (isCenter) mask[r][c] = citadelIce ? 2 : 1;
        else if ((r + c) % 2 === 1) mask[r][c] = 1;
      }
    }
  }
  return mask;
}

function getConfig(
  difficulty: 'easy' | 'intermediate' | 'difficult',
  level: number,
  mode: GameMode
): LevelConfig {
  const safeLv = Math.max(1, Math.min(TOTAL_LEVELS, level));
  const size =
    safeLv <= 15
      ? difficulty === 'difficult'
        ? 7
        : 6
      : safeLv <= 35
      ? 7
      : 8;
  const colorCount = safeLv <= 12 && difficulty !== 'difficult' ? 5 : 6;
  const diffMult = difficulty === 'easy' ? 0.85 : difficulty === 'difficult' ? 1.15 : 1;
  const baseTarget = Math.round((360 + (safeLv - 1) * 68) * diffMult);
  const targetScore = mode === 'blitz' ? baseTarget + safeLv * 15 : baseTarget;
  const movesBase = mode === 'frost' ? (safeLv >= 25 ? 25 : 22) : 20;
  const moves = Math.max(16, Math.min(28, movesBase + Math.floor((safeLv - 1) / 15) - (difficulty === 'difficult' ? 1 : 0)));
  return {
    size,
    colorCount,
    targetScore,
    moves,
    blitzSeconds: difficulty === 'easy' ? 75 : difficulty === 'difficult' ? 55 : 60,
    frostPattern: [],
  };
}

interface MatchRun {
  cells: Array<[number, number]>;
  orientation: 'h' | 'v';
  color: number;
}

function findMatchRuns(board: Cell[][], size: number): MatchRun[] {
  const runs: MatchRun[] = [];
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c <= size; c++) {
      if (c < size && board[r][c].color >= 0 && board[r][c].color === board[r][c - 1].color) {
        run++;
      } else {
        if (run >= 3 && board[r][c - 1].color >= 0) {
          const cells: Array<[number, number]> = [];
          for (let k = c - run; k < c; k++) cells.push([r, k]);
          runs.push({ cells, orientation: 'h', color: board[r][c - 1].color });
        }
        run = 1;
      }
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r <= size; r++) {
      if (r < size && board[r][c].color >= 0 && board[r][c].color === board[r - 1][c].color) {
        run++;
      } else {
        if (run >= 3 && board[r - 1][c].color >= 0) {
          const cells: Array<[number, number]> = [];
          for (let k = r - run; k < r; k++) cells.push([k, c]);
          runs.push({ cells, orientation: 'v', color: board[r - 1][c].color });
        }
        run = 1;
      }
    }
  }
  return runs;
}

function findAnyValidSwap(
  board: Cell[][],
  size: number
): [[number, number], [number, number]] | null {
  const testSwap = (r1: number, c1: number, r2: number, c2: number): boolean => {
    if (board[r1][c1].color === board[r2][c2].color) return false;
    const copy = board.map((row) => row.slice());
    const tmp = copy[r1][c1];
    copy[r1][c1] = copy[r2][c2];
    copy[r2][c2] = tmp;
    return findMatchRuns(copy, size).length > 0;
  };
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (c + 1 < size && testSwap(r, c, r, c + 1)) {
        return [[r, c], [r, c + 1]];
      }
      if (r + 1 < size && testSwap(r, c, r + 1, c)) {
        return [[r, c], [r + 1, c]];
      }
    }
  }
  return null;
}

function createInitialBoard(size: number, colorCount: number): Cell[][] {
  for (let attempt = 0; attempt < 25; attempt++) {
    const grid: Cell[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => makeCell(0))
    );
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const forbidden = new Set<number>();
        if (c >= 2 && grid[r][c - 1].color === grid[r][c - 2].color) forbidden.add(grid[r][c - 1].color);
        if (r >= 2 && grid[r - 1][c].color === grid[r - 2][c].color) forbidden.add(grid[r - 1][c].color);
        const choices: number[] = [];
        for (let k = 0; k < colorCount; k++) if (!forbidden.has(k)) choices.push(k);
        grid[r][c] = makeCell(choices[Math.floor(Math.random() * choices.length)]);
      }
    }
    if (findAnyValidSwap(grid, size)) return grid;
  }
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => makeCell((r * 2 + c) % colorCount))
  );
}

function expandPowerUps(
  board: Cell[][],
  initialClear: Set<string>,
  size: number
): { expanded: Set<string>; triggeredCount: number } {
  const expanded = new Set(initialClear);
  const queue = Array.from(initialClear);
  const processedSpecials = new Set<string>();
  let triggeredCount = 0;

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (processedSpecials.has(key)) continue;
    const [r, c] = key.split(',').map(Number);
    const cell = board[r]?.[c];
    if (!cell || cell.special === 'none') continue;
    processedSpecials.add(key);
    triggeredCount++;

    if (cell.special === 'lineH') {
      for (let cc = 0; cc < size; cc++) {
        const k = `${r},${cc}`;
        if (!expanded.has(k)) {
          expanded.add(k);
          queue.push(k);
        }
      }
    } else if (cell.special === 'lineV') {
      for (let rr = 0; rr < size; rr++) {
        const k = `${rr},${c}`;
        if (!expanded.has(k)) {
          expanded.add(k);
          queue.push(k);
        }
      }
    } else if (cell.special === 'nova') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr >= 0 && rr < size && cc >= 0 && cc < size) {
            const k = `${rr},${cc}`;
            if (!expanded.has(k)) {
              expanded.add(k);
              queue.push(k);
            }
          }
        }
      }
    }
  }
  return { expanded, triggeredCount };
}

function applyGravityAndSpawns(
  board: Cell[][],
  cleared: Set<string>,
  spawns: Map<string, { color: number; special: SpecialKind }>,
  size: number,
  colorCount: number
): Cell[][] {
  const next = board.map((row) => row.map((c) => ({ ...c })));
  cleared.forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    const sp = spawns.get(key);
    if (sp) {
      next[r][c] = makeCell(sp.color, sp.special);
    } else {
      next[r][c] = { ...next[r][c], color: -1, special: 'none' };
    }
  });
  for (let c = 0; c < size; c++) {
    let write = size - 1;
    for (let r = size - 1; r >= 0; r--) {
      if (next[r][c].color >= 0) {
        next[write][c] = next[r][c];
        if (write !== r) next[r][c] = makeCell(-1);
        write--;
      }
    }
    while (write >= 0) {
      next[write][c] = makeCell(Math.floor(Math.random() * colorCount));
      write--;
    }
  }
  return next;
}

const playMatchChime = (combo: number, hasBlast: boolean, soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = Math.min(980, 440 + (combo - 1) * 90);
    osc.type = hasBlast ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * (hasBlast ? 1.5 : 1.25), ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(hasBlast ? 0.08 : 0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  } catch {}
};

const playInvalidTone = (soundEnabled: boolean) => {
  try {
    if (!soundEnabled) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  } catch {}
};

const MODES: Array<{ id: GameMode; label: string; desc: string; Icon: React.ElementType }> = [
  { id: 'classic', label: 'Classic', desc: 'Hit the score target within limited moves.', Icon: Sparkles },
  { id: 'frost', label: 'Frost Break', desc: 'Crack every frosted tile by matching over ice.', Icon: Snowflake },
  { id: 'blitz', label: 'Blitz 60s', desc: 'Fast combo rush against the clock.', Icon: Flame },
];

export const PrismMatchSimulator: React.FC<PrismMatchSimulatorProps> = ({
  difficultyLevel,
  onRecordTrial,
  soundEnabled,
  isPaused = false,
}) => {
  const [mode, setMode] = useState<GameMode>('classic');
  const [level, setLevel] = useState(1);
  const cfg = getConfig(difficultyLevel, level, mode);

  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [board, setBoard] = useState<Cell[][]>(() => createInitialBoard(cfg.size, cfg.colorCount));
  const [frost, setFrost] = useState<number[][]>(() =>
    Array.from({ length: cfg.size }, () => Array(cfg.size).fill(0))
  );
  const [initialFrostTotal, setInitialFrostTotal] = useState(0);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [matchedCells, setMatchedCells] = useState<Set<string>>(new Set());
  const [invalidPair, setInvalidPair] = useState<Set<string>>(new Set());
  const [hintPair, setHintPair] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(cfg.moves);
  const [timeLeft, setTimeLeft] = useState(cfg.blitzSeconds);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const [callout, setCallout] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(false);

  const dragStartRef = useRef<{ r: number; c: number; x: number; y: number } | null>(null);
  const moveTimeRef = useRef<number>(Date.now());
  const timerIdsRef = useRef<number[]>([]);
  const pausedRef = useRef(isPaused);
  const phaseRef = useRef(phase);
  const modeRef = useRef(mode);
  const frostRef = useRef(frost);
  const scoreRef = useRef(score);

  useEffect(() => { pausedRef.current = isPaused; }, [isPaused]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { frostRef.current = frost; }, [frost]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  const clearPendingTimers = useCallback(() => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
  }, []);

  useEffect(() => () => clearPendingTimers(), [clearPendingTimers]);

  const flashCallout = useCallback((text: string) => {
    setCallout(text);
    const id = window.setTimeout(() => setCallout((prev) => (prev === text ? null : prev)), 900);
    timerIdsRef.current.push(id);
  }, []);

  // Blitz timer — cleanly frozen when paused
  useEffect(() => {
    if (mode !== 'blitz' || phase !== 'PLAYING' || isPaused) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          const won = scoreRef.current >= cfg.targetScore;
          triggerHaptic(won ? 'levelUp' : 'error');
          setPhase(won ? 'LEVEL_CLEAR' : 'GAME_OVER');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [cfg.targetScore, isPaused, mode, phase]);

  const startRound = useCallback(
    (nextLevel: number, chosenMode?: GameMode) => {
      clearPendingTimers();
      const activeMode = chosenMode ?? modeRef.current;
      const nextCfg = getConfig(difficultyLevel, nextLevel, activeMode);
      setMode(activeMode);
      setLevel(nextLevel);
      setBoard(createInitialBoard(nextCfg.size, nextCfg.colorCount));
      const nextFrost =
        activeMode === 'frost'
          ? createFrostMask(nextCfg.size, nextLevel)
          : Array.from({ length: nextCfg.size }, () => Array(nextCfg.size).fill(0));
      setFrost(nextFrost);
      frostRef.current = nextFrost;
      setInitialFrostTotal(nextFrost.reduce((sum, row) => sum + row.reduce((s, v) => s + v, 0), 0));
      setScore(0);
      scoreRef.current = 0;
      setMovesLeft(nextCfg.moves);
      setTimeLeft(nextCfg.blitzSeconds);
      setCombo(0);
      setBestCombo(0);
      setTotalMatches(0);
      setSelected(null);
      setMatchedCells(new Set());
      setInvalidPair(new Set());
      setHintPair(new Set());
      setCallout(null);
      setIsResolving(false);
      setPhase('PLAYING');
      moveTimeRef.current = Date.now();
    },
    [clearPendingTimers, difficultyLevel]
  );

  const countRemainingFrost = (mask: number[][]) =>
    mask.reduce((sum, row) => sum + row.reduce((s, v) => s + v, 0), 0);

  const scheduleCascade = useCallback(
    (
      currentBoard: Cell[][],
      currentFrost: number[][],
      currentCombo: number,
      accScore: number,
      remainingMoves: number,
      totalMatchesSoFar: number,
      latencyMs: number,
      swapTarget?: [number, number]
    ) => {
      const runs = findMatchRuns(currentBoard, cfg.size);
      if (runs.length === 0) {
        setIsResolving(false);
        setCombo(0);
        setMatchedCells(new Set());

        const frostLeft = countRemainingFrost(currentFrost);
        if (modeRef.current === 'frost' && frostLeft === 0) {
          triggerHaptic('levelUp');
          setPhase('LEVEL_CLEAR');
          return;
        }
        if (modeRef.current === 'classic' && accScore >= cfg.targetScore) {
          triggerHaptic('levelUp');
          setPhase('LEVEL_CLEAR');
          return;
        }
        if (modeRef.current !== 'blitz' && remainingMoves <= 0) {
          triggerHaptic('error');
          setPhase('GAME_OVER');
          return;
        }

        if (!findAnyValidSwap(currentBoard, cfg.size)) {
          setBoard(createInitialBoard(cfg.size, cfg.colorCount));
          flashCallout('Board Shuffled!');
        }
        moveTimeRef.current = Date.now();
        return;
      }

      // Compute intersections & power-up spawns (4-match = line blast, 5+/L/T = nova 3x3)
      const cellCounts = new Map<string, number>();
      const initialClear = new Set<string>();
      const spawns = new Map<string, { color: number; special: SpecialKind }>();

      runs.forEach((run) => {
        run.cells.forEach(([r, c]) => {
          const k = `${r},${c}`;
          initialClear.add(k);
          cellCounts.set(k, (cellCounts.get(k) || 0) + 1);
        });
      });

      // Spawn Nova on intersections (L/T) or 5+ runs
      cellCounts.forEach((count, key) => {
        if (count >= 2) {
          const [r, c] = key.split(',').map(Number);
          spawns.set(key, { color: currentBoard[r][c].color, special: 'nova' });
        }
      });

      runs.forEach((run) => {
        if (run.cells.length >= 5) {
          const anchor = run.cells[Math.floor(run.cells.length / 2)];
          const k = `${anchor[0]},${anchor[1]}`;
          spawns.set(k, { color: run.color, special: 'nova' });
        } else if (run.cells.length === 4) {
          const targetKey =
            swapTarget && run.cells.some(([r, c]) => r === swapTarget[0] && c === swapTarget[1])
              ? `${swapTarget[0]},${swapTarget[1]}`
              : `${run.cells[1][0]},${run.cells[1][1]}`;
          if (!spawns.has(targetKey)) {
            spawns.set(targetKey, {
              color: run.color,
              special: run.orientation === 'h' ? 'lineV' : 'lineH',
            });
          }
        }
      });

      const { expanded, triggeredCount } = expandPowerUps(currentBoard, initialClear, cfg.size);
      const nextCombo = currentCombo + 1;
      const blastBonus = triggeredCount * 60;
      const gained = expanded.size * 20 * nextCombo + blastBonus;
      const nextScore = accScore + gained;
      const nextMatchesTotal = totalMatchesSoFar + 1;

      // Damage frost tiles where matches occur
      const nextFrost = currentFrost.map((row) => row.slice());
      if (modeRef.current === 'frost') {
        expanded.forEach((key) => {
          const [r, c] = key.split(',').map(Number);
          if (nextFrost[r][c] > 0) nextFrost[r][c] -= 1;
        });
      }

      if (triggeredCount > 0) flashCallout('Power Blast!');
      else if (spawns.size > 0) flashCallout('Power Prism!');
      else if (nextCombo >= 2) flashCallout(`Combo ${nextCombo}×`);

      setMatchedCells(expanded);
      setCombo(nextCombo);
      setBestCombo((prev) => Math.max(prev, nextCombo));
      setScore(nextScore);
      scoreRef.current = nextScore;
      setFrost(nextFrost);
      frostRef.current = nextFrost;
      setTotalMatches(nextMatchesTotal);
      playMatchChime(nextCombo, triggeredCount > 0, soundEnabled);
      triggerHaptic('correct');
      onRecordTrial(true, Math.max(250, Math.min(4000, latencyMs)));

      const stepAfterPop = () => {
        if (phaseRef.current !== 'PLAYING') return;
        if (pausedRef.current) {
          const pid = window.setTimeout(stepAfterPop, 180);
          timerIdsRef.current.push(pid);
          return;
        }
        const refilled = applyGravityAndSpawns(
          currentBoard,
          expanded,
          spawns,
          cfg.size,
          cfg.colorCount
        );
        setBoard(refilled);
        setMatchedCells(new Set());
        const nextTid = window.setTimeout(() => {
          scheduleCascade(
            refilled,
            nextFrost,
            nextCombo,
            nextScore,
            remainingMoves,
            nextMatchesTotal,
            650
          );
        }, 165);
        timerIdsRef.current.push(nextTid);
      };

      const tId = window.setTimeout(stepAfterPop, 200);
      timerIdsRef.current.push(tId);
    },
    [cfg.colorCount, cfg.size, cfg.targetScore, flashCallout, onRecordTrial, soundEnabled]
  );

  const attemptSwap = useCallback(
    (r1: number, c1: number, r2: number, c2: number) => {
      if (isPaused || phase !== 'PLAYING' || isResolving) return;
      if (r2 < 0 || r2 >= cfg.size || c2 < 0 || c2 >= cfg.size) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      setHintPair(new Set());
      setSelected(null);

      const swapped = board.map((row) => row.slice());
      const tmp = swapped[r1][c1];
      swapped[r1][c1] = swapped[r2][c2];
      swapped[r2][c2] = tmp;

      const runs = findMatchRuns(swapped, cfg.size);
      if (runs.length === 0) {
        playInvalidTone(soundEnabled);
        triggerHaptic('error');
        setInvalidPair(new Set([`${r1},${c1}`, `${r2},${c2}`]));
        const tId = window.setTimeout(() => setInvalidPair(new Set()), 280);
        timerIdsRef.current.push(tId);
        return;
      }

      const latencyMs = Date.now() - moveTimeRef.current;
      const nextMoves = mode === 'blitz' ? movesLeft : Math.max(0, movesLeft - 1);
      setBoard(swapped);
      setMovesLeft(nextMoves);
      setIsResolving(true);
      scheduleCascade(
        swapped,
        frostRef.current,
        0,
        score,
        nextMoves,
        totalMatches,
        latencyMs,
        [r2, c2]
      );
    },
    [board, cfg.size, isPaused, isResolving, mode, movesLeft, phase, scheduleCascade, score, soundEnabled, totalMatches]
  );

  const handleTileClick = (r: number, c: number) => {
    if (isPaused || phase !== 'PLAYING' || isResolving) return;
    triggerHaptic('tap');
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      attemptSwap(sr, sc, r, c);
    } else {
      setSelected([r, c]);
    }
  };

  const handleHint = () => {
    if (isPaused || phase !== 'PLAYING' || isResolving) return;
    const pair = findAnyValidSwap(board, cfg.size);
    if (pair) {
      setHintPair(new Set([`${pair[0][0]},${pair[0][1]}`, `${pair[1][0]},${pair[1][1]}`]));
      triggerHaptic('selection');
    } else {
      setBoard(createInitialBoard(cfg.size, cfg.colorCount));
    }
  };

  const handleShuffle = () => {
    if (isPaused || phase !== 'PLAYING' || isResolving) return;
    setSelected(null);
    setHintPair(new Set());
    setBoard(createInitialBoard(cfg.size, cfg.colorCount));
    triggerHaptic('selection');
  };

  const frostRemaining = countRemainingFrost(frost);
  const progressPct =
    mode === 'frost'
      ? Math.round(((initialFrostTotal - frostRemaining) / Math.max(1, initialFrostTotal)) * 100)
      : Math.min(100, Math.round((score / cfg.targetScore) * 100));

  const earnedStars =
    phase === 'LEVEL_CLEAR'
      ? mode === 'blitz'
        ? score >= cfg.targetScore * 1.6
          ? 3
          : score >= cfg.targetScore * 1.25
          ? 2
          : 1
        : movesLeft >= 6
        ? 3
        : movesLeft >= 3
        ? 2
        : 1
      : 0;

  return (
    <div className="w-full max-w-lg mx-auto space-y-3 select-none">
      {/* Compact Header HUD */}
      <div className="bg-white border border-[#E8E8F0] rounded-2xl p-3 sm:p-3.5 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-extrabold text-[#1E1B4B]">
            <span className="text-[#635BFF]">
              {mode === 'classic' ? 'Classic' : mode === 'frost' ? 'Frost Break' : 'Blitz 60s'} · L{level}/{TOTAL_LEVELS}
            </span>
            <span className="text-[#CBD5E1]">·</span>
            <span className="tabular-nums">
              {mode === 'frost' ? `${frostRemaining} ice left` : `${score} / ${cfg.targetScore}`}
            </span>
          </div>
          <div className="flex items-center gap-3 font-extrabold tabular-nums">
            {mode === 'blitz' ? (
              <span className={`flex items-center gap-1 ${timeLeft <= 10 ? 'text-[#E11D48]' : 'text-[#1E1B4B]'}`}>
                <Clock className="w-3.5 h-3.5" />
                {timeLeft}s
              </span>
            ) : (
              <span className={movesLeft <= 4 ? 'text-[#E11D48]' : 'text-[#1E1B4B]'}>
                {movesLeft} moves
              </span>
            )}
            {combo > 1 && (
              <span className="text-[#D97706] flex items-center gap-0.5">
                <Zap className="w-3.5 h-3.5" />
                {combo}×
              </span>
            )}
          </div>
        </div>
        <div className="w-full h-2 bg-[#F1F0F7] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              mode === 'frost'
                ? 'bg-gradient-to-r from-[#38BDF8] via-[#0284C7] to-[#635BFF]'
                : 'bg-gradient-to-r from-[#635BFF] via-[#F97360] to-[#F59E0B]'
            }`}
            style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
          />
        </div>
      </div>

      {/* Board Surface */}
      <div className="relative bg-white border border-[#E8E8F0] rounded-3xl p-2.5 sm:p-3 shadow-sm">
        {callout && phase === 'PLAYING' && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-[#1E1B4B] text-[#FDE68A] text-xs font-extrabold shadow-lg whitespace-nowrap">
            {callout}
          </div>
        )}

        <div
          className="grid gap-1 sm:gap-1.5 mx-auto aspect-square w-full max-w-[420px] touch-none"
          style={{ gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))` }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const key = `${r},${c}`;
              const gem = GEM_TYPES[cell.color] || GEM_TYPES[0];
              const isSelected = selected?.[0] === r && selected?.[1] === c;
              const isMatched = matchedCells.has(key);
              const isInvalid = invalidPair.has(key);
              const isHint = hintPair.has(key);
              const frostLayers = frost[r]?.[c] || 0;

              return (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => handleTileClick(r, c)}
                  onPointerDown={(e) => {
                    dragStartRef.current = { r, c, x: e.clientX, y: e.clientY };
                  }}
                  onPointerUp={(e) => {
                    const start = dragStartRef.current;
                    dragStartRef.current = null;
                    if (!start || start.r !== r || start.c !== c) return;
                    const dx = e.clientX - start.x;
                    const dy = e.clientY - start.y;
                    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 18) {
                      if (Math.abs(dx) > Math.abs(dy)) {
                        attemptSwap(r, c, r, c + (dx > 0 ? 1 : -1));
                      } else {
                        attemptSwap(r, c, r + (dy > 0 ? 1 : -1), c);
                      }
                    }
                  }}
                  aria-label={`${gem.label}${cell.special !== 'none' ? ' power prism' : ''}${frostLayers ? ` frosted ${frostLayers}` : ''}`}
                  className={`relative aspect-square rounded-xl border-2 flex items-center justify-center transition-all duration-150 cursor-pointer ${
                    frostLayers === 2
                      ? 'bg-[#BAE6FD] border-[#0284C7] ring-1 ring-inset ring-white'
                      : frostLayers === 1
                      ? 'bg-[#E0F2FE] border-[#7DD3FC]'
                      : gem.bg
                  } ${
                    isSelected
                      ? 'border-[#635BFF] ring-2 ring-[#635BFF]/40 scale-105 z-10 shadow-md'
                      : isHint
                      ? 'border-[#F59E0B] ring-2 ring-[#FDE68A] scale-105 z-10 animate-pulse'
                      : isInvalid
                      ? 'border-[#E11D48] bg-[#FFE4E6] scale-95'
                      : frostLayers > 0
                      ? 'hover:brightness-95 active:scale-95'
                      : `${gem.border} hover:brightness-95 active:scale-95`
                  } ${isMatched ? 'scale-50 opacity-0' : 'opacity-100'}`}
                >
                  <GemGlyph type={cell.color} special={cell.special} />
                  {frostLayers > 0 && (
                    <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-white border border-[#0284C7] pointer-events-none" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Title Overlay with Mode & Level Picker */}
        {phase === 'TITLE' && (
          <div className="absolute inset-0 rounded-3xl bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-3.5 sm:p-5 text-center space-y-2.5 sm:space-y-3 overflow-y-auto z-20">
            <div className="space-y-0.5">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E1B4B]">Prism Match</h3>
              <p className="text-[11px] sm:text-xs text-[#5C5B7A] max-w-xs">
                {MODES.find((m) => m.id === mode)?.desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 w-full max-w-sm bg-[#F1F0F7] p-1 rounded-2xl">
              {MODES.map((m) => {
                const MIcon = m.Icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setMode(m.id);
                    }}
                    className={`py-1.5 px-1.5 rounded-xl text-[11px] font-extrabold flex flex-col items-center gap-0.5 transition-colors cursor-pointer ${
                      active ? 'bg-white text-[#635BFF] shadow-xs' : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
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
            />

            <button
              type="button"
              onClick={() => startRound(level, mode)}
              className="px-6 py-2.5 rounded-2xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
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
                Score <strong className="text-[#1E1B4B]">{score}</strong> · Best combo{' '}
                <strong className="text-[#D97706]">{bestCombo}×</strong>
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
                  className="px-5 py-2.5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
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
              <h3 className="text-xl font-extrabold text-[#1E1B4B]">
                {mode === 'blitz' ? "Time's Up" : 'Out of Moves'}
              </h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A] tabular-nums">
                {mode === 'frost'
                  ? `${frostRemaining} frosted tile${frostRemaining === 1 ? '' : 's'} left · ${score} pts`
                  : `Reached ${score} / ${cfg.targetScore} points`}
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
                className="px-6 py-3 rounded-2xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-sm font-extrabold flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Utility Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold text-[#7C7B99] tabular-nums">
          {totalMatches} matches · {cfg.size}×{cfg.size}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={phase !== 'PLAYING' || isPaused}
            onClick={handleHint}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FEF3C7] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Hint</span>
          </button>
          <button
            type="button"
            disabled={phase !== 'PLAYING' || isPaused}
            onClick={handleShuffle}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFEBFF] disabled:opacity-45 border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#635BFF]" />
            <span>Shuffle</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('TITLE')}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF2F0] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#F97360]" />
            <span>Modes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

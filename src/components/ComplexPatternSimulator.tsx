import React, { useState, useEffect } from 'react';
import { Layers, Award, HelpCircle, CheckCircle2, XCircle, RotateCcw, Play, ArrowRight } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface ComplexPatternSimulatorProps {
  difficultyLevel?: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI?: number;
  currentTier?: number;
  soundEnabled?: boolean;
  isPaused?: boolean;
}

interface PatternMatrixCell {
  shape: 'square' | 'triangle' | 'circle' | 'diamond';
  rotDeg: number;
  innerBars: number;
  color: string;
  isEmpty?: boolean;
}

export const ComplexPatternSimulator: React.FC<ComplexPatternSimulatorProps> = ({
  difficultyLevel = 'intermediate',
  onRecordTrial,
  currentBPI = 680,
  currentTier = 5,
  soundEnabled = true,
  isPaused = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [trialIndex, setTrialIndex] = useState(0);
  const [matrixCells, setMatrixCells] = useState<PatternMatrixCell[]>([]);
  const [options, setOptions] = useState<PatternMatrixCell[]>([]);
  const [correctOptionIdx, setCorrectOptionIdx] = useState<number>(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [trialStartTime, setTrialStartTime] = useState<number>(0);
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const pausedAtRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = Date.now();
      }
    } else if (pausedAtRef.current !== null) {
      const pausedMs = Date.now() - pausedAtRef.current;
      setTrialStartTime((prev) => prev + pausedMs);
      pausedAtRef.current = null;
    }
  }, [isPaused, isPlaying]);

  // Procedural 3x3 multi-layered matrix generator
  const generatePatternTrial = () => {
    setFeedback(null);
    const shapes: PatternMatrixCell['shape'][] = ['square', 'triangle', 'circle', 'diamond'];
    const colors = ['#38bdf8', '#a855f7', '#10b981', '#f59e0b'];

    const baseShape = shapes[Math.floor(Math.random() * shapes.length)];
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    const rotStep = 45;

    // 3x3 matrix: row 0, 1, 2 x col 0, 1, 2
    const cells: PatternMatrixCell[] = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (row === 2 && col === 2) {
          cells.push({ shape: 'square', rotDeg: 0, innerBars: 0, color: '#334155', isEmpty: true });
        } else {
          // Rule: rotation increases across columns, innerBars increase down rows
          cells.push({
            shape: baseShape,
            rotDeg: (col * rotStep + row * 90) % 360,
            innerBars: row + 1,
            color: baseColor
          });
        }
      }
    }

    const correctCell: PatternMatrixCell = {
      shape: baseShape,
      rotDeg: (2 * rotStep + 2 * 90) % 360,
      innerBars: 3,
      color: baseColor
    };

    // Generate 3 distractors
    const opts: PatternMatrixCell[] = [correctCell];
    // Distractor 1: wrong rotation
    opts.push({ ...correctCell, rotDeg: (correctCell.rotDeg + 90) % 360 });
    // Distractor 2: wrong inner bar count
    opts.push({ ...correctCell, innerBars: 1 });
    // Distractor 3: different shape or color
    const otherShapes = shapes.filter((s) => s !== baseShape);
    opts.push({ ...correctCell, shape: otherShapes[0] || 'triangle' });

    // Shuffle options
    const shuffled = opts.map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);

    const targetIndex = shuffled.findIndex((o) =>
      o.shape === correctCell.shape && o.rotDeg === correctCell.rotDeg && o.innerBars === correctCell.innerBars
    );

    setMatrixCells(cells);
    setOptions(shuffled);
    setCorrectOptionIdx(targetIndex);
    setTrialStartTime(Date.now());
  };

  const handleSelectOption = (idx: number) => {
    if (isPaused) return;
    const latency = Date.now() - trialStartTime;
    const isCorrect = idx === correctOptionIdx;

    if (isCorrect) {
      triggerHaptic('correct');
      setFeedback('correct');
      setScore((prev) => prev + 150 + Math.round(Math.max(0, (10000 - latency) / 50)));
      setStreak((prev) => prev + 1);
    } else {
      triggerHaptic('tap');
      setFeedback('wrong');
      setStreak(0);
    }

    setTrialIndex((prev) => prev + 1);
    onRecordTrial(isCorrect, latency);

    setTimeout(() => {
      generatePatternTrial();
    }, 800);
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setScore(0);
    setStreak(0);
    setTrialIndex(0);
    generatePatternTrial();
  };

  const renderCellGraphic = (cell: PatternMatrixCell) => {
    if (cell.isEmpty) {
      return (
        <div className="w-12 h-12 rounded-xl border-2 border-dashed border-cyan-400/80 bg-cyan-950/20 flex items-center justify-center text-cyan-300 font-mono font-bold text-lg animate-pulse">
          ?
        </div>
      );
    }

    return (
      <div
        className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center p-1 relative transition-transform duration-300"
        style={{ transform: `rotate(${cell.rotDeg}deg)` }}
      >
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          {cell.shape === 'circle' && <circle cx="20" cy="20" r="14" fill="none" stroke={cell.color} strokeWidth="3" />}
          {cell.shape === 'square' && <rect x="8" y="8" width="24" height="24" rx="2" fill="none" stroke={cell.color} strokeWidth="3" />}
          {cell.shape === 'triangle' && <polygon points="20,6 34,34 6,34" fill="none" stroke={cell.color} strokeWidth="3" />}
          {cell.shape === 'diamond' && <polygon points="20,6 34,20 20,34 6,20" fill="none" stroke={cell.color} strokeWidth="3" />}
          
          {/* Inner bar ticks representing secondary logic variable */}
          {Array.from({ length: cell.innerBars }).map((_, barIdx) => (
            <line
              key={barIdx}
              x1={15 + barIdx * 5}
              y1={14}
              x2={15 + barIdx * 5}
              y2={26}
              stroke={cell.color}
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Header and stats */}
      <div className="flex items-center justify-between p-3.5 bg-slate-900 border border-slate-800 rounded-2xl">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
            <Layers className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Complex Pattern Recognition</h4>
            <span className="text-[10px] font-mono text-purple-400">Multi-Factor Recursive Deduction (Gf)</span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">SCORE</span>
            <strong className="text-purple-400 font-black">{score}</strong>
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-500 block">STREAK</span>
            <strong className="text-amber-400 font-black">{streak} 🔥</strong>
          </div>
          <button
            onClick={() => setIsHowToOpen(!isHowToOpen)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isHowToOpen && (
        <div className="p-3 bg-purple-950/30 border border-purple-500/30 rounded-2xl text-xs text-slate-300 leading-relaxed space-y-1">
          <strong className="text-purple-300 block font-mono">PARADIGM: Non-Verbal Inductive Reasoning (Gf)</strong>
          <p>
            Study the 3x3 matrix. Notice how <strong>rotation changes horizontally across columns</strong> and 
            <strong>internal count marks increment vertically across rows</strong>. Choose the piece that completes the 9th sector.
          </p>
        </div>
      )}

      {!isPlaying ? (
        <div className="p-8 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-purple-500/10 border-2 border-purple-500/30 flex items-center justify-center text-purple-400">
            <Layers className="w-8 h-8 animate-bounce" />
          </div>
          <h3 className="text-lg font-black text-white">Multi-Variable Matrix Logic</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Modeled on advanced Raven's APM paradigms interleaving rotational geometry and feature arithmetic.
          </p>
          <button
            onClick={handleStartGame}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase font-mono tracking-wider rounded-xl transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2 mx-auto"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Matrix Puzzle</span>
          </button>
        </div>
      ) : (
        <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-6">
          {/* 3x3 Pattern Matrix Grid */}
          <div className="inline-block p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
            <div className="grid grid-cols-3 gap-3">
              {matrixCells.map((cell, idx) => (
                <div key={idx} className="flex items-center justify-center">
                  {renderCellGraphic(cell)}
                </div>
              ))}
            </div>
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div className={`p-2.5 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 ${
              feedback === 'correct' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}>
              {feedback === 'correct' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              <span>{feedback === 'correct' ? 'Matrix Deduction Correct! +150 pts' : 'Rule Misalignment! Review rotation & bar count.'}</span>
            </div>
          )}

          {/* 4 Candidate Option Tiles */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">
              Select Missing 9th Piece:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {options.map((opt, optIdx) => (
                <button
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/50 rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 group shadow"
                >
                  <div className="group-hover:scale-110 transition-transform">
                    {renderCellGraphic(opt)}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 group-hover:text-purple-300">
                    Option {optIdx + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-900">
            <span>Completed Puzzles: {trialIndex}</span>
            <button
              onClick={generatePatternTrial}
              className="text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Regenerate Puzzle</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

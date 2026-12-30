import React, { useState, useEffect } from 'react';
import { Award, Zap, HelpCircle, ArrowRight, Layers } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { isPhysiologicallyImpossible } from '../cognitive_engine/irtEngine';

interface MatrixReasoningProps {
  difficultyBeta: number; // -3.0 to 3.0
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  fontSizeMultiplier?: number;
  onSessionFinish: (accuracy: number, avgRtMs: number) => void;
}

// Grid element representations
type CellShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'empty';
type CellColor = 'red' | 'blue' | 'yellow' | 'green' | 'purple';

interface MatrixCell {
  shape: CellShape;
  color: CellColor;
  count: number; // Number of inner elements
}

export const MatrixReasoning: React.FC<MatrixReasoningProps> = ({
  difficultyBeta,
  theme = 'neumorphic',
  fontSizeMultiplier = 1.0,
  onSessionFinish
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number>(0);
  
  // Current pattern state
  const [matrixCells, setMatrixCells] = useState<MatrixCell[]>([]); // 9 cells for 3x3
  const [options, setOptions] = useState<MatrixCell[]>([]);
  const [correctOptionIndex, setCorrectOptionIndex] = useState<number>(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Help/Instructions
  const [isHowToOpen, setIsHowToOpen] = useState<boolean>(false);

  // Procedural generator based on difficulty
  const generateProceduralMatrix = (index: number) => {
    // Basic palette
    const shapes: CellShape[] = ['circle', 'square', 'triangle', 'diamond'];
    const colors: CellColor[] = ['red', 'blue', 'yellow', 'green', 'purple'];

    // Select row/col logic rules procedurally depending on difficultyBeta
    // Rule types: 
    // 0: Shape color transition across rows (Row 1: Red -> Blue -> Purple, Row 2: Yellow -> Green -> Teal etc)
    // 1: Shape progression (Circle -> Square -> Triangle)
    // 2: Count accumulation (1 element -> 2 elements -> 3 elements)
    const ruleType = Math.abs(Math.floor(difficultyBeta + index)) % 3;

    const baseShape = shapes[Math.floor(Math.random() * shapes.length)];
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    const baseCount = Math.max(1, (index % 3) + 1);

    const generatedCells: MatrixCell[] = [];

    // Construct a logical 3x3 pattern based on the rule type
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        let shape: CellShape = baseShape;
        let color: CellColor = baseColor;
        let count: number = baseCount;

        if (ruleType === 0) {
          // Rule 0: Shape rotates by index across columns
          const shapeIdx = (shapes.indexOf(baseShape) + col) % shapes.length;
          shape = shapes[shapeIdx];
          // Color shifts by row
          const colorIdx = (colors.indexOf(baseColor) + row) % colors.length;
          color = colors[colorIdx];
        } else if (ruleType === 1) {
          // Rule 1: Count increment across columns
          count = Math.min(4, baseCount + col);
          // Color rotates diagonally
          const colorIdx = (colors.indexOf(baseColor) + row + col) % colors.length;
          color = colors[colorIdx];
        } else {
          // Rule 2: Shape transforms diagonally, color rotates horizontal
          const shapeIdx = (shapes.indexOf(baseShape) + row + col) % shapes.length;
          shape = shapes[shapeIdx];
          const colorIdx = (colors.indexOf(baseColor) + col) % colors.length;
          color = colors[colorIdx];
          count = Math.min(4, Math.max(1, baseCount + row));
        }

        generatedCells.push({ shape, color, count });
      }
    }

    // Hide the final Cell (index 8, Row 3 Col 3)
    const missingCellSolution = { ...generatedCells[8] };
    
    // Generate incorrect decoy options
    const decoys: MatrixCell[] = [];
    while (decoys.length < 3) {
      const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const randomCount = Math.floor(Math.random() * 3) + 1;

      const decoy: MatrixCell = { shape: randomShape, color: randomColor, count: randomCount };
      
      // Avoid duplicate solution
      if (
        decoy.shape === missingCellSolution.shape &&
        decoy.color === missingCellSolution.color &&
        decoy.count === missingCellSolution.count
      ) {
        continue;
      }
      // Avoid duplicate decoys
      if (decoys.some(d => d.shape === decoy.shape && d.color === decoy.color && d.count === decoy.count)) {
        continue;
      }
      decoys.push(decoy);
    }

    // Mix solution and decoys
    const allOptions = [...decoys];
    const insertIdx = Math.floor(Math.random() * 4);
    allOptions.splice(insertIdx, 0, missingCellSolution);

    setMatrixCells(generatedCells);
    setOptions(allOptions);
    setCorrectOptionIndex(insertIdx);
    setSelectedOption(null);
    setFeedbackMessage(null);
    setStartTime(Date.now());
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setTrialIndex(0);
    setCorrectCount(0);
    setReactionTimes([]);
    generateProceduralMatrix(0);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return; // Prevent double select

    const rt = Date.now() - startTime;
    // Anti-bot check
    if (isPhysiologicallyImpossible(rt)) {
      triggerHaptic('error');
      setFeedbackMessage('🚫 Visual-motor input rejected: reaction below physiological limits (120ms).');
      return;
    }

    setSelectedOption(idx);
    const newRt = [...reactionTimes, rt];
    setReactionTimes(newRt);

    const isCorrect = idx === correctOptionIndex;
    if (isCorrect) {
      triggerHaptic('correct');
      setCorrectCount(prev => prev + 1);
      setFeedbackMessage('✨ Relation identified correctly!');
    } else {
      triggerHaptic('error');
      setFeedbackMessage('❌ RELATIONAL FAILURE: pattern rules mismatched.');
    }

    // Progress
    setTimeout(() => {
      if (trialIndex + 1 < 10) {
        setTrialIndex(trialIndex + 1);
        generateProceduralMatrix(trialIndex + 1);
      } else {
        // Compute averages
        const avgRt = newRt.length > 0 ? newRt.reduce((a, b) => a + b, 0) / newRt.length : 1200;
        const accuracy = (isCorrect ? correctCount + 1 : correctCount) * 10;
        onSessionFinish(accuracy, avgRt);
        setIsPlaying(false);
      }
    }, 1200);
  };

  // Cell rendering helpers
  const renderCellSVG = (cell: MatrixCell, isMissing: boolean = false) => {
    if (isMissing) {
      return (
        <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-cyan-500 bg-slate-900/60 rounded-xl relative">
          <span className="text-xl font-bold text-cyan-400 font-mono">?</span>
        </div>
      );
    }

    const svgColors: Record<CellColor, string> = {
      red: '#ef4444',
      blue: '#3b82f6',
      yellow: '#f59e0b',
      green: '#10b981',
      purple: '#a855f7'
    };

    const colorHex = svgColors[cell.color];

    return (
      <div className="w-full h-full flex items-center justify-center p-2 bg-slate-950 border border-slate-800 rounded-xl">
        <svg viewBox="0 0 100 100" className="w-11 h-11">
          {cell.shape === 'circle' && (
            <circle cx="50" cy="50" r={32} fill="none" stroke={colorHex} strokeWidth={8} />
          )}
          {cell.shape === 'square' && (
            <rect x="20" y="20" width={60} height={60} fill="none" stroke={colorHex} strokeWidth={8} rx={6} />
          )}
          {cell.shape === 'triangle' && (
            <polygon points="50,15 15,80 85,80" fill="none" stroke={colorHex} strokeWidth={8} strokeLinejoin="round" />
          )}
          {cell.shape === 'diamond' && (
            <polygon points="50,15 85,50 50,85 15,50" fill="none" stroke={colorHex} strokeWidth={8} strokeLinejoin="round" />
          )}
          
          {/* Inner dots representing Count */}
          {cell.count >= 1 && (
            <circle cx="50" cy="50" r={6} fill={colorHex} />
          )}
          {cell.count >= 2 && (
            <>
              <circle cx="35" cy="50" r={5} fill={colorHex} />
              <circle cx="65" cy="50" r={5} fill={colorHex} />
            </>
          )}
          {cell.count >= 3 && (
            <>
              <circle cx="50" cy="35" r={5} fill={colorHex} />
              <circle cx="35" cy="65" r={5} fill={colorHex} />
              <circle cx="65" cy="65" r={5} fill={colorHex} />
            </>
          )}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      {/* Intro Overlay or Start screen */}
      {!isPlaying ? (
        <div className="text-center py-10 space-y-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="w-14 h-14 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto border border-purple-500/20 text-purple-400">
            <Layers className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h4 className="text-lg font-black text-white">Fluid Reasoning (Gf): Matrix Reasoning</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-1">
              Deduce logical rules across shapes, colors, and items to identify the correct missing cell pattern. Based on Raven's Progressive Matrices.
            </p>
          </div>

          <button
            onClick={handleStartGame}
            className="px-8 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
          >
            Launch Matrix Test
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Dynamic timer or indicators */}
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
            <span>Matrix Challenge: <strong className="text-purple-400">{trialIndex + 1} / 10</strong></span>
            <span>Accuracy: <strong className="text-emerald-400">{Math.round((correctCount / Math.max(1, trialIndex)) * 100)}%</strong></span>
          </div>

          {/* $3 \times 3$ Matrix Grid */}
          <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 shadow-inner">
            {Array.from({ length: 9 }).map((_, index) => {
              const cell = matrixCells[index];
              const isMissing = index === 8;
              return (
                <div key={index} className="aspect-square">
                  {cell ? renderCellSVG(cell, isMissing) : (
                    <div className="w-full h-full bg-slate-900 border border-slate-800 rounded-xl" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Feedback Screen */}
          <div className="h-10 flex items-center justify-center text-center">
            {feedbackMessage ? (
              <span className={`text-xs font-bold ${feedbackMessage.includes('❌') ? 'text-rose-400' : 'text-emerald-400'}`}>
                {feedbackMessage}
              </span>
            ) : (
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Deduce rule: Rows & Columns rotate shapes and colors</span>
            )}
          </div>

          {/* Options Display */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider text-center">Select the missing puzzle option:</span>
            <div className="grid grid-cols-4 gap-2.5">
              {options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === correctOptionIndex;
                let borderClass = 'border-slate-800 bg-slate-950/40 hover:border-slate-700';
                
                if (selectedOption !== null) {
                  if (isSelected) {
                    borderClass = isCorrect ? 'border-emerald-500 bg-emerald-950/20' : 'border-rose-500 bg-rose-950/20';
                  } else if (isCorrect) {
                    borderClass = 'border-emerald-500/60 bg-slate-950/20';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={selectedOption !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`aspect-square rounded-2xl border p-2 flex items-center justify-center transition-all cursor-pointer relative ${borderClass}`}
                  >
                    {renderCellSVG(option)}
                    <span className="absolute bottom-1 right-2 text-[9px] font-mono opacity-50 bg-black/40 px-1 rounded">
                      [{idx + 1}]
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

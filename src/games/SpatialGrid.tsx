import React, { useState, useEffect } from 'react';
import { Award, Zap, HelpCircle, Activity, Grid } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { isPhysiologicallyImpossible } from '../cognitive_engine/irtEngine';

interface SpatialGridProps {
  difficultyBeta: number; // -3.0 to 3.0
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  onSessionFinish: (accuracy: number, avgRtMs: number) => void;
}

export const SpatialGrid: React.FC<SpatialGridProps> = ({
  difficultyBeta,
  theme = 'neumorphic',
  onSessionFinish
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number>(0);

  // Grid Configuration: 4x4 or 5x5 depending on difficulty
  const gridSize = difficultyBeta > 0.5 ? 5 : 4;
  const totalCells = gridSize * gridSize;

  // Active Sequence State
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [isShowingSequence, setIsShowingSequence] = useState<boolean>(false);
  const [activeFlashCell, setActiveFlashCell] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const generateSequence = (index: number) => {
    // Sequence length starts at 3 and scales with difficulty and trial count
    const baseLength = Math.max(3, Math.min(8, Math.floor(4 + difficultyBeta + index * 0.4)));
    const nextSeq: number[] = [];
    
    while (nextSeq.length < baseLength) {
      const idx = Math.floor(Math.random() * totalCells);
      if (!nextSeq.includes(idx)) {
        nextSeq.push(idx);
      }
    }

    setSequence(nextSeq);
    setUserInput([]);
    setFeedback(null);
    showSequenceToPlayer(nextSeq);
  };

  const showSequenceToPlayer = async (seq: number[]) => {
    setIsShowingSequence(true);
    // Dynamic flash delay matching processing speeds
    const flashDelay = Math.max(350, 750 - difficultyBeta * 80);

    for (let i = 0; i < seq.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setActiveFlashCell(seq[i]);
      triggerHaptic('tap');
      await new Promise(resolve => setTimeout(resolve, flashDelay));
      setActiveFlashCell(null);
    }

    setIsShowingSequence(false);
    setStartTime(Date.now());
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setTrialIndex(0);
    setCorrectCount(0);
    setReactionTimes([]);
    generateSequence(0);
  };

  const handleCellTap = (cellIdx: number) => {
    if (isShowingSequence || feedback !== null) return;

    const rt = Date.now() - startTime;
    if (isPhysiologicallyImpossible(rt)) {
      triggerHaptic('error');
      setFeedback('🚫 Input rejected: physiological latency limit (120ms).');
      return;
    }

    triggerHaptic('tap');
    const newUserInputs = [...userInput, cellIdx];
    setUserInput(newUserInputs);

    // Validate as we go (Sternberg spatial validation)
    const currentStep = newUserInputs.length - 1;
    if (newUserInputs[currentStep] !== sequence[currentStep]) {
      // Spatial Memory Fail
      triggerHaptic('error');
      setFeedback('❌ SPATIAL ERROR: sequence path broken.');
      setReactionTimes(prev => [...prev, rt]);
      
      // Auto advance
      setTimeout(() => {
        advanceTrial(false);
      }, 1200);
      return;
    }

    // Check if finished sequence
    if (newUserInputs.length === sequence.length) {
      triggerHaptic('correct');
      setFeedback('✨ Sequence recalled flawlessly!');
      setReactionTimes(prev => [...prev, rt]);
      setCorrectCount(prev => prev + 1);

      setTimeout(() => {
        advanceTrial(true);
      }, 1200);
    }
  };

  const advanceTrial = (passed: boolean) => {
    if (trialIndex + 1 < 10) {
      setTrialIndex(trialIndex + 1);
      generateSequence(trialIndex + 1);
    } else {
      // Game over
      const avgRt = reactionTimes.length > 0 ? reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length : 1500;
      const finalAcc = Math.round((correctCount / 10) * 100);
      onSessionFinish(finalAcc, avgRt);
      setIsPlaying(false);
    }
  };

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      {!isPlaying ? (
        <div className="text-center py-10 space-y-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="w-14 h-14 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto border border-indigo-500/20 text-indigo-400">
            <Grid className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h4 className="text-lg font-black text-white">Working Memory (WMC): Spatial Grid</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-1">
              Test spatial coordinates updating. Memorize the spatial grid blink sequence, then recall them in the exact location coordinates.
            </p>
          </div>

          <button
            onClick={handleStartGame}
            className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-cyan-600 hover:from-indigo-400 hover:to-cyan-500 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
          >
            Launch Memory Test
          </button>
        </div>
      ) : (
        <div className="space-y-4 text-center">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
            <span>Grid Trial: <strong className="text-indigo-400">{trialIndex + 1} / 10</strong></span>
            <span>Acc: <strong className="text-emerald-400">{Math.round((correctCount / Math.max(1, trialIndex)) * 100)}%</strong></span>
          </div>

          <p className="text-xs text-slate-400 italic">
            {isShowingSequence ? '👀 Watch coordinate sequence...' : '⚡ Replicate sequence paths!'}
          </p>

          {/* Core Interactive Grid */}
          <div
            style={{
              gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`
            }}
            className="grid gap-2 max-w-xs mx-auto p-4 bg-slate-950 rounded-2xl border border-slate-850 shadow-inner"
          >
            {Array.from({ length: totalCells }).map((_, idx) => {
              const isFlashed = activeFlashCell === idx;
              const isTapped = userInput.includes(idx);
              const stepIdx = userInput.indexOf(idx);

              let bgClass = 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-850';
              if (isFlashed) {
                bgClass = 'bg-indigo-500 border-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.6)] scale-95';
              } else if (isTapped) {
                bgClass = 'bg-cyan-600 border-cyan-400 text-slate-950 font-black shadow-[0_0_10px_rgba(6,182,212,0.4)]';
              }

              return (
                <button
                  key={idx}
                  disabled={isShowingSequence || feedback !== null}
                  onClick={() => handleCellTap(idx)}
                  className={`aspect-square rounded-xl border transition-all text-xs font-mono flex items-center justify-center cursor-pointer ${bgClass}`}
                >
                  {isTapped && stepIdx !== -1 ? stepIdx + 1 : ''}
                </button>
              );
            })}
          </div>

          {/* Feedback Label */}
          <div className="h-8 flex items-center justify-center">
            {feedback && (
              <span className={`text-xs font-mono font-bold ${feedback.includes('❌') ? 'text-rose-400' : 'text-cyan-400'}`}>
                {feedback}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

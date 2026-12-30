import React, { useState, useEffect } from 'react';
import { Award, Zap, HelpCircle, Eye, RefreshCw } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { isPhysiologicallyImpossible } from '../cognitive_engine/irtEngine';

interface SymbolSearchProps {
  difficultyBeta: number; // -3.0 to 3.0
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  onSessionFinish: (accuracy: number, avgRtMs: number) => void;
}

// Visual symbol templates for rapid matching
const SYMBOLS = ['★', '▲', '◆', '●', '■', '▼', '♠', '♣', '♥', '♦', '⚙', '✦', '▲', '✤', '✖'];

export const SymbolSearch: React.FC<SymbolSearchProps> = ({
  difficultyBeta,
  theme = 'neumorphic',
  onSessionFinish
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number>(0);

  // Symbol mappings
  const [targetSymbol, setTargetSymbol] = useState<string>('');
  const [options, setOptions] = useState<string[]>([]);
  const [correctOptionIdx, setCorrectOptionIdx] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const generateTrial = (index: number) => {
    // Number of visual options matches difficulty
    const optionCount = Math.max(3, Math.min(6, Math.floor(4 + difficultyBeta)));
    
    // Choose pool symbols
    const shuffled = [...SYMBOLS].sort(() => 0.5 - Math.random());
    const roundSymbols = shuffled.slice(0, optionCount);
    
    const target = roundSymbols[Math.floor(Math.random() * optionCount)];
    const correctIdx = roundSymbols.indexOf(target);

    setTargetSymbol(target);
    setOptions(roundSymbols);
    setCorrectOptionIdx(correctIdx);
    setFeedback(null);
    setStartTime(Date.now());
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setIsPlaying(true);
    setTrialIndex(0);
    setCorrectCount(0);
    setReactionTimes([]);
    generateTrial(0);
  };

  const handleSelectOption = (idx: number) => {
    if (feedback !== null) return;

    const rt = Date.now() - startTime;
    if (isPhysiologicallyImpossible(rt)) {
      triggerHaptic('error');
      setFeedback('🚫 Input rejected: physiological reaction limit (120ms).');
      return;
    }

    const isCorrect = idx === correctOptionIdx;
    const nextRt = [...reactionTimes, rt];
    setReactionTimes(nextRt);

    if (isCorrect) {
      triggerHaptic('tap');
      setCorrectCount(prev => prev + 1);
      setFeedback('✨ Matched!');
    } else {
      triggerHaptic('error');
      setFeedback('❌ Symbol mismatched.');
    }

    setTimeout(() => {
      if (trialIndex + 1 < 15) { // 15 trials for visual speed testing
        setTrialIndex(trialIndex + 1);
        generateTrial(trialIndex + 1);
      } else {
        // Complete
        const avgRt = nextRt.length > 0 ? nextRt.reduce((a, b) => a + b, 0) / nextRt.length : 800;
        const accuracy = Math.round(( (isCorrect ? correctCount + 1 : correctCount) / 15) * 100);
        onSessionFinish(accuracy, avgRt);
        setIsPlaying(false);
      }
    }, 500);
  };

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      {!isPlaying ? (
        <div className="text-center py-10 space-y-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20 text-emerald-400">
            <Eye className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h4 className="text-lg font-black text-white">Processing Speed (Gs): Symbol Matching</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed mt-1">
              Match target abstract visual codings as rapidly as possible to exercise optical tracking, visual attention velocity, and sensorimotor latency.
            </p>
          </div>

          <button
            onClick={handleStartGame}
            className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
          >
            Launch Speed Test
          </button>
        </div>
      ) : (
        <div className="space-y-6 py-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
            <span>Speed Match: <strong className="text-emerald-400">{trialIndex + 1} / 15</strong></span>
            <span>Acc: <strong className="text-emerald-400">{Math.round((correctCount / Math.max(1, trialIndex)) * 100)}%</strong></span>
          </div>

          {/* Large Target symbol card */}
          <div className="bg-slate-950 py-8 rounded-2xl border border-slate-800 text-center relative overflow-hidden max-w-xs mx-auto shadow-inner">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono block mb-1">Target Key</span>
            <span className="text-5xl font-black text-emerald-400 animate-pulse drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] inline-block">
              {targetSymbol}
            </span>
          </div>

          {/* Option grids */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider text-center">Tap matching option:</span>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3.5 max-w-sm mx-auto">
              {options.map((option, idx) => {
                const isCorrect = idx === correctOptionIdx;
                let btnColor = 'bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900';

                if (feedback !== null) {
                  btnColor = isCorrect ? 'border-emerald-500 bg-emerald-950/20 text-emerald-400 font-bold' : 'border-slate-800 opacity-40';
                }

                return (
                  <button
                    key={idx}
                    disabled={feedback !== null}
                    onClick={() => handleSelectOption(idx)}
                    className={`aspect-square py-3 rounded-2xl border text-xl flex items-center justify-center transition-all cursor-pointer ${btnColor}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Micro Feedback */}
          <div className="h-6 flex items-center justify-center">
            {feedback && (
              <span className={`text-xs font-mono font-bold ${feedback.includes('❌') ? 'text-rose-400' : 'text-emerald-400'}`}>
                {feedback}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect } from 'react';
import { Award, RefreshCw, ArrowRight, AlertTriangle, CheckCircle2, Star, Sparkles } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface LevelScoreModalProps {
  isOpen: boolean;
  gameTitle: string;
  currentLevel: number;
  maxLevels?: number;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  averageLatencyMs: number;
  onRetry: () => void;
  onNextLevel: () => void;
  onClose: () => void;
}

export const LevelScoreModal: React.FC<LevelScoreModalProps> = ({
  isOpen,
  gameTitle,
  currentLevel,
  maxLevels = 4,
  score,
  correctAnswers,
  totalQuestions,
  averageLatencyMs,
  onRetry,
  onNextLevel,
  onClose,
}) => {
  if (!isOpen) return null;

  const accuracyPct = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const isBelowHalf = accuracyPct < 50;

  // Grade calculation
  const getGrade = (pct: number) => {
    if (pct >= 90) return { grade: 'A+', color: 'text-amber-400', label: 'Grandmaster Mastery', stars: 3 };
    if (pct >= 80) return { grade: 'A', color: 'text-emerald-400', label: 'Outstanding Accuracy', stars: 3 };
    if (pct >= 70) return { grade: 'B', color: 'text-cyan-400', label: 'Proficient Performance', stars: 2 };
    if (pct >= 50) return { grade: 'C', color: 'text-indigo-400', label: 'Passing Competence', stars: 1 };
    return { grade: 'F', color: 'text-rose-500', label: 'Needs Improvement (< 50%)', stars: 0 };
  };

  const gradeInfo = getGrade(accuracyPct);

  useEffect(() => {
    if (isBelowHalf) {
      triggerHaptic('error');
    } else {
      triggerHaptic('levelUp');
    }
  }, [isBelowHalf]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 text-center relative overflow-hidden">
        {/* Glow ambient background */}
        <div className={`absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-20 ${
          isBelowHalf ? 'bg-rose-500' : 'bg-emerald-500'
        }`} />

        {/* Top Header */}
        <div className="space-y-1 relative z-10">
          <div className="flex items-center justify-center gap-2 text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
            <span>{gameTitle}</span>
            <span>•</span>
            <span className="text-blue-400">Level {currentLevel} of {maxLevels}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {isBelowHalf ? 'Level Incomplete' : 'Level Completed! 🎉'}
          </h3>
        </div>

        {/* Grade & Score Badge */}
        <div className={`p-5 rounded-2xl border relative z-10 ${
          isBelowHalf 
            ? 'bg-rose-950/20 border-rose-500/40 text-rose-300' 
            : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
        }`}>
          <div className="flex items-center justify-center gap-1 mb-2">
            {[...Array(3)].map((_, i) => (
              <Star
                key={i}
                className={`w-6 h-6 ${
                  i < gradeInfo.stars 
                    ? 'text-amber-400 fill-amber-400 animate-bounce' 
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="text-5xl font-black font-mono my-1 tracking-tight">
            <span className={gradeInfo.color}>{gradeInfo.grade}</span>
          </div>

          <span className="text-xs font-bold block">{gradeInfo.label}</span>
          <span className="text-[11px] font-mono text-slate-400 mt-0.5 block">
            {correctAnswers} of {totalQuestions} Correct ({accuracyPct}%)
          </span>
        </div>

        {/* Metric Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono relative z-10">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Final Score</span>
            <span className="text-base font-black text-white mt-0.5 block">+{score} pts</span>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Avg Latency</span>
            <span className="text-base font-black text-indigo-400 mt-0.5 block">{averageLatencyMs} ms</span>
          </div>
        </div>

        {/* Warning Banner if below half (<50%) */}
        {isBelowHalf ? (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-left flex items-start gap-2.5 relative z-10">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-rose-200 leading-normal">
              <strong>Passing Threshold: 50%</strong>. Your score was below half the grade. You must retry this level to solidify cognitive set-shifting before moving forward!
            </div>
          </div>
        ) : (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-left flex items-start gap-2.5 relative z-10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-emerald-200 leading-normal">
              <strong>Passing Score Reached!</strong> Neuroplastic threshold met. Difficulty will scale up on the next level with faster stimulus speeds!
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2 relative z-10">
          {isBelowHalf ? (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onRetry();
              }}
              className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 animate-spin-slow" />
              <span>Retry Level {currentLevel}</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  onRetry();
                }}
                className="py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>

              <button
                onClick={() => {
                  triggerHaptic('tap');
                  if (currentLevel < maxLevels) {
                    onNextLevel();
                  } else {
                    onClose();
                  }
                }}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider cursor-pointer"
              >
                <span>{currentLevel < maxLevels ? `Next Level ${currentLevel + 1} ➔` : 'Complete Session ✓'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

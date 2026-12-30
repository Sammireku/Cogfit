import React, { useEffect } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle2, Star } from 'lucide-react';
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
  const accuracyPct = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const isBelowHalf = accuracyPct < 50;

  useEffect(() => {
    if (!isOpen) return;
    if (isBelowHalf) {
      triggerHaptic('error');
    } else {
      triggerHaptic('levelUp');
    }
  }, [isOpen, isBelowHalf]);

  if (!isOpen) return null;

  const getGrade = (pct: number) => {
    if (pct >= 90) return { grade: 'A+', color: 'text-[#D97706]', label: 'Grandmaster Mastery', stars: 3 };
    if (pct >= 80) return { grade: 'A', color: 'text-[#059669]', label: 'Outstanding Accuracy', stars: 3 };
    if (pct >= 70) return { grade: 'B', color: 'text-[#635BFF]', label: 'Proficient Performance', stars: 2 };
    if (pct >= 50) return { grade: 'C', color: 'text-[#0284C7]', label: 'Passing Competence', stars: 1 };
    return { grade: 'F', color: 'text-[#F97360]', label: 'Keep Practicing (< 50%)', stars: 0 };
  };

  const gradeInfo = getGrade(accuracyPct);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E1B4B]/55 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-[#E8E8F0] rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5 text-center relative overflow-hidden">
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#7C7B99] uppercase tracking-wider">
            <span>{gameTitle}</span>
            <span>·</span>
            <span className="text-[#635BFF] tabular-nums">
              Level {currentLevel} of {maxLevels}
            </span>
          </div>
          <h3 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
            {isBelowHalf ? 'Level Incomplete' : 'Level Completed!'}
          </h3>
        </div>

        <div
          className={`p-5 rounded-2xl border ${
            isBelowHalf
              ? 'bg-[#FFF2F0] border-[#FADBD6] text-[#9A3412]'
              : 'bg-[#D1FAE5]/60 border-[#A7F3D0] text-[#065F46]'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 mb-2">
            {[...Array(3)].map((_, i) => (
              <Star
                key={i}
                className={`w-6 h-6 ${
                  i < gradeInfo.stars
                    ? 'text-[#F59E0B] fill-[#FBBF24]'
                    : 'text-[#CBD5E1]'
                }`}
              />
            ))}
          </div>

          <div className="text-5xl font-extrabold my-1 tracking-tight tabular-nums">
            <span className={gradeInfo.color}>{gradeInfo.grade}</span>
          </div>

          <span className="text-xs font-extrabold block text-[#1E1B4B]">{gradeInfo.label}</span>
          <span className="text-xs font-semibold text-[#5C5B7A] mt-0.5 block tabular-nums">
            {correctAnswers} of {totalQuestions} Correct ({accuracyPct}%)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-[#FAF9F5] p-3.5 rounded-2xl border border-[#E8E8F0]">
            <span className="text-[10px] font-bold text-[#7C7B99] block uppercase tracking-wider">
              Final Score
            </span>
            <span className="text-lg font-extrabold text-[#1E1B4B] mt-0.5 block tabular-nums">
              +{score} pts
            </span>
          </div>
          <div className="bg-[#FAF9F5] p-3.5 rounded-2xl border border-[#E8E8F0]">
            <span className="text-[10px] font-bold text-[#7C7B99] block uppercase tracking-wider">
              Avg Latency
            </span>
            <span className="text-lg font-extrabold text-[#635BFF] mt-0.5 block tabular-nums">
              {averageLatencyMs} ms
            </span>
          </div>
        </div>

        {isBelowHalf ? (
          <div className="p-3.5 bg-[#FFF2F0] border border-[#FADBD6] rounded-2xl text-left flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#F97360] shrink-0 mt-0.5" />
            <p className="text-xs text-[#9A3412] leading-relaxed">
              <strong>Passing Threshold: 50%.</strong> Retry this level to build stronger rhythm
              before advancing.
            </p>
          </div>
        ) : (
          <div className="p-3.5 bg-[#EFEBFF] border border-[#DDD6FE] rounded-2xl text-left flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#635BFF] shrink-0 mt-0.5" />
            <p className="text-xs text-[#4C1D95] leading-relaxed">
              <strong>Threshold Reached!</strong> Stars saved and the next difficulty step is
              ready.
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          {isBelowHalf ? (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onRetry();
              }}
              className="flex-1 py-3 px-4 bg-[#F97360] hover:bg-[#EA614E] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Level {currentLevel}</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  onRetry();
                }}
                className="py-3 px-4 bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] font-bold rounded-xl transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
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
                className="flex-1 py-3 px-4 bg-[#635BFF] hover:bg-[#5148E5] text-white font-extrabold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 text-xs uppercase tracking-wider cursor-pointer"
              >
                <span>
                  {currentLevel < maxLevels
                    ? `Next Level ${currentLevel + 1}`
                    : 'Complete Session'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

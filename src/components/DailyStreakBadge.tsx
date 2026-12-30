import React, { useState } from 'react';
import { Flame, Award, Check, X, Snowflake } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface DailyStreakBadgeProps {
  streakDays?: number;
  unlockedTodayLevel?: number;
  lastCompletedDate?: string;
  streakFreezeCount?: number;
  neuroCurrency?: number;
  onBuyStreakFreeze?: () => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  compact?: boolean;
}

export const DailyStreakBadge: React.FC<DailyStreakBadgeProps> = ({
  streakDays = 4,
  unlockedTodayLevel = 2,
  lastCompletedDate,
  streakFreezeCount = 0,
  neuroCurrency = 150,
  onBuyStreakFreeze,
  theme = 'neumorphic',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const isTodayCompleted = lastCompletedDate === todayStr || unlockedTodayLevel > 4;

  const nextMilestone = streakDays < 7 ? 7 : streakDays < 14 ? 14 : streakDays < 30 ? 30 : 60;
  const daysUntilMilestone = nextMilestone - streakDays;

  const dayNames = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const currentDayIndex = (new Date().getDay() + 6) % 7;
  const FREEZE_COST = 50;
  const canAffordFreeze = neuroCurrency >= FREEZE_COST;

  return (
    <>
      <button
        onClick={() => {
          triggerHaptic('tap');
          setIsOpen(true);
        }}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold text-xs transition-colors cursor-pointer select-none whitespace-nowrap ${
          theme === 'highcontrast'
            ? 'bg-[#D1FAE5] text-[#065F46]'
            : 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
        }`}
        title="View Daily Streak & Freezes"
      >
        <Flame className="w-3.5 h-3.5 fill-current" />
        <span className="tabular-nums">
          {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
        </span>
        {streakFreezeCount > 0 && (
          <span className="inline-flex items-center gap-0.5 text-[#0284C7] text-[10px] tabular-nums ml-0.5">
            <Snowflake className="w-3 h-3" />
            {streakFreezeCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/50 backdrop-blur-sm">
          <div className="bg-white border border-[#E8E8F0] rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl relative text-left text-[#1E1B4B]">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#7C7B99] hover:text-[#1E1B4B] rounded-xl bg-[#FAF9F5] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 bg-[#FEF3C7] rounded-2xl text-[#92400E] flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 fill-current" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#F97360]">Consistency Bonus</span>
                <h3 className="text-xl font-extrabold text-[#1E1B4B] tabular-nums">
                  {streakDays}-Day Streak
                </h3>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5C5B7A] font-medium">Today&apos;s 4-Stage Circuit</span>
                <span
                  className={`font-bold tabular-nums ${
                    isTodayCompleted ? 'text-[#059669]' : 'text-[#92400E]'
                  }`}
                >
                  {isTodayCompleted
                    ? 'Completed'
                    : `${Math.min(4, Math.max(0, unlockedTodayLevel - 1))} / 4 Done`}
                </span>
              </div>

              <div className="w-full bg-[#E8E8F0] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#635BFF] h-full transition-all duration-500 rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, ((unlockedTodayLevel - 1) / 4) * 100))}%`,
                  }}
                />
              </div>

              <p className="text-xs text-[#5C5B7A] leading-relaxed">
                {isTodayCompleted
                  ? 'Great consistency! Your streak is locked in for today.'
                  : 'Complete all 4 stages in Today’s Circuit to extend your streak.'}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#7C7B99]">This Week</span>
              <div className="grid grid-cols-7 gap-1.5">
                {dayNames.map((d, i) => {
                  const isPastOrToday = i <= currentDayIndex;
                  const isDone = i < currentDayIndex || (i === currentDayIndex && isTodayCompleted);
                  return (
                    <div
                      key={i}
                      className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-center border ${
                        isDone
                          ? 'bg-[#D1FAE5] border-[#A7F3D0] text-[#065F46]'
                          : isPastOrToday
                          ? 'bg-[#FAF9F5] border-[#E8E8F0] text-[#5C5B7A]'
                          : 'bg-white border-[#E8E8F0] text-[#9A99B5]'
                      }`}
                    >
                      <span className="text-[11px] font-bold mb-1">{d}</span>
                      {isDone ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D7D6E6]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Streak Freeze Protection */}
            <div className="p-3.5 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white text-[#0284C7] flex items-center justify-center shrink-0">
                  <Snowflake className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="font-extrabold text-[#075985] block">
                    Streak Freezes: <span className="tabular-nums">{streakFreezeCount}</span>
                  </span>
                  <span className="text-[10px] text-[#075985]/80 block">
                    Protects your streak if you miss a day
                  </span>
                </div>
              </div>

              {onBuyStreakFreeze && (
                <button
                  onClick={() => {
                    if (!canAffordFreeze) return;
                    triggerHaptic('correct');
                    onBuyStreakFreeze();
                  }}
                  disabled={!canAffordFreeze}
                  className={`px-3 py-2 rounded-xl font-bold text-[11px] shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                    canAffordFreeze
                      ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                      : 'bg-white/60 text-[#64748B] cursor-not-allowed'
                  }`}
                >
                  Buy · {FREEZE_COST}
                </button>
              )}
            </div>

            <div className="p-3.5 bg-[#EFEBFF] rounded-2xl flex items-center justify-between text-xs text-[#4C1D95]">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 shrink-0" />
                <span className="font-semibold">
                  <strong className="tabular-nums">{daysUntilMilestone}</strong>{' '}
                  {daysUntilMilestone === 1 ? 'day' : 'days'} to {nextMilestone}-Day Badge
                </span>
              </div>
              <span className="font-extrabold tabular-nums">+100 BPI</span>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full py-3 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Keep Training
            </button>
          </div>
        </div>
      )}
    </>
  );
};

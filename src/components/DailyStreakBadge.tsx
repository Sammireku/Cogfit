import React, { useState } from 'react';
import { Flame, Shield, Award, Calendar, Check, Sparkles, ChevronRight, X } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface DailyStreakBadgeProps {
  streakDays?: number;
  unlockedTodayLevel?: number;
  lastCompletedDate?: string;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  compact?: boolean;
}

export const DailyStreakBadge: React.FC<DailyStreakBadgeProps> = ({
  streakDays = 4,
  unlockedTodayLevel = 2,
  lastCompletedDate,
  theme = 'neumorphic',
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const isTodayCompleted = lastCompletedDate === todayStr || unlockedTodayLevel > 4;

  const nextMilestone = streakDays < 7 ? 7 : streakDays < 14 ? 14 : streakDays < 30 ? 30 : 60;
  const daysUntilMilestone = nextMilestone - streakDays;

  // Week days completion mockup/history
  const dayNames = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const currentDayIndex = (new Date().getDay() + 6) % 7;

  return (
    <>
      {/* Clickable Badge in Header / Today's tasks banner */}
      <button
        onClick={() => {
          triggerHaptic('tap');
          setIsOpen(true);
        }}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-black text-xs transition-all cursor-pointer shadow-md select-none group ${
          theme === 'highcontrast'
            ? 'bg-yellow-400 text-black border-2 border-black font-black'
            : theme === 'playful'
            ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:scale-105 shadow-orange-500/20'
            : 'bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-red-500/20 border border-amber-500/40 text-amber-300 hover:border-amber-400'
        }`}
        title="View Daily Streaks & Neuro-Rewards"
      >
        <span className="relative flex items-center justify-center">
          <Flame className="w-4 h-4 text-orange-500 animate-pulse fill-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
        </span>
        <span className="font-mono tracking-tight font-extrabold">
          {streakDays} {streakDays === 1 ? 'Day' : 'Days'} Streak
        </span>
        {isTodayCompleted ? (
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Today's goal completed!" />
        ) : (
          <span className="text-[10px] opacity-75 font-mono">({Math.min(4, unlockedTodayLevel - 1)}/4)</span>
        )}
      </button>

      {/* Streak Details Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl relative text-left">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-900 border border-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl text-white shadow-lg shadow-orange-500/30">
                <Flame className="w-8 h-8 fill-current animate-bounce" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-orange-400 font-bold tracking-wider">
                  Consistency Multiplier
                </span>
                <h3 className="text-xl font-black text-white">{streakDays} Day Neuro-Streak</h3>
              </div>
            </div>

            {/* Status Card */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Today's Daily 4-Level Circuit:</span>
                <span className={`font-mono font-bold ${isTodayCompleted ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isTodayCompleted ? 'Completed ✓' : `${Math.min(4, unlockedTodayLevel - 1)} of 4 Levels Done`}
                </span>
              </div>

              {/* Progress bar to today's completion */}
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((unlockedTodayLevel - 1) / 4) * 100)}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400 leading-normal">
                {isTodayCompleted
                  ? 'Awesome job! Your streak is safely locked in for today.'
                  : 'Complete all 4 levels in Today’s Tasks to maintain your streak and claim tomorrow’s BPI boost!'}
              </p>
            </div>

            {/* Weekly Calendar Dots */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">
                This Week's Activity
              </span>
              <div className="grid grid-cols-7 gap-1.5">
                {dayNames.map((d, i) => {
                  const isPastOrToday = i <= currentDayIndex;
                  const isDone = i < currentDayIndex || (i === currentDayIndex && isTodayCompleted);
                  return (
                    <div
                      key={i}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl text-center border ${
                        isDone
                          ? 'bg-orange-500/15 border-orange-500/40 text-orange-400'
                          : isPastOrToday
                          ? 'bg-slate-900 border-slate-800 text-slate-400'
                          : 'bg-slate-950 border-slate-900 text-slate-600'
                      }`}
                    >
                      <span className="text-[9px] font-mono font-bold mb-1">{d}</span>
                      {isDone ? (
                        <Check className="w-3.5 h-3.5 text-orange-400 stroke-[3]" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-800" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next Milestone Card */}
            <div className="p-3 bg-gradient-to-r from-blue-950/40 to-indigo-950/40 rounded-2xl border border-blue-500/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-slate-200">
                  <strong>{daysUntilMilestone} more {daysUntilMilestone === 1 ? 'day' : 'days'}</strong> until {nextMilestone}-Day Milestone
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                +100 BPI
              </span>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
            >
              Keep Training 🚀
            </button>
          </div>
        </div>
      )}
    </>
  );
};

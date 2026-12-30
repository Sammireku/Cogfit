import React, { useState } from 'react';
import {
  BatteryCharging,
  BatteryMedium,
  BatteryWarning,
  Battery,
  Zap,
  Info,
  Wind,
  RotateCcw,
  Plus
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface DailyCognitiveBudgetGaugeProps {
  currentBPI: number;
  sevenDayAverageBPI?: number;
  onOpenFocusReset: () => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

const STORAGE_KEY_BUDGET_SECONDS = 'cogfit_today_budget_consumed_seconds';
const STORAGE_KEY_BUDGET_DATE = 'cogfit_today_budget_date';

export const DailyCognitiveBudgetGauge: React.FC<DailyCognitiveBudgetGaugeProps> = ({
  currentBPI,
  onOpenFocusReset,
}) => {
  const [showExplainer, setShowExplainer] = useState<boolean>(false);

  const calculateTotalBudgetMins = (bpi: number): number => {
    if (bpi >= 800) return 22;
    if (bpi >= 720) return 20;
    if (bpi >= 650) return 18;
    if (bpi >= 580) return 15;
    return 12;
  };

  const totalBudgetMins = calculateTotalBudgetMins(currentBPI);
  const totalBudgetSeconds = totalBudgetMins * 60;

  const [consumedSeconds, setConsumedSeconds] = useState<number>(() => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const savedDate = localStorage.getItem(STORAGE_KEY_BUDGET_DATE);
      if (savedDate !== todayStr) {
        localStorage.setItem(STORAGE_KEY_BUDGET_DATE, todayStr);
        localStorage.setItem(STORAGE_KEY_BUDGET_SECONDS, '360');
        return 360;
      }
      const savedSecs = localStorage.getItem(STORAGE_KEY_BUDGET_SECONDS);
      return savedSecs ? parseInt(savedSecs, 10) : 360;
    } catch {
      return 360;
    }
  });

  const updateConsumed = (newSecs: number) => {
    const clamped = Math.max(0, newSecs);
    setConsumedSeconds(clamped);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      localStorage.setItem(STORAGE_KEY_BUDGET_DATE, todayStr);
      localStorage.setItem(STORAGE_KEY_BUDGET_SECONDS, String(clamped));
    } catch {
      // Ignore storage errors
    }
  };

  const percentUsed = Math.min(130, Math.round((consumedSeconds / totalBudgetSeconds) * 100));
  const remainingSeconds = Math.max(0, totalBudgetSeconds - consumedSeconds);
  const remainingMins = Math.floor(remainingSeconds / 60);
  const remainingSecsRemainder = remainingSeconds % 60;
  const consumedMins = (consumedSeconds / 60).toFixed(1);

  let statusTier: 'warming_up' | 'optimal' | 'approaching_limit' | 'overtraining';
  if (percentUsed < 35) statusTier = 'warming_up';
  else if (percentUsed <= 80) statusTier = 'optimal';
  else if (percentUsed <= 100) statusTier = 'approaching_limit';
  else statusTier = 'overtraining';

  const statusConfig = {
    warming_up: {
      label: 'Warming Up',
      tintBg: 'bg-[#D1FAE5] text-[#065F46]',
      description: 'Prefrontal circuits are warming up for peak focus.',
      circleColor: '#10B981',
      icon: BatteryMedium,
    },
    optimal: {
      label: 'Peak Focus Window',
      tintBg: 'bg-[#EFEBFF] text-[#4C1D95]',
      description: 'Ideal window for daily progress with minimal fatigue.',
      circleColor: '#635BFF',
      icon: BatteryCharging,
    },
    approaching_limit: {
      label: 'Near Capacity',
      tintBg: 'bg-[#FEF3C7] text-[#92400E]',
      description: 'Finish your current stage and take a short visual break.',
      circleColor: '#F59E0B',
      icon: BatteryWarning,
    },
    overtraining: {
      label: 'Rest Recommended',
      tintBg: 'bg-[#FFF2F0] text-[#9A3412]',
      description: 'You reached today’s target. Try a calm breathing reset.',
      circleColor: '#F97360',
      icon: Battery,
    },
  }[statusTier];

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, percentUsed) / 100) * circumference;

  return (
    <div className="p-5 rounded-3xl bg-white border border-[#E8E8F0] shadow-sm text-[#1E1B4B]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <div className="relative shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 108 108">
              <circle
                cx="54"
                cy="54"
                r={radius}
                stroke="#EFEFF6"
                strokeWidth="9"
                fill="transparent"
              />
              <circle
                cx="54"
                cy="54"
                r={radius}
                stroke={statusConfig.circleColor}
                strokeWidth="9"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
              <span className="text-lg font-extrabold tabular-nums text-[#1E1B4B] leading-none">
                {percentUsed}%
              </span>
              <span className="text-[10px] font-semibold text-[#7C7B99] mt-0.5">
                Used
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap text-xs">
              <span className={`px-2.5 py-0.5 rounded-lg font-bold inline-flex items-center gap-1 ${statusConfig.tintBg}`}>
                <statusConfig.icon className="w-3.5 h-3.5" />
                <span>{statusConfig.label}</span>
              </span>
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  setShowExplainer(!showExplainer);
                }}
                className="text-[#5C5B7A] hover:text-[#635BFF] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Why a budget?</span>
              </button>
            </div>

            <h4 className="text-base sm:text-lg font-extrabold text-[#1E1B4B] flex items-baseline gap-2 flex-wrap">
              <span>Daily Training Budget</span>
              <span className="text-[#635BFF] tabular-nums">
                {consumedMins} / {totalBudgetMins}m
              </span>
            </h4>

            <p className="text-xs sm:text-sm text-[#5C5B7A] max-w-md leading-relaxed">
              {statusConfig.description}
            </p>

            <div className="text-xs text-[#7C7B99] flex items-center gap-2 pt-0.5 flex-wrap">
              <span>
                Remaining: <strong className="text-[#1E1B4B] tabular-nums">{remainingMins}m {remainingSecsRemainder}s</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Target ceiling: <strong className="text-[#1E1B4B] tabular-nums">{totalBudgetMins}m</strong></span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              triggerHaptic('tap');
              updateConsumed(consumedSeconds + 180);
            }}
            className="px-3 py-2.5 bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#635BFF]" />
            <span>+3m</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              updateConsumed(0);
            }}
            className="p-2.5 bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#5C5B7A] hover:text-[#1E1B4B] rounded-xl transition-colors cursor-pointer"
            title="Reset today's meter"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              triggerHaptic('correct');
              onOpenFocusReset();
            }}
            className="px-4 py-2.5 bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46] font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Focus Reset</span>
          </button>
        </div>
      </div>

      {showExplainer && (
        <div className="mt-4 p-4 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] text-xs text-[#5C5B7A] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#1E1B4B] flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#F97360]" />
              <span>Why short daily sessions work best</span>
            </span>
            <button
              onClick={() => setShowExplainer(false)}
              className="text-[#7C7B99] hover:text-[#1E1B4B] font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="leading-relaxed">
            High-focus exercises consolidate best in <strong>15–20 minute daily bursts</strong>. Stopping near your daily ceiling keeps latency sharp and avoids cognitive fatigue.
          </p>
        </div>
      )}
    </div>
  );
};

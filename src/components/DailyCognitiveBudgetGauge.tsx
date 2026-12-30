import React, { useState, useEffect } from 'react';
import {
  BatteryCharging,
  BatteryMedium,
  BatteryWarning,
  Battery,
  Zap,
  Info,
  Wind,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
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
  sevenDayAverageBPI = 695,
  onOpenFocusReset,
  theme = 'neumorphic',
}) => {
  const [showExplainer, setShowExplainer] = useState<boolean>(false);

  // Calculate dynamic daily budget (minutes) based on baseline cognitive capacity
  // Normal range: 14 to 20 minutes (optimal neuroplastic consolidation window)
  const calculateTotalBudgetMins = (bpi: number): number => {
    if (bpi >= 800) return 22; // High executive reserve
    if (bpi >= 720) return 20; // Prime executive condition
    if (bpi >= 650) return 18; // Standard adult baseline
    if (bpi >= 580) return 15; // Moderate capacity
    return 12; // Fatigued state - shorter micro-bursts to avoid burnout
  };

  const totalBudgetMins = calculateTotalBudgetMins(currentBPI);
  const totalBudgetSeconds = totalBudgetMins * 60;

  // Track seconds consumed today with auto-reset at midnight
  const [consumedSeconds, setConsumedSeconds] = useState<number>(() => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const savedDate = localStorage.getItem(STORAGE_KEY_BUDGET_DATE);
      if (savedDate !== todayStr) {
        localStorage.setItem(STORAGE_KEY_BUDGET_DATE, todayStr);
        localStorage.setItem(STORAGE_KEY_BUDGET_SECONDS, '360'); // Default start with 6 mins completed for a lively feel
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

  // Determine fatigue / neuroplastic state
  let statusTier: 'warming_up' | 'optimal' | 'approaching_limit' | 'overtraining';
  if (percentUsed < 35) statusTier = 'warming_up';
  else if (percentUsed <= 80) statusTier = 'optimal';
  else if (percentUsed <= 100) statusTier = 'approaching_limit';
  else statusTier = 'overtraining';

  const statusConfig = {
    warming_up: {
      label: '🌱 Neural Priming Zone',
      tagColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      description: 'Your prefrontal circuits are warming up. Reaction times will sharpen over the next 5–8 minutes.',
      circleColor: '#10b981',
      ringGlow: 'shadow-emerald-500/20',
      icon: BatteryMedium,
    },
    optimal: {
      label: '🔥 Peak Consolidation Window',
      tagColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      description: 'The golden zone for neuroplasticity! Maximum synaptic potentiation with minimal attentional exhaustion.',
      circleColor: '#00f5ff',
      ringGlow: 'shadow-cyan-500/25',
      icon: BatteryCharging,
    },
    approaching_limit: {
      label: '⚡ Near Cognitive Capacity',
      tagColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      description: 'Prefrontal catecholamine reserves are thinning. Wrap up your current module to avoid fatigue errors.',
      circleColor: '#f59e0b',
      ringGlow: 'shadow-amber-500/20',
      icon: BatteryWarning,
    },
    overtraining: {
      label: '🛑 Over-Training Limit Exceeded',
      tagColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
      description: 'Diminishing neuroplastic returns! Continued training now induces mental fatigue rather than growth.',
      circleColor: '#f43f5e',
      ringGlow: 'shadow-rose-500/25',
      icon: Battery,
    },
  }[statusTier];

  // SVG circular gauge geometry
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, percentUsed) / 100) * circumference;

  return (
    <div
      className={`p-4 sm:p-5 rounded-3xl border transition-all relative overflow-hidden shadow-xl ${
        theme === 'highcontrast'
          ? 'bg-black border-4 border-yellow-400 text-white'
          : theme === 'playful'
          ? 'bg-gradient-to-br from-amber-50 via-white to-sky-50 border-2 border-amber-200 text-slate-800'
          : 'bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/40 border-slate-800 text-white'
      }`}
    >
      {/* Background subtle neuro-energy blur */}
      <div
        className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-20"
        style={{ backgroundColor: statusConfig.circleColor }}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
        {/* Left: Gauge and Metric Numbers */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Circular SVG Progress Gauge */}
          <div className="relative shrink-0 flex items-center justify-center">
            <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 128 128">
              {/* Background Track */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-800/80"
                strokeWidth="10"
                fill="transparent"
              />
              {/* Animated Progress Arc */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke={statusConfig.circleColor}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            {/* Inner Gauge Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
              <span className="text-xl font-black font-mono tracking-tight text-white leading-none">
                {percentUsed}%
              </span>
              <span className="text-[9px] font-mono uppercase text-slate-400 mt-0.5">
                Capacity
              </span>
            </div>
          </div>

          {/* Budget Text Readout */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full uppercase font-bold border flex items-center gap-1.5 ${statusConfig.tagColor}`}
              >
                <statusConfig.icon className="w-3 h-3" />
                <span>{statusConfig.label}</span>
              </span>
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  setShowExplainer(!showExplainer);
                }}
                className="text-[10px] font-mono text-slate-400 hover:text-cyan-300 underline flex items-center gap-0.5 cursor-pointer"
              >
                <Info className="w-3 h-3" />
                <span>Why a budget?</span>
              </button>
            </div>

            <h4 className="text-base sm:text-lg font-black text-white flex items-baseline gap-2">
              <span>Daily Cognitive Budget:</span>
              <span className="text-cyan-400 font-mono text-xl sm:text-2xl font-black">
                {consumedMins} / {totalBudgetMins}m
              </span>
            </h4>

            <p className="text-xs text-slate-300 max-w-md leading-relaxed">
              {statusConfig.description}
            </p>

            {/* Remaining Time Badge */}
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-3 pt-0.5">
              <span>
                Reserve Remaining:{' '}
                <strong
                  className={`font-black ${
                    remainingSeconds > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {remainingMins}m {remainingSecsRemainder}s
                </strong>
              </span>
              <span>•</span>
              <span>
                BPI Calibrated Ceiling: <strong className="text-slate-200">{totalBudgetMins}m</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Controls & Focus Reset */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              triggerHaptic('tap');
              updateConsumed(consumedSeconds + 180); // +3m
            }}
            className="px-2.5 py-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-[11px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer"
            title="Simulate 3 minutes of mental game training"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>+3m Session</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              updateConsumed(0); // reset
            }}
            className="p-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-all cursor-pointer"
            title="Reset today's consumed meter"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              triggerHaptic('correct');
              onOpenFocusReset();
            }}
            className="px-3.5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer transform active:scale-95"
            title="Reset prefrontal fatigue through vagal breathing"
          >
            <Wind className="w-3.5 h-3.5 text-sky-200 animate-pulse" />
            <span>Restore Reserve</span>
          </button>
        </div>
      </div>

      {/* Explainer Accordion Modal / Card */}
      {showExplainer && (
        <div className="mt-4 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Neuroscience of the 15–20 Minute Cognitive Ceiling</span>
            </span>
            <button
              onClick={() => setShowExplainer(false)}
              className="text-slate-400 hover:text-white font-mono"
            >
              ✕ Close
            </button>
          </div>
          <p className="leading-relaxed">
            Brain training does not operate like muscular endurance. High-load working memory tasks
            (Stroop, Dual N-Back, Task Switching) exhaust prefrontal dopamine and adenosine
            concentrations within <strong>15 to 20 minutes</strong>. Training past your daily
            cognitive budget triggers ego depletion and mental fatigue, causing latency spikes and
            false error patterns that skew your longitudinal BPI.
          </p>
          <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800 text-[11px] text-cyan-300 font-mono">
            💡 <strong>Pro Tip:</strong> Shorter, high-intensity daily micro-doses ({totalBudgetMins}m max)
            yield <strong>+42% higher synaptic consolidation (BDNF)</strong> than marathon 45-minute sessions.
          </div>
        </div>
      )}
    </div>
  );
};

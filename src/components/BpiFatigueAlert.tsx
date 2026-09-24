import React, { useState } from 'react';
import {
  AlertTriangle,
  Wind,
  TrendingDown,
  ArrowRight,
  Activity,
  CheckCircle2,
  X,
  Sparkles,
  Info,
  Brain,
  Bell,
  Play
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import {
  identifyUnderperformingBrainRegion,
  sendProactiveBpiAlertNotification,
  areNotificationsEnabled,
  requestNotificationPermission,
  CognitiveTargetRecommendation
} from '../utils/notifications';

interface BpiFatigueAlertProps {
  currentBPI: number;
  sevenDayAverageBPI?: number;
  history?: Array<{ isCorrect: boolean; reactionTimeMs: number }>;
  levelScores?: Record<string, { score: number; accuracy: number; passed: boolean }>;
  onOpenFocusReset: () => void;
  onLaunchRecommendedGame?: (gameId: string) => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

export const BpiFatigueAlert: React.FC<BpiFatigueAlertProps> = ({
  currentBPI,
  sevenDayAverageBPI = 695,
  history = [],
  levelScores,
  onOpenFocusReset,
  onLaunchRecommendedGame,
  theme = 'neumorphic',
}) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [forceSimulatedDip, setForceSimulatedDip] = useState<boolean>(false);
  const [notificationSentMessage, setNotificationSentMessage] = useState<string | null>(null);

  // Determine if BPI has dipped below 7-day rolling average
  const effectiveBPI = forceSimulatedDip ? Math.min(currentBPI, sevenDayAverageBPI - 45) : currentBPI;
  const isBelowAverage = forceSimulatedDip || effectiveBPI < sevenDayAverageBPI;
  const delta = Math.abs(sevenDayAverageBPI - effectiveBPI);
  const percentDip = Math.abs(Math.round((delta / sevenDayAverageBPI) * 100));

  // Identify underperforming brain region and recommended game
  const analysis = identifyUnderperformingBrainRegion(
    effectiveBPI,
    sevenDayAverageBPI,
    history,
    levelScores
  );
  const { recommendation } = analysis;

  const handleSendProactiveNotification = async () => {
    triggerHaptic('tap');
    if (!areNotificationsEnabled()) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        setNotificationSentMessage('⚠️ Browser notification permission required');
        setTimeout(() => setNotificationSentMessage(null), 3500);
        return;
      }
    }

    const sent = sendProactiveBpiAlertNotification(recommendation, delta);
    if (sent) {
      setNotificationSentMessage(`✅ Sent push reminder: Target ${recommendation.gameTitle}!`);
      setTimeout(() => setNotificationSentMessage(null), 4000);
    } else {
      setNotificationSentMessage('⚠️ Could not send notification');
      setTimeout(() => setNotificationSentMessage(null), 3500);
    }
  };

  if (!isBelowAverage && !forceSimulatedDip) {
    // Subtle simulator trigger so developers / testers can inspect and test the proactive alert
    return (
      <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            7-Day Baseline: <strong className="text-white font-mono">{sevenDayAverageBPI} BPI</strong> · Current: <strong className="text-emerald-400 font-mono">{currentBPI} BPI</strong> (Optimal State)
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setForceSimulatedDip(true);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-1"
          >
            <TrendingDown className="w-3 h-3 text-amber-400" />
            <span>Simulate BPI Dip &amp; Test Alert</span>
          </button>
        </div>
      </div>
    );
  }

  if (isDismissed) return null;

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl border transition-all relative overflow-hidden shadow-xl animate-in fade-in duration-300 ${
        theme === 'highcontrast'
          ? 'bg-black border-4 border-yellow-400 text-white'
          : 'bg-gradient-to-r from-amber-950/50 via-slate-900/95 to-rose-950/50 border-amber-500/40 text-slate-200'
      }`}
    >
      {/* Background subtle warning glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        {/* Left Side: Alert Indicator & Details */}
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="p-1 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <TrendingDown className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-mono uppercase tracking-wider font-black text-amber-400">
              Cognitive Fatigue Alert · BPI Baseline Dip
            </span>
            <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.2 rounded-full font-bold">
              -{percentDip}% from 7-Day Baseline ({delta} BPI)
            </span>
          </div>

          <h4 className="text-sm sm:text-base font-black text-white">
            Current BPI ({effectiveBPI}) has dipped below baseline ({sevenDayAverageBPI})
          </h4>

          {/* Targeted Brain Region Card */}
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-amber-500/20 space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-base">{recommendation.icon}</span>
              <span className="text-amber-300 font-bold">Target Underperforming Region:</span>
              <span className="text-white font-black">{recommendation.regionName}</span>
            </div>
            <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
              <span>Circuit: <strong className="text-slate-300">{recommendation.circuitName}</strong></span>
              <span>Neurotransmitter: <strong className="text-cyan-400">{recommendation.neurotransmitter}</strong></span>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Neural firing speed and working memory latency suggest localized fatigue in your {recommendation.regionName}. Training <strong className="text-white">{recommendation.gameTitle}</strong> stimulates restorative plasticity.
          </p>

          {notificationSentMessage && (
            <div className="p-2 bg-blue-500/20 border border-blue-500/30 rounded-lg text-xs font-mono text-blue-300 font-bold animate-in fade-in duration-200">
              {notificationSentMessage}
            </div>
          )}
        </div>

        {/* Right Side: Quick Action & Controls */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2 shrink-0">
          {onLaunchRecommendedGame && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onLaunchRecommendedGame(recommendation.gameId);
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Launch {recommendation.gameTitle}</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={handleSendProactiveNotification}
              className="flex-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              title="Dispatches browser push reminder suggesting this targeted module"
            >
              <Bell className="w-3.5 h-3.5 text-amber-400" />
              <span>Send Proactive Alert</span>
            </button>

            <button
              onClick={() => {
                triggerHaptic('correct');
                onOpenFocusReset();
              }}
              className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1.5 cursor-pointer"
              title="Start guided breathwork to reset vagal tone"
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Focus Reset</span>
            </button>

            <button
              onClick={() => {
                triggerHaptic('tap');
                setIsDismissed(true);
              }}
              className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
              title="Dismiss Alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


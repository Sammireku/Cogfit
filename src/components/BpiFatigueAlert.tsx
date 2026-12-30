import React, { useState } from 'react';
import { Wind, TrendingDown, Activity, X, Bell, Play } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import {
  identifyUnderperformingBrainRegion,
  sendProactiveBpiAlertNotification,
  areNotificationsEnabled,
  requestNotificationPermission,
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
}) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [forceSimulatedDip, setForceSimulatedDip] = useState<boolean>(false);
  const [notificationSentMessage, setNotificationSentMessage] = useState<string | null>(null);

  const effectiveBPI = forceSimulatedDip ? Math.min(currentBPI, sevenDayAverageBPI - 45) : currentBPI;
  const isBelowAverage = forceSimulatedDip || effectiveBPI < sevenDayAverageBPI;
  const delta = Math.abs(sevenDayAverageBPI - effectiveBPI);
  const percentDip = Math.abs(Math.round((delta / sevenDayAverageBPI) * 100));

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
        setNotificationSentMessage('Browser notification permission required.');
        setTimeout(() => setNotificationSentMessage(null), 3500);
        return;
      }
    }

    const sent = sendProactiveBpiAlertNotification(recommendation, delta);
    if (sent) {
      setNotificationSentMessage(`Sent reminder: Target ${recommendation.gameTitle}`);
      setTimeout(() => setNotificationSentMessage(null), 4000);
    } else {
      setNotificationSentMessage('Could not send notification.');
      setTimeout(() => setNotificationSentMessage(null), 3500);
    }
  };

  if (!isBelowAverage && !forceSimulatedDip) {
    return (
      <div className="p-3.5 bg-white border border-[#E8E8F0] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#5C5B7A]">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>
            7-Day Baseline: <strong className="text-[#1E1B4B] tabular-nums">{sevenDayAverageBPI} BPI</strong>
            <span className="mx-1.5 text-[#C7C5E8]" aria-hidden="true">·</span>
            Current: <strong className="text-[#059669] tabular-nums">{Math.round(currentBPI)} BPI</strong> (Optimal)
          </span>
        </div>
        <button
          onClick={() => {
            triggerHaptic('tap');
            setForceSimulatedDip(true);
          }}
          className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] text-[11px] font-bold cursor-pointer transition-colors flex items-center gap-1 whitespace-nowrap"
        >
          <TrendingDown className="w-3.5 h-3.5" />
          <span>Test Dip Alert</span>
        </button>
      </div>
    );
  }

  if (isDismissed) return null;

  return (
    <div className="p-5 rounded-3xl bg-[#FFF2F0] border border-[#F97360]/25 text-[#1E1B4B] shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-extrabold text-[#9A3412] flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-[#F97360]" />
              <span>BPI Baseline Dip</span>
            </span>
            <span className="text-[#F4C2BA]" aria-hidden="true">·</span>
            <span className="font-bold text-[#F97360] tabular-nums">-{percentDip}% ({delta} BPI)</span>
          </div>

          <h4 className="text-base font-extrabold text-[#1E1B4B]">
            Current BPI ({Math.round(effectiveBPI)}) is below your 7-day average ({sevenDayAverageBPI})
          </h4>

          <p className="text-xs sm:text-sm text-[#5C5B7A] leading-relaxed">
            Recommended focus: <strong className="text-[#1E1B4B]">{recommendation.gameTitle}</strong> to refresh <strong className="text-[#1E1B4B]">{recommendation.regionName}</strong>.
          </p>

          {notificationSentMessage && (
            <div className="p-2.5 bg-white border border-[#E8E8F0] rounded-xl text-xs font-bold text-[#635BFF]">
              {notificationSentMessage}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2 shrink-0">
          {onLaunchRecommendedGame && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onLaunchRecommendedGame(recommendation.gameId);
              }}
              className="px-4 py-2.5 bg-[#F97360] hover:bg-[#EA614E] text-white font-bold text-xs rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play {recommendation.gameTitle}</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={handleSendProactiveNotification}
              className="flex-1 px-3 py-2 bg-white hover:bg-[#FAF9F5] border border-[#E8E8F0] text-[#1E1B4B] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Bell className="w-3.5 h-3.5 text-[#635BFF]" />
              <span>Remind Me</span>
            </button>

            <button
              onClick={() => {
                triggerHaptic('correct');
                onOpenFocusReset();
              }}
              className="px-3.5 py-2 bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46] font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              onClick={() => {
                triggerHaptic('tap');
                setIsDismissed(true);
              }}
              className="p-2 bg-white hover:bg-[#FAF9F5] border border-[#E8E8F0] text-[#7C7B99] hover:text-[#1E1B4B] rounded-xl cursor-pointer"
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

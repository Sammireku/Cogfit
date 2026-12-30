import React, { useState } from 'react';
import { Brain, Zap, ArrowRight, X } from 'lucide-react';
import { UserProfileAccount } from '../types/multiuser';
import { GameTrialResult } from '../types/godot';
import { generateAiCoachRecommendation, AiCoachRecommendation } from '../services/aiCoachService';
import { triggerHaptic } from '../utils/haptics';

interface AiCoachNotificationProps {
  profile?: UserProfileAccount | null;
  history?: GameTrialResult[];
  onLaunchChallenge: (gameType: string, stakeBpi: number) => void;
  onDismiss?: () => void;
}

export const AiCoachNotification: React.FC<AiCoachNotificationProps> = ({
  profile,
  history = [],
  onLaunchChallenge,
  onDismiss,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  const recommendation: AiCoachRecommendation = generateAiCoachRecommendation(profile, history);
  const { weakestDomain, coachingMessage, suggestedChallengeGameType, suggestedChallengeGameName, suggestedStakeBpi } = recommendation;

  if (isDismissed) return null;

  return (
    <div className="bg-white border border-[#E8E8F0] rounded-2xl p-4 sm:p-5 text-[#1E1B4B] shadow-sm relative my-2">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center shrink-0">
            <Brain className="w-5 h-5" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="font-bold text-[#635BFF]">Target Focus: {weakestDomain.domainName}</span>
              <span className="text-[#C7C5E8]" aria-hidden="true">·</span>
              <span className="text-[#5C5B7A] font-semibold tabular-nums">
                Accuracy {weakestDomain.accuracyPct}%
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#5C5B7A] leading-relaxed max-w-2xl">
              {coachingMessage}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 w-full sm:w-auto">
          {onDismiss && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                setIsDismissed(true);
                onDismiss();
              }}
              className="p-2 rounded-xl text-[#7C7B99] hover:text-[#1E1B4B] hover:bg-[#FAF9F5] transition-colors cursor-pointer"
              title="Dismiss Notification"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => {
              triggerHaptic('tap');
              onLaunchChallenge(suggestedChallengeGameType, suggestedStakeBpi);
            }}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold text-xs transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Train {suggestedChallengeGameName}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

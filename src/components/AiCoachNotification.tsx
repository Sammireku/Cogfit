import React, { useState } from 'react';
import { Sparkles, Brain, Zap, ArrowRight, ShieldAlert, X, Target, Award } from 'lucide-react';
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
    <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/40 rounded-3xl p-4 md:p-5 text-white shadow-xl relative overflow-hidden my-3 animate-in fade-in slide-in-from-top-2">
      {/* Background Accent Glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 shrink-0">
            <Brain className="w-6 h-6 animate-pulse" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase tracking-wider flex items-center gap-1">
                <Target className="w-3 h-3 text-amber-400" />
                <span>Target Focus: {weakestDomain.domainName}</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-300 font-bold">
                Accuracy: {weakestDomain.accuracyPct}%
              </span>
            </div>

            <p className="text-xs text-slate-200 leading-relaxed max-w-xl">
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
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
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
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Target Challenge ({suggestedChallengeGameName})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

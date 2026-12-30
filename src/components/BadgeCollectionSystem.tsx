import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Zap,
  Sparkles,
  Flame,
  Brain,
  Compass,
  CheckCircle2,
  Lock,
  Gift,
  Crown,
  Eye,
  Layers,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { UserProfileAccount } from '../types/multiuser';
import { GameTrialResult } from '../types/godot';
import { triggerHaptic } from '../utils/haptics';

export interface BadgeCollectionSystemProps {
  profile: UserProfileAccount;
  history?: GameTrialResult[];
  currentBpi?: number;
  currentTier?: number;
  onUpdateProfile: (updated: UserProfileAccount) => void;
  currentTheme?: string;
}

export interface MilestoneBadge {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  category: 'streak' | 'executive' | 'spatial' | 'speed' | 'memory' | 'reasoning' | 'circuit' | 'pioneer';
  domain: string;
  requirement: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  reward: {
    type: 'gems' | 'theme' | 'cosmetic';
    name: string;
    gemAmount?: number;
    desc: string;
  };
}

export const BadgeCollectionSystem: React.FC<BadgeCollectionSystemProps> = ({
  profile,
  history = [],
  currentBpi = 1150,
  currentTier = 2,
  onUpdateProfile,
  currentTheme = 'dark',
}) => {
  const isLightMode = currentTheme === 'playful' || currentTheme === 'highcontrast';
  const [selectedBadge, setSelectedBadge] = useState<MilestoneBadge | null>(null);
  const [claimToast, setClaimToast] = useState<string | null>(null);

  // Compute live user stats for badges
  const streak = profile.streakDays || 5;
  const levelScores = profile.levelScores || {};
  const gameProgress = profile.gameLevelProgress || {};

  // Executive Function Accuracy
  const stroopScore = levelScores['stroop'];
  const efAccuracy = stroopScore ? Math.round(stroopScore.accuracy * 100) : 88;

  // Spatial level max
  const spatialLevel = gameProgress['spatialorientation']?.currentLevel || 3;

  // Average reaction latency
  const validTrials = history.filter((h) => h.reactionTimeMs > 0);
  const avgLatency =
    validTrials.length > 0
      ? Math.round(validTrials.reduce((acc, t) => acc + t.reactionTimeMs, 0) / validTrials.length)
      : 380;

  // Working memory accuracy
  const memoryScore = levelScores['memory'] || levelScores['nback'];
  const memoryAccuracy = memoryScore ? Math.round(memoryScore.accuracy * 100) : 85;

  // Logic matrix count
  const matrixLevel = gameProgress['taskmatrix']?.currentLevel || 4;

  // Daily levels completed
  const dailyCleared = profile.unlockedTodayLevel ? Math.min(4, Math.max(0, profile.unlockedTodayLevel - 1)) : 2;

  // Assessment completed
  const hasCompletedAssessment = Boolean(profile.iqAssessment);

  const BADGES: MilestoneBadge[] = [
    {
      id: 'streak-10',
      title: '10-Day Streak',
      subtitle: 'Deca-Synaptic Momentum',
      icon: '🔥',
      category: 'streak',
      domain: 'Sustained Neuroplasticity',
      requirement: 'Train consistently for 10 consecutive days without streak decay.',
      currentValue: streak,
      targetValue: 10,
      unit: 'days',
      reward: {
        type: 'gems',
        name: 'Neon Emerald Avatar Halo',
        gemAmount: 150,
        desc: 'Exclusive luminous green avatar border and +150 Synaptic Gems.',
      },
    },
    {
      id: 'ef-elite',
      title: 'Elite EF Tier',
      subtitle: 'Frontal Cortex Commander',
      icon: '⚡',
      category: 'executive',
      domain: 'Executive Function (EF)',
      requirement: 'Attain ≥ 90% accuracy in Stroop / Task Switcher with Tier 2+ unlocked.',
      currentValue: efAccuracy,
      targetValue: 90,
      unit: '% acc',
      reward: {
        type: 'gems',
        name: 'Holographic dlPFC Brain Badge',
        gemAmount: 200,
        desc: 'Gold-plated Prefrontal Sigil badge and +200 Synaptic Gems.',
      },
    },
    {
      id: 'spatial-guru',
      title: 'Spatial Guru',
      subtitle: 'Dimensional Architect',
      icon: '📐',
      category: 'spatial',
      domain: 'Visuospatial (Gv)',
      requirement: 'Master 3D Mental Rotation or Spatial Grid up to Level 5.',
      currentValue: spatialLevel,
      targetValue: 5,
      unit: 'lvl',
      reward: {
        type: 'theme',
        name: 'Quantum Violet Cosmic Theme',
        gemAmount: 150,
        desc: 'Unlocks the celestial deep-violet interface theme and +150 Synaptic Gems.',
      },
    },
    {
      id: 'speed-demon',
      title: 'Hyper-Speed Synapse',
      subtitle: 'Saccadic Flash Velocity',
      icon: '👁️',
      category: 'speed',
      domain: 'Processing Speed (Gs)',
      requirement: 'Achieve sub-360ms average reaction velocity in visual discrimination.',
      currentValue: Math.max(0, 500 - avgLatency),
      targetValue: 140, // 500 - 360 = 140
      unit: 'speed index',
      reward: {
        type: 'gems',
        name: 'Amber Lightning Sparkle Effect',
        gemAmount: 100,
        desc: 'Dynamic amber spark animation on correct trials and +100 Synaptic Gems.',
      },
    },
    {
      id: 'memory-architect',
      title: 'Memory Architect',
      subtitle: 'Buffer Fortress',
      icon: '🧠',
      category: 'memory',
      domain: 'Working Memory (WMC)',
      requirement: 'Maintain ≥ 85% sequence retention across Dual N-Back or Grid Matrix.',
      currentValue: memoryAccuracy,
      targetValue: 85,
      unit: '% acc',
      reward: {
        type: 'gems',
        name: 'Synaptic Vault Crest',
        gemAmount: 200,
        desc: 'Permanent double-XP booster on memory trials and +200 Synaptic Gems.',
      },
    },
    {
      id: 'logic-master',
      title: 'Logic Gate Master',
      subtitle: 'Boolean Deduction Elite',
      icon: '🧩',
      category: 'reasoning',
      domain: 'Fluid Reasoning (Gf)',
      requirement: 'Advance to Level 4 or higher in the Logical Gate Matrix.',
      currentValue: matrixLevel,
      targetValue: 4,
      unit: 'lvl',
      reward: {
        type: 'gems',
        name: 'Cyber-Hexagon Border',
        gemAmount: 150,
        desc: 'Cyberpunk geometric avatar frame and +150 Synaptic Gems.',
      },
    },
    {
      id: 'circuit-finisher',
      title: 'Circuit Finisher',
      subtitle: 'Quadrant Master',
      icon: '👑',
      category: 'circuit',
      domain: 'Daily Regimen Discipline',
      requirement: 'Clear all 4 daily training circuit modules in a single session.',
      currentValue: dailyCleared,
      targetValue: 4,
      unit: 'levels',
      reward: {
        type: 'gems',
        name: 'Crown of Focus',
        gemAmount: 100,
        desc: 'Golden crown icon displayed on daily leaderboards and +100 Synaptic Gems.',
      },
    },
    {
      id: 'roadmap-pioneer',
      title: 'Cognitive Pioneer',
      subtitle: 'Baseline Calibrated',
      icon: '🧭',
      category: 'pioneer',
      domain: 'Clinical Assessment',
      requirement: 'Complete the initial cross-domain IQ & BPI onboarding calibration.',
      currentValue: hasCompletedAssessment ? 1 : 0,
      targetValue: 1,
      unit: 'complete',
      reward: {
        type: 'gems',
        name: 'Pioneer Digital Sigil',
        gemAmount: 100,
        desc: 'Official Cogfit Cognitive Pioneer seal of calibration and +100 Synaptic Gems.',
      },
    },
  ];

  const claimedBadges = new Set(profile.claimedBadgeRewards || []);
  const unlockedBadges = new Set(profile.unlockedBadges || []);

  const handleClaimReward = (badge: MilestoneBadge) => {
    triggerHaptic('correct');
    const isAlreadyClaimed = claimedBadges.has(badge.id);
    if (isAlreadyClaimed) return;

    const newClaimed = [...(profile.claimedBadgeRewards || []), badge.id];
    const newUnlocked = [...new Set([...(profile.unlockedBadges || []), badge.id])];
    const addedGems = badge.reward.gemAmount || 100;
    const currentGems = profile.neuroCurrency || 150;

    const updatedProfile: UserProfileAccount = {
      ...profile,
      neuroCurrency: currentGems + addedGems,
      claimedBadgeRewards: newClaimed,
      unlockedBadges: newUnlocked,
    };

    onUpdateProfile(updatedProfile);
    setClaimToast(`🎉 Claimed ${badge.reward.name}! (+${addedGems} Gems)`);
    setTimeout(() => setClaimToast(null), 3500);
  };

  const unlockedCount = BADGES.filter(
    (b) => b.currentValue >= b.targetValue || unlockedBadges.has(b.id)
  ).length;

  return (
    <div
      className={`rounded-3xl border transition-all duration-300 relative overflow-hidden p-5 md:p-6 ${
        isLightMode
          ? 'bg-white border-slate-200 shadow-xl text-slate-900'
          : 'bg-slate-900/90 border-slate-800/80 shadow-2xl backdrop-blur-xl text-slate-100'
      }`}
    >
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/25 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
                Milestone Badge Collection
                <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                  {unlockedCount} / {BADGES.length} Unlocked
                </span>
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Unlock exclusive digital rewards, avatar frames, and gem bounties through cognitive mastery
            </p>
          </div>
        </div>

        {/* Total Synaptic Gems Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-2xl">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="text-xs font-mono text-slate-400 font-bold">Vault:</span>
          <span className="text-sm font-black font-mono text-white">
            {profile.neuroCurrency || 150} 💎
          </span>
        </div>
      </div>

      {/* Claim Toast Notice */}
      <AnimatePresence>
        {claimToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl text-xs font-mono font-bold flex items-center gap-2 shadow-lg"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{claimToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 relative z-10">
        {BADGES.map((badge) => {
          const isEligible = badge.currentValue >= badge.targetValue || unlockedBadges.has(badge.id);
          const isClaimed = claimedBadges.has(badge.id);
          const pct = Math.min(100, Math.round((badge.currentValue / badge.targetValue) * 100));

          return (
            <motion.div
              key={badge.id}
              whileHover={{ y: -3, transition: { duration: 0.15 } }}
              onClick={() => setSelectedBadge(badge)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isEligible
                  ? 'bg-gradient-to-b from-slate-900/90 to-slate-950/95 border-amber-500/40 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-950/60 border-slate-800/80 opacity-75 hover:opacity-100'
              }`}
            >
              {/* Top Row: Icon & Status */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="relative">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-inner ${
                        isEligible
                          ? 'bg-gradient-to-tr from-amber-500/20 to-orange-500/20 border border-amber-400/40'
                          : 'bg-slate-900 border border-slate-800 grayscale'
                      }`}
                    >
                      <span>{badge.icon}</span>
                    </div>
                    {isEligible && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-slate-950">
                        <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                      </span>
                    )}
                  </div>

                  {isEligible ? (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                      Unlocked
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 flex items-center gap-1 font-bold">
                      <Lock className="w-2.5 h-2.5" />
                      <span>{pct}%</span>
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-white tracking-tight">{badge.title}</h4>
                <span className="text-[10px] font-mono text-cyan-400 block mb-1.5">{badge.subtitle}</span>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                  {badge.requirement}
                </p>
              </div>

              {/* Bottom Row: Progress & Reward */}
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Progress</span>
                    <span className="text-slate-300 font-bold">
                      {badge.currentValue} / {badge.targetValue} {badge.unit}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isEligible ? 'bg-gradient-to-r from-amber-400 to-emerald-400' : 'bg-cyan-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Reward Action */}
                <div className="flex items-center justify-between gap-1 pt-1">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-amber-300 truncate">
                    <Gift className="w-3 h-3 shrink-0 text-amber-400" />
                    <span className="truncate">{badge.reward.name}</span>
                  </div>

                  {isEligible && !isClaimed && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClaimReward(badge);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 text-[10px] font-black font-mono uppercase tracking-wider shadow cursor-pointer whitespace-nowrap active:scale-95"
                    >
                      Claim
                    </button>
                  )}

                  {isClaimed && (
                    <span className="text-[9px] font-mono text-emerald-400 font-bold flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" /> Claimed
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Badge Detail Modal */}
      <AnimatePresence>
        {selectedBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-white shadow-2xl relative space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-3xl shadow-inner">
                  {selectedBadge.icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedBadge.title}</h3>
                  <span className="text-xs font-mono text-cyan-400 font-bold">{selectedBadge.subtitle}</span>
                  <span className="text-[11px] text-slate-400 block font-mono">{selectedBadge.domain}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
                  Milestone Criteria
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedBadge.requirement}</p>
                <div className="flex items-center justify-between text-xs font-mono pt-1 text-slate-400">
                  <span>Current Metric:</span>
                  <span className="font-bold text-cyan-300">
                    {selectedBadge.currentValue} / {selectedBadge.targetValue} {selectedBadge.unit}
                  </span>
                </div>
              </div>

              {/* Reward Dossier */}
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs font-mono">
                  <Gift className="w-4 h-4 text-amber-400" />
                  <span>Digital Reward Bounty</span>
                </div>
                <h4 className="text-sm font-black text-white">{selectedBadge.reward.name}</h4>
                <p className="text-xs text-slate-300">{selectedBadge.reward.desc}</p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                {selectedBadge.currentValue >= selectedBadge.targetValue &&
                !claimedBadges.has(selectedBadge.id) ? (
                  <button
                    onClick={() => {
                      handleClaimReward(selectedBadge);
                      setSelectedBadge(null);
                    }}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg active:scale-95 cursor-pointer"
                  >
                    Claim Digital Reward
                  </button>
                ) : null}

                <button
                  onClick={() => setSelectedBadge(null)}
                  className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs font-mono cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

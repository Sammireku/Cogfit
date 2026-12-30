import React, { useState } from 'react';
import {
  Users,
  Trophy,
  Flame,
  Target,
  Zap,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Brain,
  Award
} from 'lucide-react';
import { UserProfileAccount } from '../types/multiuser';
import { triggerHaptic } from '../utils/haptics';

interface FamilyCirclesDashboardProps {
  profiles: UserProfileAccount[];
  activeProfileId: string;
  onSwitchProfile: (profileId: string) => void;
  onOpenMultiUserModal?: () => void;
}

export const FamilyCirclesDashboard: React.FC<FamilyCirclesDashboardProps> = ({
  profiles,
  activeProfileId,
  onSwitchProfile,
  onOpenMultiUserModal,
}) => {
  // Aggregate Metrics
  const totalHouseholdBpi = profiles.reduce((sum, p) => sum + (p.bpi || 500), 0);
  const avgHouseholdBpi = Math.round(totalHouseholdBpi / Math.max(1, profiles.length));
  const maxHouseholdStreak = Math.max(...profiles.map((p) => p.streakDays || 0), 1);
  const totalCompletedLevels = profiles.reduce((sum, p) => sum + Object.keys(p.levelScores || {}).length, 0);

  // Shared Goals
  const sharedGoals = [
    {
      id: 'goal-1',
      title: 'Household 2,500 BPI Combined Pool',
      target: 2500,
      current: totalHouseholdBpi,
      rewardGems: 100,
      icon: '🧠',
    },
    {
      id: 'goal-2',
      title: 'Unified 7-Day Family Streak',
      target: 7,
      current: maxHouseholdStreak,
      rewardGems: 75,
      icon: '🔥',
    },
    {
      id: 'goal-3',
      title: 'Master 10 Total Daily Challenges',
      target: 10,
      current: totalCompletedLevels,
      rewardGems: 50,
      icon: '🎯',
    },
  ];

  return (
    <div className="space-y-6 text-white">
      {/* HEADER BANNER */}
      <div className="p-5 md:p-6 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 border border-indigo-800/60 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight text-white">Family Circles</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold uppercase">
                  Household Health
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Aggregate brain-health trends, generational synergies, and shared cognitive milestones
              </p>
            </div>
          </div>

          {onOpenMultiUserModal && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onOpenMultiUserModal();
              }}
              className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer self-start md:self-auto"
            >
              + Manage Family Profiles
            </button>
          )}
        </div>

        {/* TOP AGGREGATE KPI CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Household Pool
            </span>
            <span className="text-xl font-black text-cyan-400 font-mono mt-0.5 block">
              {totalHouseholdBpi.toLocaleString()} BPI
            </span>
            <span className="text-[9px] text-slate-400 font-mono">Avg: {avgHouseholdBpi} BPI/member</span>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Family Streak
            </span>
            <span className="text-xl font-black text-amber-400 font-mono mt-0.5 block flex items-center gap-1">
              <Flame className="w-5 h-5 fill-amber-400 text-amber-400" /> {maxHouseholdStreak} Days
            </span>
            <span className="text-[9px] text-slate-400 font-mono">Combined consistency</span>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Levels Cleared
            </span>
            <span className="text-xl font-black text-emerald-400 font-mono mt-0.5 block">
              {totalCompletedLevels} Tasks
            </span>
            <span className="text-[9px] text-slate-400 font-mono">Cross-profile progress</span>
          </div>

          <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
              Active Members
            </span>
            <span className="text-xl font-black text-purple-400 font-mono mt-0.5 block">
              {profiles.length} Profiles
            </span>
            <span className="text-[9px] text-slate-400 font-mono">Multi-generational</span>
          </div>
        </div>
      </div>

      {/* COMPARATIVE PERFORMANCE VIEWS */}
      <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Comparative Household Performance</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Comparative cognitive capacity across active family profile accounts
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {profiles.map((profile) => {
            const isActive = profile.id === activeProfileId;
            const bpiPct = Math.min(100, Math.round((profile.bpi / 1000) * 100));

            return (
              <div
                key={profile.id}
                onClick={() => {
                  triggerHaptic('tap');
                  onSwitchProfile(profile.id);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                  isActive
                    ? 'bg-gradient-to-b from-indigo-950/80 to-slate-900 border-cyan-400/80 shadow-xl shadow-cyan-950/30'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                {isActive && (
                  <span className="absolute top-2 right-2 text-[9px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 font-bold">
                    Active
                  </span>
                )}

                <div className="flex items-center gap-3 mb-3">
                  <div className="relative">
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name}
                      className="w-10 h-10 rounded-xl object-cover bg-slate-800 border border-slate-700"
                    />
                    <span className="absolute -bottom-1 -right-1 text-xs">
                      {profile.role === 'child' ? '👦' : profile.role === 'senior' ? '👵' : '🧑'}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white leading-tight">{profile.name}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {profile.ageBracket} · Tier {profile.tier}
                    </span>
                  </div>
                </div>

                {/* BPI Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">BPI Score</span>
                    <span className="font-bold text-cyan-400">{profile.bpi}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${bpiPct}%` }}
                    />
                  </div>
                </div>

                {/* Sub Stats */}
                <div className="grid grid-cols-2 gap-2 mt-3 text-[10px] font-mono pt-2 border-t border-slate-800/80">
                  <div className="bg-slate-950/60 p-1.5 rounded-lg border border-slate-850">
                    <span className="text-slate-500 block">Streak</span>
                    <span className="text-amber-400 font-bold">{profile.streakDays || 1} Days</span>
                  </div>
                  <div className="bg-slate-950/60 p-1.5 rounded-lg border border-slate-850">
                    <span className="text-slate-500 block">Unlocked</span>
                    <span className="text-emerald-400 font-bold">Lvl {profile.unlockedTodayLevel}/4</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SHARED HOUSEHOLD GOALS */}
      <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Target className="w-4 h-4 text-amber-400" />
              <span>Shared Household Cognitive Goals</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Cooperative targets unlocked through daily combined family gameplay
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {sharedGoals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
            const isCompleted = goal.current >= goal.target;

            return (
              <div key={goal.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{goal.icon}</span>
                    <h4 className="text-xs font-bold text-white leading-tight">{goal.title}</h4>
                  </div>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <span className="text-[10px] font-mono text-amber-400 font-bold">+{goal.rewardGems} Gems</span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400">Household Progress</span>
                    <span className="font-bold text-slate-200">
                      {goal.current} / {goal.target} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted
                          ? 'bg-emerald-400 shadow-md shadow-emerald-400/30'
                          : 'bg-gradient-to-r from-amber-400 to-orange-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

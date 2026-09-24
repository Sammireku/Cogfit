import React, { useEffect, useState, useMemo } from 'react';
import {
  Award,
  Trophy,
  RefreshCw,
  Crown,
  Users,
  Flame,
  Zap,
  TrendingUp,
  Filter,
  CheckCircle2,
  Medal,
  Sparkles
} from 'lucide-react';
import { getGlobalLeaderboard } from '../services/userService';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { triggerHaptic } from '../utils/haptics';

interface GlobalLeaderboardProps {
  currentBPI?: number;
  currentAgeBracket?: AgeBracketKey;
  activeProfileName?: string;
  activeProfilePhoto?: string;
  currentTheme?: 'playful' | 'neumorphic' | 'highcontrast';
}

interface LeaderboardEntry {
  rank: number;
  displayName: string;
  bpi: number;
  ageBracket: AgeBracketKey;
  superpower: string;
  streakDays: number;
  avatarUrl: string;
  isCurrentUser?: boolean;
  country: string;
}

// Diverse global seeded peer ranking dataset across all cohorts
const SEED_GLOBAL_DATA: LeaderboardEntry[] = [
  // 5-11 (Kids)
  {
    rank: 1,
    displayName: 'Aria (Kid Champ)',
    bpi: 885,
    ageBracket: '5-11',
    superpower: 'Visual Discrimination',
    streakDays: 14,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Aria',
    country: '🇨🇦',
  },
  {
    rank: 2,
    displayName: 'Lucas Swift',
    bpi: 840,
    ageBracket: '5-11',
    superpower: 'Speed Reaction',
    streakDays: 8,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Lucas',
    country: '🇬🇧',
  },
  {
    rank: 3,
    displayName: 'Mia Galaxy',
    bpi: 810,
    ageBracket: '5-11',
    superpower: 'Pattern Explorer',
    streakDays: 6,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Mia',
    country: '🇺🇸',
  },

  // 12-17 (Teens)
  {
    rank: 1,
    displayName: 'CyberNeuro_17',
    bpi: 940,
    ageBracket: '12-17',
    superpower: 'Rapid Task Switching',
    streakDays: 28,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Cyber',
    country: '🇯🇵',
  },
  {
    rank: 2,
    displayName: 'Alex_Vortex',
    bpi: 905,
    ageBracket: '12-17',
    superpower: 'Inhibitory Control',
    streakDays: 19,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
    country: '🇩🇪',
  },
  {
    rank: 3,
    displayName: 'Nova_Synapse',
    bpi: 875,
    ageBracket: '12-17',
    superpower: 'Dual N-Back Spatial',
    streakDays: 11,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Nova',
    country: '🇰🇷',
  },

  // 18-25 (Young Adults)
  {
    rank: 1,
    displayName: 'Marcus_Apex',
    bpi: 975,
    ageBracket: '18-25',
    superpower: 'Executive Processing',
    streakDays: 45,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Marcus',
    country: '🇺🇸',
  },
  {
    rank: 2,
    displayName: 'Elena_Cortex',
    bpi: 945,
    ageBracket: '18-25',
    superpower: 'Working Memory Span',
    streakDays: 31,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Elena',
    country: '🇪🇸',
  },
  {
    rank: 3,
    displayName: 'Kenji_Zero',
    bpi: 915,
    ageBracket: '18-25',
    superpower: 'Stroop Precision',
    streakDays: 22,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Kenji',
    country: '🇯🇵',
  },

  // 26-55 (Adults)
  {
    rank: 1,
    displayName: 'Dr. Sarah Vance',
    bpi: 965,
    ageBracket: '26-55',
    superpower: 'Cognitive Flexibility',
    streakDays: 62,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=SarahV',
    country: '🇬🇧',
  },
  {
    rank: 2,
    displayName: 'David_NeuroLead',
    bpi: 935,
    ageBracket: '26-55',
    superpower: 'Task Matrix Logic',
    streakDays: 39,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=David',
    country: '🇨🇦',
  },
  {
    rank: 3,
    displayName: 'Amara_Flow',
    bpi: 895,
    ageBracket: '26-55',
    superpower: 'Attention Endurance',
    streakDays: 24,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Amara',
    country: '🇳🇬',
  },
  {
    rank: 4,
    displayName: 'Oliver_Mind',
    bpi: 860,
    ageBracket: '26-55',
    superpower: 'Word Synapse Recall',
    streakDays: 17,
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver',
    country: '🇦🇺',
  },

  // 56+ (Seniors)
  {
    rank: 1,
    displayName: 'Professor Evelyn',
    bpi: 925,
    ageBracket: '56+',
    superpower: 'Crystal Intelligence',
    streakDays: 78,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Evelyn',
    country: '🇫🇷',
  },
  {
    rank: 2,
    displayName: 'Arthur_Sage',
    bpi: 885,
    ageBracket: '56+',
    superpower: 'Semantic Memory',
    streakDays: 44,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Arthur',
    country: '🇬🇧',
  },
  {
    rank: 3,
    displayName: 'Grace_Zen',
    bpi: 850,
    ageBracket: '56+',
    superpower: 'Spatial Orientation',
    streakDays: 29,
    avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=Grace',
    country: '🇺🇸',
  },
];

export const GlobalLeaderboard: React.FC<GlobalLeaderboardProps> = ({
  currentBPI = 680,
  currentAgeBracket = '26-55',
  activeProfileName = 'You (Current Athlete)',
  activeProfilePhoto,
  currentTheme = 'neumorphic',
}) => {
  const [selectedBracket, setSelectedBracket] = useState<AgeBracketKey | 'all'>('26-55');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'alltime'>('daily');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sync initial bracket selection to user's bracket
  useEffect(() => {
    if (currentAgeBracket) {
      setSelectedBracket(currentAgeBracket);
    }
  }, [currentAgeBracket]);

  const handleRefresh = () => {
    triggerHaptic('tap');
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Filter peers by selected bracket
  const filteredList = useMemo(() => {
    let list = SEED_GLOBAL_DATA;
    if (selectedBracket !== 'all') {
      list = list.filter((item) => item.ageBracket === selectedBracket);
    }

    // Insert current user in list
    const userEntry: LeaderboardEntry = {
      rank: 0,
      displayName: `${activeProfileName} (You)`,
      bpi: currentBPI,
      ageBracket: currentAgeBracket,
      superpower: 'Dynamic Neuro-Flow',
      streakDays: 4,
      avatarUrl: activeProfilePhoto || 'https://api.dicebear.com/7.x/bottts/svg?seed=You',
      isCurrentUser: true,
      country: '🌐',
    };

    const combined = [...list, userEntry].sort((a, b) => b.bpi - a.bpi);
    // Assign sorted ranks
    return combined.map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
  }, [selectedBracket, currentBPI, currentAgeBracket, activeProfileName, activeProfilePhoto]);

  // Current user's relative ranking
  const userRanking = filteredList.find((item) => item.isCurrentUser);
  const totalInBracket = filteredList.length;
  const percentile = userRanking
    ? Math.max(1, Math.round((userRanking.rank / totalInBracket) * 100))
    : 15;

  const top3 = filteredList.slice(0, 3);
  const remaining = filteredList.slice(3);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-6 shadow-2xl relative overflow-hidden">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Trophy className="w-5 h-5 text-amber-400 animate-pulse" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Global BPI Leaderboard</span>
              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase font-bold">
                Age-Matched Cohort
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Compare your Brain Performance Index against verified cognitive athletes in your developmental age group.
          </p>
        </div>

        {/* Timeframe Pill & Refresh */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-[11px] font-mono">
            {(['daily', 'weekly', 'alltime'] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  triggerHaptic('tap');
                  setTimeframe(t);
                }}
                className={`px-2.5 py-1 rounded-lg transition-all capitalize font-bold ${
                  timeframe === t ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t === 'alltime' ? 'All-Time' : t}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Refresh Leaderboard"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* User's Standout Highlight Card */}
      {userRanking && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-yellow-950/20 to-slate-900 border-2 border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-800 border-2 border-amber-400 shrink-0">
              <img
                src={userRanking.avatarUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black text-amber-400 uppercase tracking-wider bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/30">
                  ★ YOUR RANK: #{userRanking.rank}
                </span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">
                  (Top {percentile}% in Cohort)
                </span>
              </div>
              <h4 className="text-base font-bold text-white">{userRanking.displayName}</h4>
              <p className="text-xs text-slate-300">
                Cohort: <strong>{selectedBracket === 'all' ? 'All Ages' : `${selectedBracket} Years`}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">
                Your BPI Score
              </span>
              <span className="text-2xl font-black font-mono text-amber-400">
                {userRanking.bpi} <span className="text-xs font-normal text-slate-400">pts</span>
              </span>
            </div>
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1.5 font-mono text-xs font-bold text-orange-400">
              <Flame className="w-4 h-4 fill-orange-500" />
              <span>{userRanking.streakDays}d</span>
            </div>
          </div>
        </div>
      )}

      {/* Cohort Age Bracket Tabs */}
      <div className="space-y-2">
        <span className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider block">
          Filter by Age Bracket Cohort:
        </span>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setSelectedBracket('all');
            }}
            className={`py-2 px-1.5 rounded-xl text-center text-xs font-bold transition-all border ${
              selectedBracket === 'all'
                ? 'bg-amber-500/15 border-amber-400 text-amber-300 shadow font-black'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All Cohorts
          </button>

          {(Object.keys(AGE_BRACKETS) as AgeBracketKey[]).map((bracket) => {
            const isSelected = selectedBracket === bracket;
            const isUserBracket = currentAgeBracket === bracket;
            return (
              <button
                key={bracket}
                onClick={() => {
                  triggerHaptic('tap');
                  setSelectedBracket(bracket);
                }}
                className={`py-2 px-1 rounded-xl text-center transition-all border ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-400 text-amber-300 shadow font-black'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-[11px] block font-bold truncate">
                  {bracket} Yrs
                </span>
                {isUserBracket && (
                  <span className="text-[8px] font-mono text-cyan-400 block font-bold">
                    YOUR COHORT
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TOP 3 PODIUM DISPLAY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        {top3.map((entry, idx) => {
          const podiumConfig = [
            {
              border: 'border-amber-400 shadow-amber-400/20',
              badge: 'bg-amber-400 text-slate-950 font-black',
              medal: '🥇',
              title: 'Gold Champion',
            },
            {
              border: 'border-slate-300 shadow-slate-300/10',
              badge: 'bg-slate-300 text-slate-950 font-bold',
              medal: '🥈',
              title: 'Silver Contender',
            },
            {
              border: 'border-amber-700 shadow-amber-700/10',
              badge: 'bg-amber-700 text-white font-bold',
              medal: '🥉',
              title: 'Bronze Master',
            },
          ][idx] || {
            border: 'border-slate-800',
            badge: 'bg-slate-800 text-white',
            medal: '★',
            title: 'Top Rank',
          };

          return (
            <div
              key={entry.displayName}
              className={`p-4 rounded-2xl bg-slate-900/60 border-2 transition-all space-y-3 relative overflow-hidden ${
                podiumConfig.border
              } ${entry.isCurrentUser ? 'ring-2 ring-amber-400 bg-amber-950/20' : ''}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">{podiumConfig.medal}</span>
                <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${podiumConfig.badge}`}>
                  Rank #{entry.rank}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
                  <img src={entry.avatarUrl} alt={entry.displayName} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <h5 className="text-sm font-bold text-white truncate flex items-center gap-1">
                    <span>{entry.displayName}</span>
                    <span className="text-xs">{entry.country}</span>
                  </h5>
                  <span className="text-[10px] font-mono text-cyan-400 block truncate">
                    ⚡ {entry.superpower}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span className="font-mono font-black text-amber-400 text-sm">
                  {entry.bpi} <span className="text-[10px] font-normal text-slate-400">BPI</span>
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] text-orange-400">
                  <Flame className="w-3.5 h-3.5 fill-orange-500" />
                  <span>{entry.streakDays}d streak</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* REMAINING RANKINGS TABLE */}
      {remaining.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider block">
            Rankings #4+:
          </span>
          <div className="space-y-1.5 max-h-60 overflow-y-auto no-scrollbar">
            {remaining.map((entry) => (
              <div
                key={entry.displayName}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  entry.isCurrentUser
                    ? 'bg-amber-950/30 border-amber-400 shadow-md'
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-mono font-bold text-slate-400 w-6 text-center">
                    #{entry.rank}
                  </span>
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-800 shrink-0 border border-slate-700">
                    <img src={entry.avatarUrl} alt={entry.displayName} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white block truncate">
                      {entry.displayName} {entry.country}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 truncate block">
                      {entry.superpower}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-right">
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {entry.bpi} BPI
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[10px] text-orange-400">
                    <Flame className="w-3 h-3 fill-orange-500" />
                    <span>{entry.streakDays}d</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

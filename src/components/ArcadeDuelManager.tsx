import React, { useState, useEffect } from 'react';
import {
  Swords,
  Trophy,
  Zap,
  Users,
  Send,
  CheckCircle2,
  Clock,
  ArrowRight,
  Flame,
  RotateCcw,
  Sparkles,
  AlertCircle,
  Play,
  X,
  ShieldAlert
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfileAccount } from '../types/multiuser';
import { ArcadeDuel, DUEL_GAMES, DuelGameConfig } from '../types/duel';
import { sendArcadeDuelInvite } from '../utils/notifications';
import { triggerHaptic } from '../utils/haptics';

interface ArcadeDuelManagerProps {
  activeProfile: UserProfileAccount;
  profiles: UserProfileAccount[];
  onSwitchProfile: (profileId: string) => void;
  onLaunchGame: (gameId: ArcadeDuel['gameId']) => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

const STORAGE_KEY_DUELS = 'cogfit_arcade_duels';

const DEFAULT_SAMPLE_DUELS: ArcadeDuel[] = [
  {
    id: 'duel-sample-1',
    challengerId: 'profile-child-1',
    challengerName: 'Leo (Child)',
    challengerAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo',
    opponentId: 'profile-parent-1',
    opponentName: 'Sarah (Parent)',
    opponentAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah',
    gameId: 'stroop',
    gameTitle: 'Stroop Color Clash',
    targetScore: 840,
    targetAccuracy: 93,
    challengerScore: 840,
    opponentScore: null,
    opponentAccuracy: null,
    status: 'pending',
    winnerId: null,
    createdAt: Date.now() - 3600000 * 2,
  },
  {
    id: 'duel-sample-2',
    challengerId: 'profile-parent-1',
    challengerName: 'Sarah (Parent)',
    challengerAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah',
    opponentId: 'profile-child-1',
    opponentName: 'Leo (Child)',
    opponentAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo',
    gameId: 'speedmatch',
    gameTitle: 'Saccadic Speed Match',
    targetScore: 920,
    targetAccuracy: 96,
    challengerScore: 920,
    opponentScore: 960,
    opponentAccuracy: 98,
    status: 'completed',
    winnerId: 'profile-child-1',
    createdAt: Date.now() - 86400000,
    completedAt: Date.now() - 82000000,
  },
];

export const ArcadeDuelManager: React.FC<ArcadeDuelManagerProps> = ({
  activeProfile,
  profiles,
  onSwitchProfile,
  onLaunchGame,
  theme = 'neumorphic',
}) => {
  const [duels, setDuels] = useState<ArcadeDuel[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DUELS);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_SAMPLE_DUELS;
  });

  const [activeTab, setActiveTab] = useState<'pending' | 'new' | 'history'>('pending');
  const [selectedOpponentId, setSelectedOpponentId] = useState<string>('');
  const [selectedGameId, setSelectedGameId] = useState<ArcadeDuel['gameId']>('stroop');
  const [customTargetScore, setCustomTargetScore] = useState<number>(850);
  const [notificationDispatched, setNotificationDispatched] = useState<boolean>(false);
  const [activeDuelToPlay, setActiveDuelToPlay] = useState<ArcadeDuel | null>(null);
  const [duelRoundState, setDuelRoundState] = useState<{
    isPlaying: boolean;
    timeLeft: number;
    currentScore: number;
    correctCount: number;
    totalTrials: number;
  }>({
    isPlaying: false,
    timeLeft: 20,
    currentScore: 0,
    correctCount: 0,
    totalTrials: 0,
  });

  // Save duels to localStorage whenever changed
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DUELS, JSON.stringify(duels));
    } catch (e) {}
  }, [duels]);

  // Household opponents (other profiles)
  const availableOpponents = profiles.filter((p) => p.id !== activeProfile.id);

  // Set initial selected opponent if not set
  useEffect(() => {
    if (!selectedOpponentId && availableOpponents.length > 0) {
      setSelectedOpponentId(availableOpponents[0].id);
    }
  }, [availableOpponents, selectedOpponentId]);

  // Update target score recommendation when game changes
  useEffect(() => {
    const game = DUEL_GAMES.find((g) => g.id === selectedGameId);
    if (game) {
      // Use profile's level score if exists, else game default
      const profileScore = activeProfile.levelScores?.['1']?.score || game.defaultHighscore;
      setCustomTargetScore(Math.max(game.defaultHighscore, profileScore));
    }
  }, [selectedGameId, activeProfile]);

  // Duels where current profile is the challenged opponent and it's pending
  const incomingDuels = duels.filter(
    (d) => d.opponentId === activeProfile.id && d.status === 'pending'
  );

  // Duels sent by current profile that are pending
  const outgoingDuels = duels.filter(
    (d) => d.challengerId === activeProfile.id && d.status === 'pending'
  );

  // Completed duels involving current profile
  const completedDuels = duels.filter(
    (d) =>
      (d.opponentId === activeProfile.id || d.challengerId === activeProfile.id) &&
      d.status === 'completed'
  );

  // 1. Create a new duel challenge
  const handleInitiateDuel = () => {
    if (!selectedOpponentId) return;
    const opponent = profiles.find((p) => p.id === selectedOpponentId);
    if (!opponent) return;

    const game = DUEL_GAMES.find((g) => g.id === selectedGameId) || DUEL_GAMES[0];

    triggerHaptic('correct');

    const newDuel: ArcadeDuel = {
      id: `duel-${Date.now()}`,
      challengerId: activeProfile.id,
      challengerName: activeProfile.name,
      challengerAvatar: activeProfile.avatarUrl,
      opponentId: opponent.id,
      opponentName: opponent.name,
      opponentAvatar: opponent.avatarUrl,
      gameId: game.id,
      gameTitle: game.title,
      targetScore: customTargetScore,
      targetAccuracy: 90,
      challengerScore: customTargetScore,
      opponentScore: null,
      opponentAccuracy: null,
      status: 'pending',
      winnerId: null,
      createdAt: Date.now(),
    };

    setDuels((prev) => [newDuel, ...prev]);

    // Send native local push notification invite
    const sent = sendArcadeDuelInvite(
      activeProfile.name,
      opponent.name,
      game.title,
      customTargetScore
    );

    setNotificationDispatched(true);
    setTimeout(() => setNotificationDispatched(false), 5000);
    setActiveTab('pending');
  };

  // 2. Accept and start 1-round duel challenge
  const handleStartDuelRound = (duel: ArcadeDuel) => {
    triggerHaptic('tap');
    setActiveDuelToPlay(duel);
    setDuelRoundState({
      isPlaying: true,
      timeLeft: 15,
      currentScore: 0,
      correctCount: 0,
      totalTrials: 0,
    });
  };

  // Timer loop for active 1-round duel
  useEffect(() => {
    if (!duelRoundState.isPlaying) return;

    const interval = setInterval(() => {
      setDuelRoundState((prev) => {
        if (prev.timeLeft <= 1) {
          clearInterval(interval);
          finishDuelRound(prev.currentScore, prev.correctCount, prev.totalTrials);
          return { ...prev, timeLeft: 0, isPlaying: false };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [duelRoundState.isPlaying, activeDuelToPlay]);

  // Handle rapid tapping inside the 1-round duel round
  const handleDuelActionTap = (multiplier: number = 1) => {
    if (!duelRoundState.isPlaying) return;
    triggerHaptic('correct');
    const points = Math.round((70 + Math.floor(Math.random() * 45)) * multiplier);
    setDuelRoundState((prev) => ({
      ...prev,
      currentScore: prev.currentScore + points,
      correctCount: prev.correctCount + 1,
      totalTrials: prev.totalTrials + 1,
    }));
  };

  // Finish 1-round duel and evaluate winner
  const finishDuelRound = (finalScore: number, correct: number, total: number) => {
    if (!activeDuelToPlay) return;

    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
    const isWinner = finalScore >= activeDuelToPlay.targetScore;

    if (isWinner) {
      triggerHaptic('levelUp');
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } else {
      triggerHaptic('timeout');
    }

    const updatedDuels = duels.map((d) => {
      if (d.id === activeDuelToPlay.id) {
        return {
          ...d,
          opponentScore: finalScore,
          opponentAccuracy: accuracy,
          status: 'completed' as const,
          winnerId: isWinner ? d.opponentId : d.challengerId,
          completedAt: Date.now(),
        };
      }
      return d;
    });

    setDuels(updatedDuels);
  };

  // Decline duel
  const handleDeclineDuel = (duelId: string) => {
    triggerHaptic('tap');
    setDuels((prev) =>
      prev.map((d) => (d.id === duelId ? { ...d, status: 'declined' as const } : d))
    );
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-6 shadow-2xl relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-rose-500/20 border border-amber-500/30 text-amber-400">
              <Swords className="w-5 h-5 text-amber-400" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Household Arcade Duel</span>
              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase font-bold">
                1-Round Challenge
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Challenge another family profile to beat your high score. Sends local notifications straight to their device!
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 shrink-0">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setActiveTab('pending');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all relative cursor-pointer ${
              activeTab === 'pending'
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Active &amp; Invites</span>
            {incomingDuels.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px] font-mono font-bold animate-pulse">
                {incomingDuels.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              setActiveTab('new');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'new'
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>+ Challenge</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              setActiveTab('history');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>History</span>
          </button>
        </div>
      </div>

      {/* Local Notification Sent Confirmation Banner */}
      {notificationDispatched && (
        <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center justify-between text-xs text-emerald-300 animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Local Notification Dispatched!</strong> An invite has been sent to challenge your household member.
            </span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-500/20 px-2 py-0.5 rounded-full uppercase font-bold">
            Web Notification Active
          </span>
        </div>
      )}

      {/* TAB 1: PENDING & INCOMING CHALLENGES */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {/* Active Duel In-Progress Overlay/Modal */}
          {activeDuelToPlay && (
            <div className="p-5 bg-gradient-to-br from-amber-950/40 via-slate-900 to-rose-950/40 border-2 border-amber-500/50 rounded-2xl space-y-4 shadow-xl relative animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-400 animate-bounce" />
                  <span className="text-sm font-black text-white uppercase tracking-wider">
                    Live 1-Round Duel: {activeDuelToPlay.gameTitle}
                  </span>
                </div>
                <button
                  onClick={() => setActiveDuelToPlay(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800/80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Head-to-head match scoreboard */}
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">
                    Challenger Target
                  </span>
                  <div className="flex items-center justify-center gap-2">
                    <img
                      src={activeDuelToPlay.challengerAvatar}
                      alt={activeDuelToPlay.challengerName}
                      className="w-6 h-6 rounded-full border border-amber-400"
                    />
                    <span className="text-xs font-bold text-white truncate max-w-[100px]">
                      {activeDuelToPlay.challengerName}
                    </span>
                  </div>
                  <span className="text-lg font-black text-amber-400 font-mono block">
                    {activeDuelToPlay.targetScore} PTS
                  </span>
                </div>

                <div className="p-3 bg-slate-900/80 rounded-xl border border-amber-500/30 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-amber-300 block">
                    Your Score
                  </span>
                  <div className="flex items-center justify-center gap-2">
                    <img
                      src={activeProfile.avatarUrl}
                      alt={activeProfile.name}
                      className="w-6 h-6 rounded-full border border-rose-400"
                    />
                    <span className="text-xs font-bold text-white truncate max-w-[100px]">
                      {activeProfile.name}
                    </span>
                  </div>
                  <span className="text-lg font-black text-white font-mono block">
                    {duelRoundState.currentScore} PTS
                  </span>
                </div>
              </div>

              {/* Live countdown & progress bar */}
              {duelRoundState.isPlaying ? (
                <div className="space-y-3 py-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Sprint Timer:</span>
                    <span className="font-black text-amber-400 text-sm">
                      ⏱️ {duelRoundState.timeLeft}s remaining
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          (duelRoundState.currentScore / activeDuelToPlay.targetScore) * 100
                        )}%`,
                      }}
                    />
                  </div>

                  {/* Interactive Tap Challenge Button */}
                  <div className="pt-2 text-center space-y-2">
                    <button
                      onClick={() => handleDuelActionTap(1)}
                      className="w-full py-5 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl transition-all transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Zap className="w-5 h-5 fill-current" />
                      <span>TAP FAST TO ACCELERATE SYNAPSE! (+85 PTS)</span>
                    </button>
                    <p className="text-[11px] text-slate-400">
                      Rapidly engage your executive reflexes before the 15-second timer expires!
                    </p>
                  </div>
                </div>
              ) : (
                /* Round Results Celebration / Summary */
                <div className="text-center py-4 space-y-3">
                  {duelRoundState.currentScore >= activeDuelToPlay.targetScore ? (
                    <div className="space-y-1">
                      <span className="text-3xl">🏆</span>
                      <h4 className="text-lg font-black text-emerald-400">
                        VICTORY! You Beat The Challenger!
                      </h4>
                      <p className="text-xs text-slate-300">
                        You scored {duelRoundState.currentScore} PTS (+
                        {duelRoundState.currentScore - activeDuelToPlay.targetScore} over target).
                        Bragging rights secured!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <span className="text-3xl">⚔️</span>
                      <h4 className="text-lg font-black text-rose-400">
                        Challenger Defended Score!
                      </h4>
                      <p className="text-xs text-slate-300">
                        You achieved {duelRoundState.currentScore} PTS. Challenger remains champion
                        with {activeDuelToPlay.targetScore} PTS.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 justify-center pt-2">
                    <button
                      onClick={() => handleStartDuelRound(activeDuelToPlay)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retry Duel Round</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveDuelToPlay(null);
                        setActiveTab('history');
                      }}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold uppercase transition-all cursor-pointer"
                    >
                      Close &amp; View History
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Incoming Invites for Current Profile */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <Swords className="w-4 h-4 text-amber-400" />
              <span>Incoming Challenges For You ({incomingDuels.length})</span>
            </h4>

            {incomingDuels.length === 0 ? (
              <div className="p-6 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-center space-y-2">
                <span className="text-2xl">🛡️</span>
                <p className="text-xs font-bold text-slate-300">No pending duel invites</p>
                <p className="text-[11px] text-slate-500">
                  Switch to another household profile to issue a challenge, or initiate one below!
                </p>
                <button
                  onClick={() => setActiveTab('new')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-xl transition-all cursor-pointer uppercase mt-2 inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Issue New Duel Challenge</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {incomingDuels.map((duel) => (
                  <div
                    key={duel.id}
                    className="p-4 bg-slate-900 border-2 border-amber-500/40 rounded-2xl space-y-3 shadow-lg relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={duel.challengerAvatar}
                          alt={duel.challengerName}
                          className="w-9 h-9 rounded-full border-2 border-amber-400 bg-slate-800"
                        />
                        <div>
                          <span className="text-xs font-bold text-white block">
                            {duel.challengerName}
                          </span>
                          <span className="text-[10px] text-amber-400 font-mono">
                            Challenged you!
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
                        {duel.gameTitle}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">
                          Score To Beat
                        </span>
                        <span className="text-base font-black text-amber-400 font-mono">
                          {duel.targetScore} PTS
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">
                          Accuracy Target
                        </span>
                        <span className="text-xs font-bold text-slate-300 font-mono">
                          {duel.targetAccuracy}%+
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStartDuelRound(duel)}
                        className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 text-xs font-black rounded-xl uppercase transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Accept &amp; Play 1-Round</span>
                      </button>
                      <button
                        onClick={() => handleDeclineDuel(duel.id)}
                        className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                        title="Decline challenge"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Outgoing Challenges Sent by Current Profile */}
          {outgoingDuels.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider">
                Your Outgoing Challenges Awaiting Reply ({outgoingDuels.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {outgoingDuels.map((duel) => (
                  <div
                    key={duel.id}
                    className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={duel.opponentAvatar}
                        alt={duel.opponentName}
                        className="w-7 h-7 rounded-full border border-slate-700"
                      />
                      <div>
                        <span className="font-bold text-white block">{duel.opponentName}</span>
                        <span className="text-[10px] text-slate-400">
                          {duel.gameTitle} • Target: {duel.targetScore} pts
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full font-bold">
                      Awaiting Reply ⏳
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INITIATE NEW DUEL CHALLENGE */}
      {activeTab === 'new' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Step 1: Select Opponent */}
            <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-amber-400">
                  Step 1: Choose Household Opponent
                </span>
                <Users className="w-4 h-4 text-slate-500" />
              </div>

              {availableOpponents.length === 0 ? (
                <div className="p-4 bg-slate-950 rounded-xl text-xs text-slate-400 text-center">
                  Only 1 profile exists. Add a second family profile in the multi-user manager to duel!
                </div>
              ) : (
                <div className="space-y-2">
                  {availableOpponents.map((opp) => {
                    const isSelected = selectedOpponentId === opp.id;
                    return (
                      <button
                        key={opp.id}
                        onClick={() => {
                          triggerHaptic('tap');
                          setSelectedOpponentId(opp.id);
                        }}
                        className={`w-full p-3 rounded-xl border transition-all text-left flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500/60 shadow-md'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={opp.avatarUrl}
                            alt={opp.name}
                            className="w-8 h-8 rounded-full border border-slate-700"
                          />
                          <div>
                            <span className="text-xs font-bold text-white block">{opp.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              BPI: {opp.bpi} • {opp.role}
                            </span>
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Step 2: Select Game Module */}
            <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-amber-400">
                  Step 2: Choose Game Module
                </span>
                <Zap className="w-4 h-4 text-slate-500" />
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                {DUEL_GAMES.map((game) => {
                  const isSelected = selectedGameId === game.id;
                  return (
                    <button
                      key={game.id}
                      onClick={() => {
                        triggerHaptic('tap');
                        setSelectedGameId(game.id);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-500 text-white font-bold'
                          : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-bold block truncate">{game.title}</span>
                      <span className="text-[9px] font-mono opacity-60 block truncate">
                        {game.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 3: Target Score to Beat */}
          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold uppercase text-amber-400 block">
                  Step 3: Target Score To Beat
                </span>
                <span className="text-xs text-slate-400">
                  Set the challenge baseline your opponent must conquer in 1 round.
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={200}
                  max={3000}
                  step={50}
                  value={customTargetScore}
                  onChange={(e) => setCustomTargetScore(Number(e.target.value))}
                  className="w-28 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-center font-mono font-black text-amber-400 text-sm focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono font-bold text-slate-400">PTS</span>
              </div>
            </div>

            {/* Quick score selector chips */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <span className="text-[11px] text-slate-500">Quick presets:</span>
              {[600, 750, 900, 1100, 1400].map((score) => (
                <button
                  key={score}
                  onClick={() => {
                    triggerHaptic('tap');
                    setCustomTargetScore(score);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    customTargetScore === score
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {score} pts
                </button>
              ))}
            </div>
          </div>

          {/* Launch & Send Invite Button */}
          <button
            onClick={handleInitiateDuel}
            disabled={!selectedOpponentId}
            className="w-full py-4 bg-gradient-to-r from-amber-500 via-rose-500 to-amber-500 hover:from-amber-400 hover:to-rose-400 disabled:opacity-50 text-slate-950 font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl transition-all transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Send Duel Challenge &amp; Dispatch Local Notification</span>
          </button>
        </div>
      )}

      {/* TAB 3: DUEL HISTORY & HEAD-TO-HEAD TALLY */}
      {activeTab === 'history' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {completedDuels.length === 0 ? (
            <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-2xl text-center space-y-2">
              <span className="text-3xl">📜</span>
              <p className="text-xs font-bold text-slate-300">No completed duels yet</p>
              <p className="text-[11px] text-slate-500">
                Play an incoming challenge or send an invite to build your household rivalry record!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {completedDuels.map((duel) => {
                const isChallenger = duel.challengerId === activeProfile.id;
                const isWinner = duel.winnerId === activeProfile.id;

                return (
                  <div
                    key={duel.id}
                    className={`p-4 rounded-2xl border transition-all space-y-3 ${
                      isWinner
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{isWinner ? '🏆' : '⚔️'}</span>
                        <div>
                          <span className="text-xs font-bold text-white block">
                            {duel.gameTitle}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(duel.completedAt || duel.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-mono uppercase font-black px-2.5 py-0.5 rounded-full ${
                          isWinner
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {isWinner ? 'Victory' : 'Defeat'}
                      </span>
                    </div>

                    {/* Head-to-head score comparison bar */}
                    <div className="grid grid-cols-2 gap-3 text-center pt-1">
                      <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block truncate">
                          {duel.challengerName} (Challenger)
                        </span>
                        <span className="text-sm font-black text-amber-400 font-mono">
                          {duel.challengerScore} PTS
                        </span>
                      </div>

                      <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 block truncate">
                          {duel.opponentName} (Opponent)
                        </span>
                        <span className="text-sm font-black text-rose-400 font-mono">
                          {duel.opponentScore || 0} PTS
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

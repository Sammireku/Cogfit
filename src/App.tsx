import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { StroopGameSimulator } from './components/StroopGameSimulator';
import { MemoryGridSimulator } from './components/MemoryGridSimulator';
import { DualNBackSimulator } from './components/DualNBackSimulator';
import { SpeedMatchSimulator } from './components/SpeedMatchSimulator';
import { KidsBrainZone } from './components/KidsBrainZone';
import { TaskSwitcherSimulator } from './components/TaskSwitcherSimulator';
import { TaskMatrixSimulator } from './components/TaskMatrixSimulator';
import { SpatialOrientationSimulator } from './components/SpatialOrientationSimulator';
import { WordSynapseSimulator } from './components/WordSynapseSimulator';
import { ParentChildCoopGame } from './components/ParentChildCoopGame';
import { MultiUserProfileModal } from './components/MultiUserProfileModal';
import { GameTrialResult, AgeBracketKey } from './types/godot';
import { AGE_BRACKETS } from './data/profiles';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardOverlay } from './components/DashboardOverlay';
import { TutorialOverlay } from './components/TutorialOverlay';
import { LevelUpCelebration } from './components/LevelUpCelebration';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useAuth } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { BrainRoadmap } from './components/BrainRoadmap';
import { BpiProgressionChart } from './components/BpiProgressionChart';
import { BpiHeatmap } from './components/BpiHeatmap';
import { BrainWellnessSuite } from './components/BrainWellnessSuite';
import { DailyStreakBadge } from './components/DailyStreakBadge';
import { SynapticBrain3D } from './components/SynapticBrain3D';
import { PeakCognitiveHoursForecast } from './components/PeakCognitiveHoursForecast';
import { GlobalLeaderboard } from './components/GlobalLeaderboard';
import { ArcadeDuelManager } from './components/ArcadeDuelManager';
import { BpiFatigueAlert } from './components/BpiFatigueAlert';
import { FocusResetMeditationModal } from './components/FocusResetMeditationModal';
import { checkAndTriggerDailyReminder, checkAndTriggerProactiveBpiReminder } from './utils/notifications';
import { binauralAudioEngine, getRecommendedWave } from './utils/audioEngine';
import { UserProfileAccount, PRESET_AVATARS } from './types/multiuser';
import { triggerHaptic } from './utils/haptics';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Layers,
  Sliders,
  CheckCircle2,
  Lock,
  ArrowRight,
  Play,
  Users,
  RefreshCw,
  Volume2,
  VolumeX,
  Eye,
  Award,
  Zap,
  Check,
  Flame,
  Clock,
  Trophy,
  Brain,
  Swords
} from 'lucide-react';

const DEFAULT_PROFILES: UserProfileAccount[] = [
  {
    id: 'profile-child-1',
    name: 'Leo (Child)',
    role: 'child',
    ageBracket: '5-11',
    avatarUrl: PRESET_AVATARS[1].url,
    avatarType: 'preset',
    bpi: 640,
    tier: 2,
    unlockedTodayLevel: 2,
    streakDays: 4,
    lastCompletedDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    levelScores: {
      '1': { score: 520, accuracy: 87, passed: true },
    },
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'profile-parent-1',
    name: 'Sarah (Parent)',
    role: 'parent',
    ageBracket: '26-55',
    avatarUrl: PRESET_AVATARS[2].url,
    avatarType: 'preset',
    bpi: 760,
    tier: 6,
    unlockedTodayLevel: 3,
    streakDays: 7,
    lastCompletedDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    levelScores: {
      '1': { score: 910, accuracy: 94, passed: true },
      '2': { score: 870, accuracy: 89, passed: true },
    },
    createdAt: Date.now() - 86400000 * 7,
  },
];

export default function App() {
  const { profile, progress } = useAuth();

  // Multi-User Profile Accounts & Uploaded Profile Photos
  const [profiles, setProfiles] = useState<UserProfileAccount[]>(() => {
    try {
      const saved = localStorage.getItem('cogfit_multiuser_profiles');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem('cogfit_active_profile_id') || 'profile-parent-1';
  });

  const [isMultiUserModalOpen, setIsMultiUserModalOpen] = useState(false);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Primary Game View State
  const [activeGame, setActiveGame] = useState<
    'stroop' | 'memory' | 'nback' | 'speedmatch' | 'taskswitcher' | 'taskmatrix' | 'spatialorientation' | 'wordsynapse' | 'kids' | 'coop'
  >('stroop');

  // Primary Tabbed Navigation System (Today, Roadmap, Arcade, Insights)
  const [activeAppTab, setActiveAppTab] = useState<'today' | 'roadmap' | 'arcade' | 'insights'>('today');

  // Multi-Theme Engine State (Playful, Neumorphic, High-Contrast)
  const [currentTheme, setCurrentTheme] = useState<'playful' | 'neumorphic' | 'highcontrast'>('neumorphic');

  // Inclusivity & Accessibility Overrides (ADHD Flow, Tremor Magnetic snaps, Dyscalculia shapes)
  const [adhdFlowState, setAdhdFlowState] = useState<boolean>(false);
  const [tremorSupport, setTremorSupport] = useState<boolean>(false);
  const [dyscalculiaShapes, setDyscalculiaShapes] = useState<boolean>(false);
  const [showQuickSettingsBar, setShowQuickSettingsBar] = useState<boolean>(true);

  // Fine-grained Age Bracket
  const [activeAgeBracket, setActiveAgeBracket] = useState<AgeBracketKey>(() => activeProfile?.ageBracket || '26-55');

  // User-selectable Game Difficulty levels (Easy, Intermediate, Difficult)
  const [difficultyLevel, setDifficultyLevel] = useState<'easy' | 'intermediate' | 'difficult'>('intermediate');

  // Insights Sub-Tab Filter System (All, 3D Brain, Peak Hours, Leaderboard, Analytics)
  const [insightsSubTab, setInsightsSubTab] = useState<'all' | '3dbrain' | 'peak' | 'leaderboard' | 'analytics'>('all');

  // Arcade Sub-Tab: Free-Play Games Library vs Household Arcade Duels
  const [arcadeSubTab, setArcadeSubTab] = useState<'games' | 'duels'>('games');

  // Focus Reset Guided Meditation Modal State
  const [isFocusResetModalOpen, setIsFocusResetModalOpen] = useState<boolean>(false);

  // Synaptic Firing Trigger State (maps game module to brain anatomical region)
  const [lastCompletedGame, setLastCompletedGame] = useState<{
    gameId: string;
    gameTitle?: string;
    score?: number;
    timestamp: number;
  } | null>(null);

  // Dashboard & Tutorial Overlay States
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [celebrateTierUp, setCelebrateTierUp] = useState<number | null>(null);

  // Shared state for engine statistics
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const cached = localStorage.getItem('cogfit_sound_enabled');
    return cached !== 'false';
  });
  const [bpi, setBpi] = useState<number>(() => activeProfile?.bpi || 650);
  const [tier, setTier] = useState<number>(() => activeProfile?.tier || 5);
  const [history, setHistory] = useState<GameTrialResult[]>([]);
  const [consecutiveSuccesses, setConsecutiveSuccesses] = useState<number>(0);
  const [consecutiveFailures, setConsecutiveFailures] = useState<number>(0);

  // Save profiles whenever updated
  const saveProfiles = (updated: UserProfileAccount[]) => {
    setProfiles(updated);
    localStorage.setItem('cogfit_multiuser_profiles', JSON.stringify(updated));
  };

  // Switch Active User
  const handleSelectProfile = (id: string) => {
    setActiveProfileId(id);
    localStorage.setItem('cogfit_active_profile_id', id);
    const selected = profiles.find((p) => p.id === id);
    if (selected) {
      setActiveAgeBracket(selected.ageBracket);
      setBpi(selected.bpi);
      setTier(selected.tier);
    }
  };

  // Upload/Update Profile Picture
  const handleUpdateActiveProfilePhoto = (newAvatarUrl: string) => {
    const updated = profiles.map((p) =>
      p.id === activeProfileId ? { ...p, avatarUrl: newAvatarUrl, avatarType: 'upload' as const } : p
    );
    saveProfiles(updated);
  };

  // Create New User Account
  const handleCreateProfile = (newAccountData: Omit<UserProfileAccount, 'id' | 'createdAt'>) => {
    const newProfile: UserProfileAccount = {
      ...newAccountData,
      id: `profile-${Date.now()}`,
      createdAt: Date.now(),
    };
    const updated = [...profiles, newProfile];
    saveProfiles(updated);
    handleSelectProfile(newProfile.id);
  };

  // Update unlocked levels in Today's task for current profile
  const handleCompleteTodayLevel = (levelNumber: number, score: number, accuracy: number) => {
    const passed = accuracy >= 50;
    const nextUnlocked = passed ? Math.max(activeProfile.unlockedTodayLevel, levelNumber + 1) : activeProfile.unlockedTodayLevel;
    const todayStr = new Date().toISOString().split('T')[0];

    // Map sequential daily levels to specific game modules to trigger synaptic firing
    const levelToGameMap: Record<number, string> = {
      1: 'stroop',
      2: 'taskswitcher',
      3: 'taskmatrix',
      4: 'coop',
    };

    if (passed) {
      setLastCompletedGame({
        gameId: levelToGameMap[levelNumber] || 'stroop',
        score,
        timestamp: Date.now(),
      });
    }

    const updated = profiles.map((p) => {
      if (p.id === activeProfileId) {
        const isFinishedAll4 = nextUnlocked > 4;
        const currentStreak = p.streakDays || 4;
        const alreadyUpdatedToday = p.lastCompletedDate === todayStr;
        const nextStreak = isFinishedAll4 && !alreadyUpdatedToday ? currentStreak + 1 : currentStreak;

        return {
          ...p,
          unlockedTodayLevel: nextUnlocked,
          streakDays: nextStreak,
          lastCompletedDate: isFinishedAll4 ? todayStr : p.lastCompletedDate,
          levelScores: {
            ...p.levelScores,
            [String(levelNumber)]: { score, accuracy, passed },
          },
        };
      }
      return p;
    });

    saveProfiles(updated);
  };

  // Sync profile from Auth context if saved
  useEffect(() => {
    if (progress) {
      setBpi(progress.brainPerformanceIndex);
      setTier(progress.currentDifficultyTier);
    }
    if (profile && profile.soundEnabled !== undefined) {
      setSoundEnabled(profile.soundEnabled);
    }
  }, [progress, profile]);

  // Synchronize Binaural Audio waves to active game modules
  useEffect(() => {
    if (soundEnabled && activeAppTab === 'arcade') {
      const targetWave = getRecommendedWave(activeGame as any);
      binauralAudioEngine.start(targetWave);
    } else {
      binauralAudioEngine.stop();
    }
  }, [activeGame, soundEnabled, activeAppTab]);

  // Check and trigger daily reminder Web Notification during peak hour if enabled,
  // and proactively monitor for declining BPI trends targeting underperforming regions
  useEffect(() => {
    checkAndTriggerDailyReminder(10);
    checkAndTriggerProactiveBpiReminder(bpi, 695, history, activeProfile?.levelScores);
  }, [bpi, activeProfileId]);

  // Shared trial recording logic matching GlobalStateManager.gd
  const handleRecordTrial = (isCorrect: boolean, latencyMs: number) => {
    const newTrial: GameTrialResult = {
      isCorrect,
      reactionTimeMs: latencyMs,
      timestamp: Date.now(),
    };

    const newHistory = [...history, newTrial].slice(-20);
    setHistory(newHistory);

    let nextSuccesses = consecutiveSuccesses;
    let nextFailures = consecutiveFailures;

    if (isCorrect) {
      nextSuccesses += 1;
      nextFailures = 0;
    } else {
      nextFailures += 1;
      nextSuccesses = 0;
    }

    setConsecutiveSuccesses(nextSuccesses);
    setConsecutiveFailures(nextFailures);

    let nextTier = tier;
    if (nextSuccesses >= 3 && nextTier < 10) {
      nextTier += 1;
      nextSuccesses = 0;
      setConsecutiveSuccesses(0);
      setCelebrateTierUp(nextTier);
      setLastCompletedGame({
        gameId: activeGame,
        score: Math.round(bpi),
        timestamp: Date.now(),
      });
    } else if (nextFailures >= 2 && nextTier > 1) {
      nextTier -= 1;
      nextFailures = 0;
      setConsecutiveFailures(0);
    }
    setTier(nextTier);

    const totalCorrect = newHistory.filter((h) => h.isCorrect).length;
    const accuracyPct = totalCorrect / newHistory.length;
    const avgLat = newHistory.reduce((acc, curr) => acc + curr.reactionTimeMs, 0) / newHistory.length;

    const accuracyScore = accuracyPct * 500;
    const speedScore = Math.max(0, Math.min(1, (2000 - avgLat) / 2000)) * 300;
    const difficultyScore = (nextTier / 10) * 200;

    const newBpi = Math.max(100, Math.min(1000, accuracyScore + speedScore + difficultyScore));
    setBpi(newBpi);
  };

  const unlockedTodayLevel = activeProfile?.unlockedTodayLevel || 1;

  return (
    <div
      className={`min-h-screen ${
        currentTheme === 'playful'
          ? 'bg-[#F0F9FF] text-slate-800'
          : currentTheme === 'highcontrast'
          ? 'bg-[#FAF9F6] text-black border-slate-950'
          : 'bg-[#090D16] text-[#F8FAFC]'
      } font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between transition-all duration-300 pb-20`}
    >
      {/* Onboarding Modal */}
      <OnboardingModal />

      {/* Connectivity indicator for offline PWA state */}
      <OfflineIndicator />

      {/* Interactive Level-Up Celebration Overlay */}
      <LevelUpCelebration
        isOpen={celebrateTierUp !== null}
        newTier={celebrateTierUp || 0}
        onClose={() => setCelebrateTierUp(null)}
        soundEnabled={soundEnabled}
      />

      {/* Interactive Session Tutorial Overlay */}
      <TutorialOverlay
        gameType={activeGame === 'memory' ? 'memory' : activeGame === 'nback' ? 'nback' : 'stroop'}
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Multi-User & Profile Picture Modal */}
      <MultiUserProfileModal
        isOpen={isMultiUserModalOpen}
        onClose={() => setIsMultiUserModalOpen(false)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onUpdateActiveProfilePhoto={handleUpdateActiveProfilePhoto}
      />

      {/* Focus Reset Guided Meditation Modal */}
      <FocusResetMeditationModal
        isOpen={isFocusResetModalOpen}
        onClose={() => setIsFocusResetModalOpen(false)}
        currentBPI={bpi}
        onCompleteReset={() => {
          setBpi((prev) => Math.min(1000, prev + 15));
        }}
      />

      {/* Top Header with Profile Picture & Options */}
      <Header
        activeGame={activeGame}
        setActiveGame={setActiveGame}
        activeAgeBracket={activeAgeBracket}
        setActiveAgeBracket={(bracket) => {
          setActiveAgeBracket(bracket);
          // Update active profile's bracket
          const updated = profiles.map((p) => (p.id === activeProfileId ? { ...p, ageBracket: bracket } : p));
          saveProfiles(updated);
        }}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        currentBPI={bpi}
        currentTheme={currentTheme}
        setCurrentTheme={setCurrentTheme}
        adhdFlowState={adhdFlowState}
        setAdhdFlowState={setAdhdFlowState}
        tremorSupport={tremorSupport}
        setTremorSupport={setTremorSupport}
        dyscalculiaShapes={dyscalculiaShapes}
        setDyscalculiaShapes={setDyscalculiaShapes}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        activeProfilePhoto={activeProfile?.avatarUrl}
        activeProfileName={activeProfile?.name}
        onOpenMultiUserModal={() => setIsMultiUserModalOpen(true)}
      />

      {/* ACCESSIBILITY & CONTROLS QUICK BAR: Guarantees UI options and ADHD checkboxes are ALWAYS displayed & accessible */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-2">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between flex-wrap gap-2 shadow-md">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[10px] font-mono text-pink-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              <span>Accessibility &amp; Flow:</span>
            </span>

            {/* Checkbox: ADHD Flow */}
            <label className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={adhdFlowState}
                onChange={(e) => {
                  triggerHaptic('tap');
                  setAdhdFlowState(e.target.checked);
                }}
                className="rounded border-slate-700 bg-slate-950 text-indigo-500 cursor-pointer h-3.5 w-3.5"
              />
              <span className="font-semibold text-[11px]">ADHD Flow</span>
            </label>

            {/* Checkbox: Tremor Support */}
            <label className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={tremorSupport}
                onChange={(e) => {
                  triggerHaptic('tap');
                  setTremorSupport(e.target.checked);
                }}
                className="rounded border-slate-700 bg-slate-950 text-indigo-500 cursor-pointer h-3.5 w-3.5"
              />
              <span className="font-semibold text-[11px]">Tremor Snap</span>
            </label>

            {/* Checkbox: Dyscalculia Shapes */}
            <label className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dyscalculiaShapes}
                onChange={(e) => {
                  triggerHaptic('tap');
                  setDyscalculiaShapes(e.target.checked);
                }}
                className="rounded border-slate-700 bg-slate-950 text-indigo-500 cursor-pointer h-3.5 w-3.5"
              />
              <span className="font-semibold text-[11px]">Dyscalculia Shapes</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick theme selector pills */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-[10px] font-mono">
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  setCurrentTheme('playful');
                }}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  currentTheme === 'playful' ? 'bg-pink-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Kids
              </button>
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  setCurrentTheme('neumorphic');
                }}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  currentTheme === 'neumorphic' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Adults
              </button>
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  setCurrentTheme('highcontrast');
                }}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  currentTheme === 'highcontrast' ? 'bg-yellow-400 text-black font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                Seniors
              </button>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={() => {
                triggerHaptic('tap');
                const nextVal = !soundEnabled;
                setSoundEnabled(nextVal);
                localStorage.setItem('cogfit_sound_enabled', String(nextVal));
              }}
              className="p-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl text-slate-300 hover:text-white cursor-pointer"
              title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Game Stage Container */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 flex flex-col justify-start transition-all ${
          currentTheme === 'playful'
            ? 'font-sans rounded-3xl bg-white border-2 border-sky-100 shadow-xl shadow-sky-100/25 text-slate-800'
            : currentTheme === 'highcontrast'
            ? 'font-mono border-4 border-slate-950 bg-white text-black rounded-none my-2 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)]'
            : 'font-sans'
        }`}
      >
        <AnimatePresence mode="wait">
          {/* TODAY TAB: 4-Level Progressive Daily Tasks */}
          {activeAppTab === 'today' && (
            <motion.div
              key="today"
              initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Header Banner */}
            <div
              className={`p-5 rounded-2xl border transition-all ${
                currentTheme === 'playful'
                  ? 'bg-gradient-to-br from-sky-100 to-amber-50 border-sky-200 text-slate-800'
                  : currentTheme === 'highcontrast'
                  ? 'border-4 border-slate-950 bg-yellow-400 text-black'
                  : 'bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-purple-950/40 border-blue-500/20 text-white'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full font-bold ${
                        currentTheme === 'highcontrast' ? 'bg-black text-yellow-400' : 'bg-blue-500/20 text-blue-300'
                      }`}
                    >
                      4-Level Daily Progression
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Player: <strong className="text-white">{activeProfile?.name}</strong>
                    </span>

                    {/* Daily Streaks Counter Badge */}
                    <DailyStreakBadge
                      streakDays={activeProfile?.streakDays || 5}
                      unlockedTodayLevel={unlockedTodayLevel}
                      lastCompletedDate={activeProfile?.lastCompletedDate}
                      theme={currentTheme}
                    />
                  </div>
                  <h3
                    className={`text-lg sm:text-xl font-black ${
                      currentTheme === 'playful' ? 'text-sky-800' : currentTheme === 'highcontrast' ? 'text-slate-950' : 'text-white'
                    }`}
                  >
                    Today’s Tasks (Levels 1 to 4)
                  </h3>
                  <p
                    className={`text-xs ${
                      currentTheme === 'playful' ? 'text-slate-600' : currentTheme === 'highcontrast' ? 'text-black font-semibold' : 'text-slate-300'
                    } leading-relaxed max-w-xl`}
                  >
                    Each level features 15 target challenges. Score at least 50% to pass and unlock the next level! If score is below half, retry to build neuroplasticity.
                  </p>
                </div>

                <button
                  onClick={() => {
                    triggerHaptic('tap');
                    setActiveAppTab('arcade');
                    // Pick the highest unlocked level to play
                    if (unlockedTodayLevel === 1) setActiveGame('stroop');
                    else if (unlockedTodayLevel === 2) setActiveGame('taskswitcher');
                    else if (unlockedTodayLevel === 3) setActiveGame('taskmatrix');
                    else setActiveGame('coop');
                  }}
                  className={`px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer shrink-0 ${
                    currentTheme === 'playful'
                      ? 'bg-sky-600 hover:bg-sky-500 text-white animate-bounce'
                      : currentTheme === 'highcontrast'
                      ? 'bg-black text-yellow-400 border-2 border-yellow-400'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white'
                  }`}
                >
                  Continue Level {Math.min(4, unlockedTodayLevel)} 🚀
                </button>
              </div>
            </div>

            {/* 4 LEVELS IN TODAY'S TASK */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h4
                  className={`font-bold text-sm uppercase tracking-wider font-mono ${
                    currentTheme === 'playful' ? 'text-sky-700' : currentTheme === 'highcontrast' ? 'text-black' : 'text-slate-300'
                  }`}
                >
                  Sequential Daily Levels (4 Tasks)
                </h4>
                <span className="text-[11px] font-mono text-indigo-400">
                  {unlockedTodayLevel > 4 ? 'All 4 Levels Completed! 🎉' : `Unlocked: Level ${unlockedTodayLevel} of 4`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* LEVEL 1: Stroop Focus */}
                <div
                  className={`p-4.5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    currentTheme === 'highcontrast'
                      ? 'border-4 border-slate-950 bg-white text-black'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase font-black text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Level 1 • Focus</span>
                      </span>
                      {activeProfile?.levelScores?.['1']?.passed && (
                        <span className="text-[10px] font-bold text-amber-400 font-mono">
                          {activeProfile.levelScores['1'].score} pts
                        </span>
                      )}
                    </div>

                    <h5 className="text-sm font-bold text-white">Stroop Interference</h5>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      15 fast ink-color discrimination trials. Establish attentional baseline.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setActiveAppTab('arcade');
                      setActiveGame('stroop');
                    }}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow cursor-pointer uppercase flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{activeProfile?.levelScores?.['1'] ? 'Replay Level 1' : 'Play Level 1'}</span>
                  </button>
                </div>

                {/* LEVEL 2: Task Switcher */}
                <div
                  className={`p-4.5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    unlockedTodayLevel >= 2
                      ? 'bg-slate-950 border-indigo-500/50 shadow-lg shadow-indigo-500/5'
                      : 'bg-slate-950/60 border-slate-850 opacity-60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono uppercase font-black flex items-center gap-1 ${
                        unlockedTodayLevel >= 2 ? 'text-indigo-400' : 'text-slate-500'
                      }`}>
                        {unlockedTodayLevel >= 2 ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Level 2 • Flexibility</span>
                      </span>
                      {activeProfile?.levelScores?.['2']?.passed && (
                        <span className="text-[10px] font-bold text-amber-400 font-mono">
                          {activeProfile.levelScores['2'].score} pts
                        </span>
                      )}
                    </div>

                    <h5 className="text-sm font-bold text-white">Task Switcher</h5>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      15 dynamic set-shifting trials with active countdown timer.
                    </p>
                  </div>

                  {unlockedTodayLevel >= 2 ? (
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setActiveAppTab('arcade');
                        setActiveGame('taskswitcher');
                      }}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-xl transition-all shadow cursor-pointer uppercase flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{activeProfile?.levelScores?.['2'] ? 'Replay Level 2' : 'Play Level 2 ➔'}</span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 bg-slate-900 border border-slate-800 text-slate-500 text-[11px] font-mono font-bold rounded-xl text-center uppercase">
                      🔒 Pass Level 1 (50%)
                    </div>
                  )}
                </div>

                {/* LEVEL 3: Task Matrix */}
                <div
                  className={`p-4.5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    unlockedTodayLevel >= 3
                      ? 'bg-slate-950 border-cyan-500/50 shadow-lg shadow-cyan-500/5'
                      : 'bg-slate-950/60 border-slate-850 opacity-60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono uppercase font-black flex items-center gap-1 ${
                        unlockedTodayLevel >= 3 ? 'text-cyan-400' : 'text-slate-500'
                      }`}>
                        {unlockedTodayLevel >= 3 ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Level 3 • Working Memory</span>
                      </span>
                      {activeProfile?.levelScores?.['3']?.passed && (
                        <span className="text-[10px] font-bold text-amber-400 font-mono">
                          {activeProfile.levelScores['3'].score} pts
                        </span>
                      )}
                    </div>

                    <h5 className="text-sm font-bold text-white">Task Matrix</h5>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Complex dual-task operation span interleaving logical gates.
                    </p>
                  </div>

                  {unlockedTodayLevel >= 3 ? (
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setActiveAppTab('arcade');
                        setActiveGame('taskmatrix');
                      }}
                      className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black rounded-xl transition-all shadow cursor-pointer uppercase flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{activeProfile?.levelScores?.['3'] ? 'Replay Level 3' : 'Play Level 3 ➔'}</span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 bg-slate-900 border border-slate-800 text-slate-500 text-[11px] font-mono font-bold rounded-xl text-center uppercase">
                      🔒 Pass Level 2 (50%)
                    </div>
                  )}
                </div>

                {/* LEVEL 4: Parent & Child Co-Op */}
                <div
                  className={`p-4.5 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    unlockedTodayLevel >= 4
                      ? 'bg-pink-950/20 border-pink-500/50 shadow-lg shadow-pink-500/10'
                      : 'bg-slate-950/60 border-slate-850 opacity-60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono uppercase font-black flex items-center gap-1 ${
                        unlockedTodayLevel >= 4 ? 'text-pink-400' : 'text-slate-500'
                      }`}>
                        {unlockedTodayLevel >= 4 ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        <span>Level 4 • Duo Co-Op 🤝</span>
                      </span>
                    </div>

                    <h5 className="text-sm font-bold text-white">Parent &amp; Child Duo Sync</h5>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Two-player cooperative brain challenge on one screen.
                    </p>
                  </div>

                  {unlockedTodayLevel >= 4 ? (
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setActiveAppTab('arcade');
                        setActiveGame('coop');
                      }}
                      className="w-full py-2.5 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-black rounded-xl transition-all shadow cursor-pointer uppercase flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Launch Co-Op ➔</span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 bg-slate-900 border border-slate-800 text-slate-500 text-[11px] font-mono font-bold rounded-xl text-center uppercase">
                      🔒 Pass Level 3 (50%)
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Micro-break Physical & Cognitive Wellness tip */}
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
              <span className="text-lg">🧘</span>
              <div className="space-y-0.5">
                <span className="font-bold text-white block">Micro-Break Neuro-Enhancement Tip:</span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  After finishing 15 questions, rest your gaze on an object 20 feet away for 20 seconds. This relaxes your ciliary eye muscles and resets cognitive fatigue.
                </p>
              </div>
            </div>
            </motion.div>
          )}

          {/* ROADMAP TAB: Lifespan Growth Progression Tree */}
          {activeAppTab === 'roadmap' && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <BrainRoadmap
                currentBPI={bpi}
                currentTier={tier}
                activeAgeBracket={activeAgeBracket}
                onSelectAgeBracket={(key) => {
                  setActiveAgeBracket(key);
                  const updated = profiles.map((p) => (p.id === activeProfileId ? { ...p, ageBracket: key } : p));
                  saveProfiles(updated);
                }}
                cognitiveIndex={profile?.cognitiveIndex || progress?.cognitiveIndex}
                activeProfileName={activeProfile?.name}
                onOpenMultiUserModal={() => setIsMultiUserModalOpen(true)}
              />
            </motion.div>
          )}

          {/* ARCADE TAB: Free-play game library & Household Arcade Duels */}
          {activeAppTab === 'arcade' && (
            <motion.div
              key="arcade"
              initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Top Switcher: Free-Play Modules vs Household Arcade Duels */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">Arcade Hub &amp; Duels</h3>
                <p className="text-xs text-slate-400">Launch any cognitive module or challenge household profiles to 1-round duels</p>
              </div>

              {/* Sub-tab Switcher */}
              <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 shrink-0">
                <button
                  onClick={() => {
                    triggerHaptic('tap');
                    setArcadeSubTab('games');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    arcadeSubTab === 'games'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🕹️ 9 Modules
                </button>
                <button
                  onClick={() => {
                    triggerHaptic('tap');
                    setArcadeSubTab('duels');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    arcadeSubTab === 'duels'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Arcade Duel ⚔️</span>
                </button>
              </div>
            </div>

            {/* DUELS VIEW */}
            {arcadeSubTab === 'duels' && (
              <ArcadeDuelManager
                activeProfile={activeProfile}
                profiles={profiles}
                onSwitchProfile={handleSelectProfile}
                onLaunchGame={(gameId) => {
                  setActiveGame(gameId as any);
                  setArcadeSubTab('games');
                }}
                theme={currentTheme}
              />
            )}

            {/* GAMES VIEW */}
            {arcadeSubTab === 'games' && (
              <>
                {/* Active module indicator */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs text-slate-400">Selected Module for Simulation:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full uppercase font-bold border border-blue-500/20">
                      {activeGame === 'coop' ? '🤝 PARENT-CHILD DUO' : `ACTIVE: ${activeGame.toUpperCase()}`}
                    </span>
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setArcadeSubTab('duels');
                      }}
                      className="px-2.5 py-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[10px] font-mono font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1"
                    >
                      <Swords className="w-3 h-3" />
                      <span>Challenge Family in this game</span>
                    </button>
                  </div>
                </div>

                {/* Parameter Selector HUD */}
            <div
              className={`p-4 rounded-xl border transition-all ${
                currentTheme === 'highcontrast' ? 'border-4 border-white bg-black' : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono text-blue-400 block uppercase font-bold">Rules &amp; Speed limit</span>
                  <span className="text-sm font-bold text-white">Difficulty Settings Controls</span>
                </div>
                {activeGame !== 'kids' && activeGame !== 'coop' && (
                  <div className="flex bg-slate-900/90 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
                    {(['easy', 'intermediate', 'difficult'] as const).map((lvl) => {
                      const isActive = difficultyLevel === lvl;
                      return (
                        <button
                          key={lvl}
                          onClick={() => {
                            triggerHaptic('tap');
                            setDifficultyLevel(lvl);
                          }}
                          className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                            isActive ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Active Simulation Playground Panel */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                currentTheme === 'highcontrast' ? 'border-4 border-white bg-black text-white' : 'bg-slate-950/40 border-slate-800/80'
              } flex flex-col justify-center min-h-[400px]`}
            >
              {/* NEW: Co-Op Game Simulator */}
              {activeGame === 'coop' && (
                <ParentChildCoopGame
                  soundEnabled={soundEnabled}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                />
              )}

              {activeGame === 'stroop' && (
                <StroopGameSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'memory' && (
                <MemoryGridSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'nback' && (
                <DualNBackSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'speedmatch' && (
                <SpeedMatchSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'taskswitcher' && (
                <TaskSwitcherSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'taskmatrix' && (
                <TaskMatrixSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'spatialorientation' && (
                <SpatialOrientationSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'wordsynapse' && (
                <WordSynapseSimulator
                  activeAgeBracket={activeAgeBracket}
                  difficultyLevel={difficultyLevel}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  currentTier={tier}
                  soundEnabled={soundEnabled}
                />
              )}

              {activeGame === 'kids' && (
                <KidsBrainZone
                  onRecordTrial={handleRecordTrial}
                  soundEnabled={soundEnabled}
                  currentBPI={bpi}
                />
              )}
            </div>
              </>
            )}
            </motion.div>
          )}

          {/* INSIGHTS TAB: Clinical Analytics, 3D Synaptic Brain, Peak Hours AI & Global Leaderboard */}
          {activeAppTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Visual Alert Component: BPI Fatigue Alert with Focus Reset Guide */}
              <BpiFatigueAlert
                currentBPI={bpi}
                sevenDayAverageBPI={695}
                history={history}
                levelScores={activeProfile?.levelScores}
                onOpenFocusReset={() => setIsFocusResetModalOpen(true)}
                onLaunchRecommendedGame={(gameId) => {
                  setActiveGame(gameId as any);
                  setActiveAppTab('arcade');
                  setArcadeSubTab('games');
                }}
                theme={currentTheme}
              />

              {/* Insights Sub-Navigation Filter Bar */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {[
                  { id: 'all', label: '🌟 All Insights' },
                  { id: '3dbrain', label: '🧠 3D Brain Model' },
                  { id: 'peak', label: '⏰ Circadian Peak AI' },
                  { id: 'leaderboard', label: '🏆 Global Leaderboard' },
                  { id: 'analytics', label: '📊 Clinical Suite' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      triggerHaptic('tap');
                      setInsightsSubTab(tab.id as any);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all border cursor-pointer ${
                      insightsSubTab === tab.id
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400 shadow-md'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* 1. 3D Synaptic Brain Model with Animated Firing Paths */}
              {(insightsSubTab === 'all' || insightsSubTab === '3dbrain') && (
                <SynapticBrain3D
                  currentBPI={bpi}
                  currentTier={tier}
                  unlockedTodayLevel={unlockedTodayLevel}
                  activeGame={activeGame}
                  theme={currentTheme}
                  lastCompletedGame={lastCompletedGame}
                />
              )}

              {/* 2. Circadian Peak Cognitive Function Prediction & Web Notifications */}
              {(insightsSubTab === 'all' || insightsSubTab === 'peak') && (
                <PeakCognitiveHoursForecast
                  history={history}
                  currentBPI={bpi}
                  activeProfileName={activeProfile?.name}
                />
              )}

              {/* 3. Global Cohort Leaderboard */}
              {(insightsSubTab === 'all' || insightsSubTab === 'leaderboard') && (
                <GlobalLeaderboard
                  currentBPI={bpi}
                  currentAgeBracket={activeAgeBracket}
                  activeProfileName={activeProfile?.name}
                  activeProfilePhoto={activeProfile?.avatarUrl}
                  currentTheme={currentTheme}
                />
              )}

              {/* 4. Feature Ecosystem Overview Suite */}
              {(insightsSubTab === 'all' || insightsSubTab === 'analytics') && (
                <>
                  <BrainWellnessSuite
                    currentTheme={currentTheme}
                    soundEnabled={soundEnabled}
                    history={history}
                    avgLatency={
                      history.length > 0
                        ? Math.round(history.reduce((acc, curr) => acc + curr.reactionTimeMs, 0) / history.length)
                        : 450
                    }
                  />

                  {/* BPI Longitudinal Progression Chart */}
                  <BpiProgressionChart currentBpi={bpi} />

                  {/* 30-Day Activity Heatmap */}
                  <BpiHeatmap bpi={bpi} />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Dynamic Theme Adaptive Sticky Bottom Navigation Bar */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 border-t shadow-[0_-8px_30px_rgba(0,0,0,0.15)] transition-all duration-300 ${
          currentTheme === 'playful'
            ? 'bg-white border-pink-100 p-2 pb-3'
            : currentTheme === 'highcontrast'
            ? 'bg-[#FFFDFA] border-t-4 border-slate-950 p-1.5'
            : 'bg-[#0b0f19]/95 backdrop-blur-md border-slate-800 p-2 pb-3'
        }`}
      >
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1 sm:gap-2">
          {(['today', 'roadmap', 'arcade', 'insights'] as const).map((tab) => {
            const isActive = activeAppTab === tab;
            const labels = {
              today: { label: 'Todays Task', emoji: '🗓️' },
              roadmap: { label: 'Growth Tree', emoji: '🗺️' },
              arcade: { label: 'Free Arcade', emoji: '🕹️' },
              insights: { label: 'Insights', emoji: '📈' },
            };
            const item = labels[tab];

            return (
              <motion.button
                key={tab}
                whileTap={{ scale: 0.93 }}
                onClick={() => {
                  triggerHaptic('tap');
                  setActiveAppTab(tab);
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all cursor-pointer text-center ${
                  isActive
                    ? currentTheme === 'playful'
                      ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-white shadow-md scale-105 font-black'
                      : currentTheme === 'highcontrast'
                      ? 'bg-yellow-400 text-black border-2 border-slate-950 font-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-cyan-600/15 text-cyan-400 border border-cyan-500/30 font-black shadow-inner'
                    : currentTheme === 'playful'
                    ? 'text-slate-500 hover:text-slate-800'
                    : currentTheme === 'highcontrast'
                    ? 'text-slate-950 hover:underline font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="text-sm sm:text-base mb-0.5">{item.emoji}</span>
                <span className="text-[9px] sm:text-[10px] font-bold tracking-tight block truncate w-full">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

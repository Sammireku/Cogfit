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
import { DailyCognitiveBudgetGauge } from './components/DailyCognitiveBudgetGauge';
import { GuidedFirstSessionModal } from './components/GuidedFirstSessionModal';
import { WhyThisGameModal } from './components/WhyThisGameModal';
import { SessionSummaryModal } from './components/SessionSummaryModal';
import { CognitiveWarmupModal } from './components/CognitiveWarmupModal';
import { IqSuiteDashboard } from './components/IqSuiteDashboard';
import { MatrixReasoning } from './games/MatrixReasoning';
import { SpatialGrid } from './games/SpatialGrid';
import { SymbolSearch } from './games/SymbolSearch';
import { StroopTask } from './games/StroopTask';
import { AuditoryPitchSimulator } from './components/AuditoryPitchSimulator';
import { InhibitionImpulseSimulator } from './components/InhibitionImpulseSimulator';
import { ComplexPatternSimulator } from './components/ComplexPatternSimulator';
import { ComprehensiveIqAssessmentModal } from './components/ComprehensiveIqAssessmentModal';
import { CognitivePulse } from './components/CognitivePulse';
import { WeeklyTrendAnalysis } from './components/WeeklyTrendAnalysis';
import { BadgeCollectionSystem } from './components/BadgeCollectionSystem';
import { ProgressiveGameLevelModal } from './components/ProgressiveGameLevelModal';
import { OnboardingAssessmentModal } from './components/OnboardingAssessmentModal';
import { GameScreenTutorialModal } from './components/GameScreenTutorialModal';
import { getUserGameLevelProgress } from './services/progressiveGameService';
import { backgroundSyncService } from './services/backgroundSyncService';
import { getBpiPlainLanguage } from './utils/bpiPlainLanguage';
import { checkAndTriggerDailyReminder, checkAndTriggerProactiveBpiReminder } from './utils/notifications';
import { binauralAudioEngine, getRecommendedWave } from './utils/audioEngine';
import { UserProfileAccount, PRESET_AVATARS } from './types/multiuser';
import { resolveThemePreset, resolveCohort } from './utils/themePresets';
import { CognitiveChallengeModal } from './components/CognitiveChallengeModal';
import { ThemeSettingsPanel } from './components/ThemeSettingsPanel';
import { AiCoachNotification } from './components/AiCoachNotification';
import { triggerHaptic } from './utils/haptics';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Layers,
  Sliders,
  CheckCircle2,
  Lock,
  ArrowRight,
  Activity,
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
  Swords,
  Share2,
  HelpCircle,
  ShieldCheck,
  Compass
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

export interface ArcadeGameMetadata {
  id: string;
  name: string;
  category: 'executive' | 'memory' | 'speed' | 'reasoning' | 'visuospatial' | 'social_junior';
  domain: string;
  icon: string;
  color: string;
  badge: string;
  region: string;
  metric: string;
  desc: string;
}

export const ALL_GAMES_CATALOG: ArcadeGameMetadata[] = [
  {
    id: 'stroop',
    name: 'Stroop Color Clash',
    category: 'executive',
    domain: 'Executive Function (EF)',
    icon: '⚡',
    color: '#00f5ff',
    badge: 'Inhibitory Control',
    region: 'dlPFC & Anterior Cingulate',
    metric: '< 390ms Latency',
    desc: 'Suppress conflicting word text and isolate chromatic ink pigments at high speed.',
  },
  {
    id: 'memory',
    name: 'Memory Grid Matrix',
    category: 'memory',
    domain: 'Working Memory (WMC)',
    icon: '🧠',
    color: '#10b981',
    badge: 'Visuospatial Span',
    region: 'Hippocampus & Medial Temporal',
    metric: 'Level 5 Span',
    desc: 'Encode, retain, and recall dynamic spatial flashing coordinates in an expanding grid.',
  },
  {
    id: 'nback',
    name: 'Dual N-Back Sprint',
    category: 'memory',
    domain: 'Working Memory (WMC)',
    icon: '🎯',
    color: '#d946ef',
    badge: 'Buffer Updating',
    region: 'Intraparietal Sulcus & dlPFC',
    metric: '2-Back Dual Span',
    desc: 'Simultaneously track auditory and visual cues N steps prior in a real-time memory buffer.',
  },
  {
    id: 'speedmatch',
    name: 'Saccadic Speed Match',
    category: 'speed',
    domain: 'Processing Speed (Gs)',
    icon: '👁️',
    color: '#f59e0b',
    badge: 'Visual Discrimination',
    region: 'Visual Cortex (V1/V2)',
    metric: '320ms Rapid Scan',
    desc: 'Ultra-fast feature extraction and rapid matching of changing geometric stimuli.',
  },
  {
    id: 'taskswitcher',
    name: 'Cognitive Task Switcher',
    category: 'executive',
    domain: 'Executive Function (EF)',
    icon: '🔄',
    color: '#38bdf8',
    badge: 'Cognitive Flexibility',
    region: 'Orbitofrontal & Inferior Frontal',
    metric: 'Zero Switch Cost',
    desc: 'Dynamic rule switching between shapes and numbers to train executive set-shifting.',
  },
  {
    id: 'taskmatrix',
    name: 'Logical Gate Matrix',
    category: 'reasoning',
    domain: 'Fluid Reasoning (Gf)',
    icon: '🧩',
    color: '#06b6d4',
    badge: 'Deductive Logic',
    region: 'Frontoparietal Network',
    metric: 'Tier 5 Matrix',
    desc: 'Interleave logic gates and boolean relations to deduce missing relational answers.',
  },
  {
    id: 'spatialorientation',
    name: 'Spatial 3D Orientation',
    category: 'visuospatial',
    domain: 'Visuospatial (Gv)',
    icon: '📐',
    color: '#a855f7',
    badge: '3D Mental Rotation',
    region: 'Superior Parietal & Precuneus',
    metric: '94% Angle Match',
    desc: 'Mentally rotate 3D wireframe angles to detect congruent angular coordinates.',
  },
  {
    id: 'wordsynapse',
    name: 'Word Synapse Sprint',
    category: 'executive',
    domain: 'Language & Executive',
    icon: '📖',
    color: '#10b981',
    badge: 'Semantic Retrieval',
    region: 'Wernicke & Broca Areas',
    metric: '14 Synapses/min',
    desc: 'Rapid lexical retrieval and phonological search under timed constraints.',
  },
  {
    id: 'matrixreasoning',
    name: "Raven's Progressive Matrix",
    category: 'reasoning',
    domain: 'Fluid Reasoning (Gf)',
    icon: '🔮',
    color: '#a855f7',
    badge: 'Clinical Gf Engine',
    region: 'Rostrolateral Prefrontal',
    metric: 'Beta +1.2 Pattern',
    desc: 'Procedurally generated nonverbal matrix patterns testing high-level abstract deduction.',
  },
  {
    id: 'spatialgrid',
    name: 'Adaptive Spatial Grid Span',
    category: 'memory',
    domain: 'Working Memory (WMC)',
    icon: '🌐',
    color: '#6366f1',
    badge: 'IRT Adaptive Span',
    region: 'Entorhinal & Parietal',
    metric: 'Dynamic IRT WMC',
    desc: '2PL IRT adaptive grid span that scales grid dimension based on user ability beta.',
  },
  {
    id: 'symbolsearch',
    name: 'Rapid Symbol Coding & Search',
    category: 'speed',
    domain: 'Processing Speed (Gs)',
    icon: '🔣',
    color: '#10b981',
    badge: 'Perceptual Coding',
    region: 'Striate Cortex & Motor Strip',
    metric: '480ms Translation',
    desc: 'High-speed digit-symbol substitution and visual target discrimination under pressure.',
  },
  {
    id: 'strooptask',
    name: 'Clinical Stroop Probe',
    category: 'executive',
    domain: 'Executive Function (EF)',
    icon: '🎯',
    color: '#06b6d4',
    badge: 'Interference Gating',
    region: 'Anterior Cingulate Axis',
    metric: 'Adaptive EF Probe',
    desc: 'Adaptive clinical psychometric probe evaluating microsecond conflict suppression.',
  },
  {
    id: 'coop',
    name: 'Parent-Child Duo Sync',
    category: 'social_junior',
    domain: 'Social & Inter-Brain',
    icon: '🤝',
    color: '#f43f5e',
    badge: 'Two-Player Co-Op',
    region: 'Cerebellar Hemispheres',
    metric: '98% Coupled Timing',
    desc: 'Dual-player simultaneous cooperative game on one screen for family synchrony.',
  },
  {
    id: 'kids',
    name: 'Junior Brain Zone',
    category: 'social_junior',
    domain: 'Junior Multi-Modal',
    icon: '🎈',
    color: '#ec4899',
    badge: 'Playful Cognition',
    region: 'Developing Sensorimotor',
    metric: 'Multimodal Fun',
    desc: 'Accessible, joyful multi-modal cognitive challenges designed for junior ages 6-12.',
  },
  {
    id: 'auditorypitch',
    name: 'Auditory Pitch Discrimination',
    category: 'speed',
    domain: 'Auditory Sensory Processing (Ga)',
    icon: '🎵',
    color: '#06b6d4',
    badge: 'Micro-Tonal Acuity',
    region: 'Superior Temporal Gyrus & Auditory Cortex (A1)',
    metric: 'Δf < 3.5Hz Threshold',
    desc: 'Distinguish micro-tonal frequency pitch variations and directional frequency shifts under auditory sensory masking.',
  },
  {
    id: 'inhibitionimpulse',
    name: 'Inhibition Impulse Control',
    category: 'executive',
    domain: 'Executive Function (EF)',
    icon: '🛑',
    color: '#ef4444',
    badge: 'Go / No-Go Gating',
    region: 'vlPFC & Subthalamic Nucleus',
    metric: 'Zero False-Alarm Commissions',
    desc: 'High-velocity Go/No-Go motor impulse suppression measuring prepotent response inhibition and latency control.',
  },
  {
    id: 'complexpattern',
    name: 'Complex Pattern Recognition',
    category: 'reasoning',
    domain: 'Fluid Reasoning (Gf)',
    icon: '🧬',
    color: '#8b5cf6',
    badge: 'Hierarchical Deduction',
    region: 'Rostrolateral Prefrontal & Parietal Axis',
    metric: 'Level 6 Matrix Span',
    desc: 'Multi-layered recursive visual matrix deduction interleaving shape, rotation, geometric symmetry, and count rules.',
  },
];

export default function App() {
  const { user, profile, progress } = useAuth();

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
    | 'stroop'
    | 'memory'
    | 'nback'
    | 'speedmatch'
    | 'taskswitcher'
    | 'taskmatrix'
    | 'spatialorientation'
    | 'wordsynapse'
    | 'kids'
    | 'coop'
    | 'matrixreasoning'
    | 'spatialgrid'
    | 'symbolsearch'
    | 'strooptask'
    | 'auditorypitch'
    | 'inhibitionimpulse'
    | 'complexpattern'
  >('stroop');

  // Primary Tabbed Navigation System (Today, Roadmap, Arcade, Insights, IQ Lab)
  const [activeAppTab, setActiveAppTab] = useState<'today' | 'roadmap' | 'arcade' | 'insights' | 'iq_suite'>('today');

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

  // Insights Sub-Tab Filter System (All, Badges, 3D Brain, Peak Hours, Leaderboard, Analytics)
  const [insightsSubTab, setInsightsSubTab] = useState<'all' | 'badges' | '3dbrain' | 'peak' | 'leaderboard' | 'analytics'>('all');

  // Progressive Game Level Selection Modal State
  const [isProgressiveLevelModalOpen, setIsProgressiveLevelModalOpen] = useState<boolean>(false);
  const [progressiveModalGame, setProgressiveModalGame] = useState<{ id: string; name: string; domain: string; icon: string } | null>(null);

  // Diagnostic Onboarding Assessment & Brain Roadmap Calibration Modal State
  const [isOnboardingAssessmentOpen, setIsOnboardingAssessmentOpen] = useState<boolean>(false);

  // Active Game Screen Tutorial & Brain Benefits Modal State
  const [isGameTutorialOpen, setIsGameTutorialOpen] = useState<boolean>(false);

  // Arcade Sub-Tab: Free-Play Games Library vs Household Arcade Duels
  const [arcadeSubTab, setArcadeSubTab] = useState<'games' | 'duels'>('games');
  const [gamesListFilter, setGamesListFilter] = useState<'all' | 'executive' | 'memory' | 'speed' | 'reasoning' | 'visuospatial' | 'social_junior'>('all');

  // Standardized Clinical IQ Assessment Modal State (Stanford-Binet, Raven, WISC, WAIS)
  const [isComprehensiveIqModalOpen, setIsComprehensiveIqModalOpen] = useState<boolean>(false);

  // Focus Reset Guided Meditation Modal State
  const [isFocusResetModalOpen, setIsFocusResetModalOpen] = useState<boolean>(false);

  // Guided First-Session Calibration Flow State
  const [isGuidedFirstSessionOpen, setIsGuidedFirstSessionOpen] = useState<boolean>(() => {
    return localStorage.getItem('cogfit_first_session_completed') !== 'true';
  });

  // Why This Game Neuroscience Modal State
  const [whyThisGameId, setWhyThisGameId] = useState<string | null>(null);

  // Export / Share Session Summary Card Modal State
  const [isSessionSummaryOpen, setIsSessionSummaryOpen] = useState<boolean>(false);

  // Cognitive Warmup Modal State
  const [isWarmupModalOpen, setIsWarmupModalOpen] = useState<boolean>(false);
  const [warmupCompletedTodayState, setWarmupCompletedTodayState] = useState<boolean>(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const activeId = localStorage.getItem('cogfit_active_profile_id') || 'profile-parent-1';
    return localStorage.getItem(`cogfit_warmup_completed_${activeId}_${todayStr}`) === 'true';
  });
  const [pendingGameLaunch, setPendingGameLaunch] = useState<{ tab: 'arcade' | 'today'; game: any } | null>(null);

  // Adaptive Difficulty Transparency Toast Message
  const [adaptiveReasonToast, setAdaptiveReasonToast] = useState<string | null>(null);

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
  const [isCognitiveChallengeModalOpen, setIsCognitiveChallengeModalOpen] = useState(false);
  const [cognitiveChallengeTargetGame, setCognitiveChallengeTargetGame] = useState<{ gameType: string; autoStart: boolean } | null>(null);
  const [celebrateTierUp, setCelebrateTierUp] = useState<number | null>(null);
  const [showShareToast, setShowShareToast] = useState(false);

  // Dynamic Theme Preset Resolution with Contrast & Font Scale Overrides
  const themePreset = resolveThemePreset(activeProfile, activeProfile?.customThemePrefs);

  const handleShareProgress = async () => {
    triggerHaptic('tap');
    const shareText =
      `🧠 Cogfit Brain Health Update for ${activeProfile?.name || 'Player'}!\n` +
      `• Current BPI Index: ${Math.round(bpi)} pts (Tier ${tier})\n` +
      `• Active Training Streak: ${activeProfile?.streakDays || 5} Days 🔥\n` +
      `• Daily Level Progression: ${Math.min(4, Math.max(0, unlockedTodayLevel - 1))}/4 Daily Tasks Cleared 🚀\n` +
      `• Neuro-Currency: ${activeProfile?.neuroCurrency || 150} Gems 💎\n\n` +
      `Track your cognitive fitness with Cogfit!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `🧠 Cogfit Brain Health Summary - ${activeProfile?.name || 'Player'}`,
          text: shareText,
          url: window.location.origin,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          navigator.clipboard?.writeText(shareText);
          setShowShareToast(true);
          setTimeout(() => setShowShareToast(false), 3000);
        }
      }
    } else {
      navigator.clipboard?.writeText(shareText);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 3000);
    }
  };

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
      const todayStr = new Date().toISOString().split('T')[0];
      setWarmupCompletedTodayState(localStorage.getItem(`cogfit_warmup_completed_${id}_${todayStr}`) === 'true');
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
    // Launch random game assessment with IQ test, baseline BPI calibration, and personalized roadmap
    setTimeout(() => {
      setIsOnboardingAssessmentOpen(true);
    }, 300);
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
  const handleRecordTrial = (isCorrect: boolean, latencyMs: number = 450) => {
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
      setAdaptiveReasonToast(`Bumped Up: Tier ${nextTier} unlocked! (3 consecutive correct streak ⚡)`);
      setTimeout(() => setAdaptiveReasonToast(null), 4000);
      setLastCompletedGame({
        gameId: activeGame,
        score: Math.round(bpi),
        timestamp: Date.now(),
      });
    } else if (nextFailures >= 2 && nextTier > 1) {
      nextTier -= 1;
      nextFailures = 0;
      setConsecutiveFailures(0);
      setAdaptiveReasonToast(`Calibrated Down: Tier ${nextTier} active (2 interference errors; protecting cognitive reserve 🛡️)`);
      setTimeout(() => setAdaptiveReasonToast(null), 4000);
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

    // Persist to Background Sync service (queues in local storage, registers Service Worker sync, and flushes to Firebase)
    const pointsEarned = Math.round(isCorrect ? Math.max(10, (1000 - latencyMs) / 10) : 0);
    backgroundSyncService
      .queueTrialResult({
        userId: user?.uid || 'guest_user',
        profileId: activeProfileId,
        gameType: activeGame,
        isCorrect,
        latencyMs,
        difficultyTier: nextTier,
        scoreEarned: pointsEarned,
        bpiAtTrial: Math.round(newBpi),
      })
      .catch((err) => console.debug('[App] Background sync queue error:', err));
  };

  const unlockedTodayLevel = activeProfile?.unlockedTodayLevel || 1;

  return (
    <div
      style={themePreset.styleOverrides}
      className={`min-h-screen ${themePreset.pageBgClass} font-sans selection:bg-blue-600 selection:text-white flex flex-col justify-between transition-all duration-300 pb-20`}
    >
      {/* Onboarding Modal */}
      <OnboardingModal />

      {/* Connectivity indicator for offline PWA state */}
      <OfflineIndicator />

      {/* Main Cognitive Dashboard Overlay */}
      <DashboardOverlay
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        activeAgeBracket={activeAgeBracket}
        bpi={bpi}
        tier={tier}
        history={history}
        onResetEngine={() => {
          setBpi(650);
          setTier(5);
          setHistory([]);
        }}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onOpenTutorial={() => setIsTutorialOpen(true)}
        onSignInClick={() => setIsAuthModalOpen(true)}
        profiles={profiles}
        activeProfileId={activeProfileId}
        onSwitchProfile={handleSelectProfile}
        onUpdateProfile={(updated) => {
          const newProfiles = profiles.map((p) => (p.id === updated.id ? updated : p));
          saveProfiles(newProfiles);
        }}
        onOpenMultiUserModal={() => setIsMultiUserModalOpen(true)}
        onOpenCognitiveChallenge={() => setIsCognitiveChallengeModalOpen(true)}
      />

      {/* Cognitive Challenge Staking & Neuro-Currency Store Modal */}
      {isCognitiveChallengeModalOpen && (
        <CognitiveChallengeModal
          activeProfile={activeProfile}
          initialGameType={cognitiveChallengeTargetGame?.gameType}
          initialAutoStart={cognitiveChallengeTargetGame?.autoStart}
          onUpdateProfile={(updated) => {
            const newProfiles = profiles.map((p) => (p.id === updated.id ? updated : p));
            saveProfiles(newProfiles);
          }}
          onClose={() => {
            setIsCognitiveChallengeModalOpen(false);
            setCognitiveChallengeTargetGame(null);
          }}
        />
      )}

      {/* Interactive Level-Up Celebration Overlay */}
      <LevelUpCelebration
        isOpen={celebrateTierUp !== null}
        newTier={celebrateTierUp || 0}
        onClose={() => setCelebrateTierUp(null)}
        soundEnabled={soundEnabled}
        lastPlayedGameId={activeGame}
        gameCatalog={ALL_GAMES_CATALOG}
      />

      {/* Progressive Game Level & Segment Selector Modal */}
      {isProgressiveLevelModalOpen && progressiveModalGame && (
        <ProgressiveGameLevelModal
          isOpen={isProgressiveLevelModalOpen}
          onClose={() => {
            setIsProgressiveLevelModalOpen(false);
            setProgressiveModalGame(null);
          }}
          gameId={progressiveModalGame.id}
          gameName={progressiveModalGame.name}
          domainName={progressiveModalGame.domain}
          gameIcon={progressiveModalGame.icon}
          profile={activeProfile}
          onSelectLevelToPlay={(levelNumber) => {
            setActiveGame(progressiveModalGame.id as any);
            setActiveAppTab('arcade');
            triggerHaptic('correct');
          }}
          theme={currentTheme}
        />
      )}

      {/* Diagnostic Onboarding Assessment & Brain Development Roadmap Calibration Modal */}
      {isOnboardingAssessmentOpen && (
        <OnboardingAssessmentModal
          isOpen={isOnboardingAssessmentOpen}
          onClose={() => setIsOnboardingAssessmentOpen(false)}
          profile={activeProfile}
          onCompleteAssessment={(updatedProfile, score, baselineBpi) => {
            const newProfiles = profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p));
            saveProfiles(newProfiles);
            setBpi(baselineBpi);
            setActiveAppTab('roadmap');
          }}
        />
      )}

      {/* Game Screen How to Play & Brain Benefits Tutorial Modal */}
      {isGameTutorialOpen && (
        <GameScreenTutorialModal
          isOpen={isGameTutorialOpen}
          onClose={() => setIsGameTutorialOpen(false)}
          gameId={activeGame}
          gameName={ALL_GAMES_CATALOG.find((g) => g.id === activeGame)?.name || activeGame.toUpperCase()}
          domainName={ALL_GAMES_CATALOG.find((g) => g.id === activeGame)?.domain || 'Cognitive Area'}
          gameIcon={ALL_GAMES_CATALOG.find((g) => g.id === activeGame)?.icon || '🎮'}
        />
      )}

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

      {/* Guided First-Session Calibration Flow Modal */}
      <GuidedFirstSessionModal
        isOpen={isGuidedFirstSessionOpen}
        onClose={() => {
          setIsGuidedFirstSessionOpen(false);
          localStorage.setItem('cogfit_first_session_completed', 'true');
        }}
        onCompleteSession={(calibratedBpi) => {
          setBpi(calibratedBpi);
          localStorage.setItem('cogfit_first_session_completed', 'true');
          setActiveAppTab('today');
        }}
        theme={currentTheme}
      />

      {/* Why This Game Neuroscience & Transfer Explanation Modal */}
      <WhyThisGameModal
        gameId={whyThisGameId}
        isOpen={whyThisGameId !== null}
        onClose={() => setWhyThisGameId(null)}
        theme={currentTheme}
      />

      {/* Export / Share Session Summary Performance Card */}
      <SessionSummaryModal
        isOpen={isSessionSummaryOpen}
        onClose={() => setIsSessionSummaryOpen(false)}
        playerName={activeProfile?.name}
        ageBracket={activeProfile?.ageBracket}
        currentBPI={Math.round(bpi)}
        tier={tier}
        streakDays={activeProfile?.streakDays || 5}
        unlockedTodayLevel={unlockedTodayLevel}
        theme={currentTheme}
      />

      {/* 2-Minute Cognitive Optokinetic Warmup Modal */}
      <CognitiveWarmupModal
        isOpen={isWarmupModalOpen}
        onClose={() => {
          setIsWarmupModalOpen(false);
          setPendingGameLaunch(null);
        }}
        onCompleteWarmup={() => {
          const todayStr = new Date().toISOString().split('T')[0];
          localStorage.setItem(`cogfit_warmup_completed_${activeProfileId}_${todayStr}`, 'true');
          setWarmupCompletedTodayState(true);
          setIsWarmupModalOpen(false);
          
          // Boost BPI slightly (+5 pts) as neuroplastic reward for daily ocular priming
          setBpi((prev) => Math.min(1000, prev + 5));

          // Run any deferred daily sequence game launches
          if (pendingGameLaunch) {
            setActiveAppTab(pendingGameLaunch.tab);
            setActiveGame(pendingGameLaunch.game);
            setPendingGameLaunch(null);
          }
        }}
        theme={currentTheme}
      />

      {/* Comprehensive Standardized Clinical IQ Assessment Modal */}
      <ComprehensiveIqAssessmentModal
        isOpen={isComprehensiveIqModalOpen}
        onClose={() => setIsComprehensiveIqModalOpen(false)}
        examineeName={activeProfile?.name || 'Examinee'}
        examineeAge={
          activeProfile?.role === 'child' ? 10 :
          activeProfile?.role === 'senior' ? 68 : 34
        }
        onReportGenerated={(report) => {
          // Sync FSIQ to BPI
          setBpi(Math.min(1000, Math.round(report.fullScaleIq * 6.5)));
        }}
        theme={currentTheme}
      />

      {/* Floating Adaptive Difficulty Transparency Notification Toast */}
      {adaptiveReasonToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-mono text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl border border-blue-400 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200">
          <Zap className="w-4 h-4 text-amber-300 animate-pulse" />
          <span>{adaptiveReasonToast}</span>
        </div>
      )}

      {/* Share Progress Toast Notification */}
      {showShareToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-mono text-xs font-bold px-4 py-2.5 rounded-2xl shadow-2xl border border-emerald-400 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200">
          <Share2 className="w-4 h-4 text-emerald-200" />
          <span>Progress summary copied to clipboard!</span>
        </div>
      )}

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

          {/* Cognitive Challenge & Neuro-Store Button */}
          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsCognitiveChallengeModalOpen(true);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-[11px] shadow-sm cursor-pointer"
          >
            <span>⚡ Cognitive Challenge</span>
            <span className="bg-slate-950 text-amber-300 font-mono px-1.5 py-0.2 rounded text-[10px]">
              {activeProfile.neuroCurrency ?? 150} 💎
            </span>
          </button>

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

      {/* AI Coach Weak Performance Domain Analysis Notification System */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 pt-2">
        <AiCoachNotification
          profile={activeProfile}
          history={history}
          onLaunchChallenge={(gameType, stakeBpi) => {
            setCognitiveChallengeTargetGame({ gameType, autoStart: true });
            setIsCognitiveChallengeModalOpen(true);
          }}
        />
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

                    {/* Cognitive Warmup Badge */}
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setIsWarmupModalOpen(true);
                      }}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 font-mono transition-all border ${
                        warmupCompletedTodayState
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20'
                          : 'text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20 animate-pulse'
                      }`}
                      title="Saccadic optokinetic eye-tracking warmup challenge"
                    >
                      {warmupCompletedTodayState ? '⚡ Warmup Done' : '⚠️ Warmup Pending'}
                    </button>
                  </div>
                  <h3
                    className={`text-lg sm:text-xl font-black ${
                      currentTheme === 'playful' ? 'text-sky-800' : currentTheme === 'highcontrast' ? 'text-slate-950' : 'text-white'
                    }`}
                  >
                    Daily Circuit • 4 Stages
                  </h3>
                  <p
                    className={`text-xs ${
                      currentTheme === 'playful' ? 'text-slate-600' : currentTheme === 'highcontrast' ? 'text-black font-semibold' : 'text-slate-300'
                    } leading-relaxed max-w-xl`}
                  >
                    Clear 15 challenges per stage (≥50% to advance). Earn Synaptic Gems and level up your BPI!
                  </p>

                  {/* Plain-Language BPI Human Translation Layer */}
                  {(() => {
                    const plain = getBpiPlainLanguage(bpi, 695);
                    return (
                      <div className="flex items-center gap-2 pt-1 flex-wrap text-xs">
                        <span className="text-base">{plain.statusEmoji}</span>
                        <span className="font-bold text-white font-mono">
                          BPI {Math.round(bpi)} ({plain.tierName}):
                        </span>
                        <span className="text-cyan-300 font-medium">"{plain.oneLiner}"</span>
                      </div>
                    );
                  })()}
                </div>

                {/* Circular Progress Bar for 4 Daily Levels */}
                <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-2xl shadow-xl shrink-0 self-start md:self-auto">
                  <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                    <svg className="w-14 h-14 -rotate-90 transform" viewBox="0 0 48 48">
                      {/* Background Circle */}
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        className="stroke-slate-800"
                        strokeWidth="4"
                        fill="transparent"
                      />
                      {/* Progress Fill */}
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        className="stroke-cyan-400 transition-all duration-700 ease-out"
                        strokeWidth="4"
                        strokeDasharray="125.66"
                        strokeDashoffset={
                          125.66 * (1 - Math.min(1, Math.max(0, unlockedTodayLevel - 1) / 4))
                        }
                        strokeLinecap="round"
                        fill="transparent"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-xs font-black font-mono text-cyan-300">
                        {Math.round((Math.min(4, Math.max(0, unlockedTodayLevel - 1)) / 4) * 100)}%
                      </span>
                    </div>
                  </div>
                  <div className="text-left space-y-0.5">
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">
                      Daily Completion
                    </span>
                    <span className="text-xs font-black text-white font-mono block">
                      {Math.min(4, Math.max(0, unlockedTodayLevel - 1))} / 4 Levels Cleared
                    </span>
                    <span className="text-[9px] text-cyan-400 font-mono font-bold block">
                      {unlockedTodayLevel > 4 ? '🎉 Goal Complete!' : `Level ${Math.min(4, unlockedTodayLevel)} Active`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setIsSessionSummaryOpen(true);
                    }}
                    className="px-3.5 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-700 text-slate-300 hover:text-white text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Export or print clinical performance report card"
                  >
                    <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden sm:inline">Export Card</span>
                  </button>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setIsGuidedFirstSessionOpen(true);
                    }}
                    className="px-3.5 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-cyan-500/40 text-cyan-300 hover:text-cyan-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    title="60-second guided single-game calibration onboarding"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span className="hidden sm:inline">Calibrate (60s)</span>
                  </button>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setIsWarmupModalOpen(true);
                    }}
                    className="px-3.5 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-emerald-500/30 text-emerald-300 hover:text-emerald-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    title="2-minute visual-motor cognitive warmup activity"
                  >
                    <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    <span className="hidden sm:inline">Warmup (2m)</span>
                  </button>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      // Pick target game based on unlocked today level
                      let targetGame: 'stroop' | 'taskswitcher' | 'taskmatrix' | 'coop' = 'stroop';
                      if (unlockedTodayLevel === 2) targetGame = 'taskswitcher';
                      else if (unlockedTodayLevel === 3) targetGame = 'taskmatrix';
                      else if (unlockedTodayLevel >= 4) targetGame = 'coop';

                      if (!warmupCompletedTodayState) {
                        setPendingGameLaunch({ tab: 'arcade', game: targetGame });
                        setIsWarmupModalOpen(true);
                        return;
                      }

                      setActiveAppTab('arcade');
                      setActiveGame(targetGame);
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
            </div>

            {/* Daily Cognitive Training Budget Gauge */}
            <DailyCognitiveBudgetGauge
              currentBPI={bpi}
              theme={currentTheme}
              onOpenFocusReset={() => setIsFocusResetModalOpen(true)}
            />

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

                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white">Stroop Interference</h5>
                      <button
                        onClick={() => setWhyThisGameId('stroop')}
                        className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono text-cyan-400 flex items-center gap-1 cursor-pointer"
                        title="Neuroscience paradigm & transfer skills"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Why?</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      15 fast ink-color discrimination trials. Establish attentional baseline.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      if (!warmupCompletedTodayState) {
                        setPendingGameLaunch({ tab: 'arcade', game: 'stroop' });
                        setIsWarmupModalOpen(true);
                        return;
                      }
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

                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white">Task Switcher</h5>
                      <button
                        onClick={() => setWhyThisGameId('taskswitcher')}
                        className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono text-cyan-400 flex items-center gap-1 cursor-pointer"
                        title="Neuroscience paradigm & transfer skills"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Why?</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      15 dynamic set-shifting trials with active countdown timer.
                    </p>
                  </div>

                  {unlockedTodayLevel >= 2 ? (
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        if (!warmupCompletedTodayState) {
                          setPendingGameLaunch({ tab: 'arcade', game: 'taskswitcher' });
                          setIsWarmupModalOpen(true);
                          return;
                        }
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

                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white">Task Matrix</h5>
                      <button
                        onClick={() => setWhyThisGameId('taskmatrix')}
                        className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono text-cyan-400 flex items-center gap-1 cursor-pointer"
                        title="Neuroscience paradigm & transfer skills"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Why?</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Complex dual-task operation span interleaving logical gates.
                    </p>
                  </div>

                  {unlockedTodayLevel >= 3 ? (
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        if (!warmupCompletedTodayState) {
                          setPendingGameLaunch({ tab: 'arcade', game: 'taskmatrix' });
                          setIsWarmupModalOpen(true);
                          return;
                        }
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

                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-bold text-white">Parent &amp; Child Duo Sync</h5>
                      <button
                        onClick={() => setWhyThisGameId('coop')}
                        className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono text-cyan-400 flex items-center gap-1 cursor-pointer"
                        title="Neuroscience paradigm & transfer skills"
                      >
                        <HelpCircle className="w-3 h-3" />
                        <span>Why?</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Two-player cooperative brain challenge on one screen.
                    </p>
                  </div>

                  {unlockedTodayLevel >= 4 ? (
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        if (!warmupCompletedTodayState) {
                          setPendingGameLaunch({ tab: 'arcade', game: 'coop' });
                          setIsWarmupModalOpen(true);
                          return;
                        }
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
              {/* Personalized Brain Development Roadmap & Growth Path Card */}
              <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-cyan-950/80 border border-indigo-500/40 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-3 rounded-2xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 shrink-0">
                      <Compass className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-bold">
                          Personalized Brain Development Path
                        </span>
                        {activeProfile?.iqAssessment ? (
                          <span className="text-[10px] font-mono text-cyan-300 font-bold">
                            Diagnostic IQ: {activeProfile.iqAssessment.score} • Calibrated BPI: {activeProfile.iqAssessment.bpi}
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-amber-300 font-bold">
                            Intake Assessment Pending
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white">
                        {activeProfile?.iqAssessment?.primaryFocus || 'Targeting Core Frontal-Striatal & Executive Foundations'}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                        Dynamic difficulty calibration across all 14 games rises sequentially through 4 segments and 12 levels to avoid repetitive plateaus and maximize individual neuroplastic transfer.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setIsOnboardingAssessmentOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 cursor-pointer shrink-0 transition-all active:scale-95 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{activeProfile?.iqAssessment ? 'Recalibrate IQ & Roadmap' : 'Take Diagnostic Intake Assessment'}</span>
                  </button>
                </div>
              </div>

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
                  🎮 All Games (14)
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
                {/* 14 COGNITIVE TRAINING GAMES LIST & FILTER CATALOG */}
                <div className="bg-slate-950 border border-slate-850 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="p-1 rounded-lg bg-blue-500/10 text-cyan-400 border border-blue-500/20 font-mono text-xs font-bold">
                          14 GAMES
                        </span>
                        <h4 className="text-base sm:text-lg font-black text-white">
                          Cognitive Training Modules Library
                        </h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Select any evidence-based game module below to train targeted cortical networks and measure real-time psychometrics.
                      </p>
                    </div>

                    {/* Currently selected game badge */}
                    <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 shrink-0 flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">Loaded:</span>
                      <span className="text-xs font-mono font-black text-cyan-400">
                        {ALL_GAMES_CATALOG.find((g) => g.id === activeGame)?.name || activeGame.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Domain Category Filter Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                    {[
                      { id: 'all', label: '🎮 All Games (14)' },
                      { id: 'executive', label: '⚡ Executive & Stroop (3)' },
                      { id: 'memory', label: '🧠 Working Memory (3)' },
                      { id: 'speed', label: '👁️ Processing Speed (2)' },
                      { id: 'reasoning', label: '🧩 Fluid Reasoning (2)' },
                      { id: 'visuospatial', label: '📐 Visuospatial (1)' },
                      { id: 'social_junior', label: '🤝 Duo & Junior (2)' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          triggerHaptic('tap');
                          setGamesListFilter(cat.id as any);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all border cursor-pointer ${
                          gamesListFilter === cat.id
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400 shadow-md'
                            : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* 14 Games Grid Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pt-2">
                    {ALL_GAMES_CATALOG.filter((g) => gamesListFilter === 'all' || g.category === gamesListFilter).map((game) => {
                      const isCurrent = activeGame === game.id;
                      return (
                        <div
                          key={game.id}
                          className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                            isCurrent
                              ? 'bg-slate-900/90 border-2 border-cyan-400 shadow-lg shadow-cyan-500/10'
                              : 'bg-slate-950/80 border-slate-850 hover:border-slate-700 hover:bg-slate-900/50'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className="text-[9px] font-mono px-2 py-0.5 rounded-md font-bold uppercase border"
                                style={{
                                  backgroundColor: `${game.color}15`,
                                  color: game.color,
                                  borderColor: `${game.color}35`,
                                }}
                              >
                                {game.badge}
                              </span>
                              <span className="text-[9px] font-mono text-emerald-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 shrink-0 font-semibold">
                                {game.metric}
                              </span>
                            </div>

                            <div className="flex items-start gap-2">
                              <span className="text-xl shrink-0 mt-0.5">{game.icon}</span>
                              <div>
                                <h5 className="text-sm font-black text-white leading-tight flex items-center gap-1.5">
                                  <span>{game.name}</span>
                                  {isCurrent && (
                                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                                  )}
                                </h5>
                                <span className="text-[10px] font-mono text-cyan-400/90 block mt-0.5">
                                  {game.domain}
                                </span>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                              {game.desc}
                            </p>

                            <div className="text-[9px] font-mono text-slate-500 flex items-center gap-1">
                              <span>Lobe:</span>
                              <span className="text-slate-300 font-bold">{game.region}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/60">
                            <button
                              onClick={() => {
                                triggerHaptic('tap');
                                setWhyThisGameId(game.id);
                              }}
                              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono text-slate-300 hover:text-white rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                              title="Neuroscience clinical paradigm & real-world transfer"
                            >
                              <HelpCircle className="w-3 h-3 text-cyan-400" />
                              <span>Why?</span>
                            </button>

                            <button
                              onClick={() => {
                                triggerHaptic('tap');
                                setProgressiveModalGame({
                                  id: game.id,
                                  name: game.name,
                                  domain: game.domain,
                                  icon: game.icon,
                                });
                                setIsProgressiveLevelModalOpen(true);
                              }}
                              className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 hover:text-white rounded-xl transition-all flex items-center gap-1 cursor-pointer font-bold"
                              title="Inspect progressive segments, difficulty levels, and rewards"
                            >
                              <Layers className="w-3 h-3 text-cyan-400" />
                              <span>Levels</span>
                            </button>

                            <button
                              onClick={() => {
                                triggerHaptic('correct');
                                setActiveGame(game.id as any);
                                const el = document.getElementById('simulation-playground');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className={`flex-1 py-1.5 px-3 rounded-xl font-mono text-[10px] uppercase font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow ${
                                isCurrent
                                  ? 'bg-cyan-500 text-slate-950 font-black shadow-cyan-500/25'
                                  : 'bg-blue-600 hover:bg-blue-500 text-white'
                              }`}
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>{isCurrent ? 'Active Now' : 'Play / Train'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div id="simulation-playground" />

                {/* Unified Game-Oriented Arcade HUD Console */}
                {(() => {
                  const currentGameMeta = ALL_GAMES_CATALOG.find((g) => g.id === activeGame) || {
                    id: activeGame,
                    name: activeGame.toUpperCase(),
                    domain: 'Cognitive Arena',
                    icon: '🎮',
                    badge: 'Active Module',
                  };
                  const gameProgress = getUserGameLevelProgress(activeProfile, activeGame);

                  return (
                    <div
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
                        currentTheme === 'highcontrast'
                          ? 'border-4 border-white bg-black'
                          : 'bg-slate-900/95 border-slate-800 shadow-xl'
                      } flex flex-col sm:flex-row items-center justify-between gap-3`}
                    >
                      {/* Left: Game Identity + Level Badge */}
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <span className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-xl shrink-0 shadow-inner">
                          {currentGameMeta.icon}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm sm:text-base font-black text-white tracking-tight">
                              {currentGameMeta.name}
                            </h4>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                              Lvl {gameProgress.maxUnlockedLevel}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 block">
                            {currentGameMeta.domain}
                          </span>
                        </div>
                      </div>

                      {/* Right: Difficulty, How to Play Tutorial, Levels & Duel */}
                      <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
                        {/* Difficulty Switcher */}
                        {activeGame !== 'kids' && activeGame !== 'coop' && (
                          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                            {(['easy', 'intermediate', 'difficult'] as const).map((lvl) => {
                              const isActive = difficultyLevel === lvl;
                              return (
                                <button
                                  key={lvl}
                                  onClick={() => {
                                    triggerHaptic('tap');
                                    setDifficultyLevel(lvl);
                                  }}
                                  className={`px-3 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                                    isActive
                                      ? 'bg-blue-600 text-white shadow'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  {lvl === 'intermediate' ? 'MED' : lvl.toUpperCase()}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* TUTORIAL & BRAIN BENEFITS ICON BUTTON */}
                        <button
                          onClick={() => {
                            triggerHaptic('tap');
                            setIsGameTutorialOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 hover:text-cyan-200 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow active:scale-95"
                          title="Game explanation, rules & brain benefits"
                        >
                          <HelpCircle className="w-4 h-4 text-cyan-400 animate-pulse" />
                          <span>How to Play</span>
                        </button>

                        {/* LEVELS PROGRESSION BUTTON */}
                        <button
                          onClick={() => {
                            triggerHaptic('tap');
                            setProgressiveModalGame({
                              id: currentGameMeta.id,
                              name: currentGameMeta.name,
                              domain: currentGameMeta.domain,
                              icon: currentGameMeta.icon,
                            });
                            setIsProgressiveLevelModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-mono font-bold transition-all flex items-center gap-1 cursor-pointer"
                          title="View 12 progressive game levels and rewards"
                        >
                          <Layers className="w-3.5 h-3.5 text-slate-400" />
                          <span>Levels</span>
                        </button>

                        {/* FAMILY DUEL BUTTON */}
                        <button
                          onClick={() => {
                            triggerHaptic('tap');
                            setArcadeSubTab('duels');
                          }}
                          className="p-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 transition-all cursor-pointer"
                          title="Challenge household profile to 1-round duel"
                        >
                          <Swords className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })()}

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

              {activeGame === 'matrixreasoning' && (
                <div className="space-y-4">
                  <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-purple-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🔮 Raven's Progressive Matrix Reasoning (Gf)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <MatrixReasoning
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'spatialgrid' && (
                <div className="space-y-4">
                  <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-indigo-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🌐 Adaptive Spatial Grid Span (WMC)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <SpatialGrid
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'symbolsearch' && (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🔣 Rapid Symbol Coding &amp; Search (Gs)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <SymbolSearch
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'strooptask' && (
                <div className="space-y-4">
                  <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🎯 Clinical Stroop Inhibition Probe (EF)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <StroopTask
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'auditorypitch' && (
                <div className="space-y-4">
                  <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🎵 Auditory Pitch Discrimination (Ga)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <AuditoryPitchSimulator
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={(isCorrect, latencyMs) => {
                      handleRecordTrial(isCorrect, latencyMs);
                    }}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                  />
                </div>
              )}

              {activeGame === 'inhibitionimpulse' && (
                <div className="space-y-4">
                  <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-red-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🛑 Inhibition Impulse Control (Go / No-Go EF)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <InhibitionImpulseSimulator
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={(isCorrect, latencyMs) => {
                      handleRecordTrial(isCorrect, latencyMs);
                    }}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                  />
                </div>
              )}

              {activeGame === 'complexpattern' && (
                <div className="space-y-4">
                  <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-2xl flex items-center justify-between text-xs font-mono">
                    <span className="text-purple-300 font-bold uppercase flex items-center gap-1.5">
                      <span>🧬 Complex Pattern Recognition (Fluid Reasoning Gf)</span>
                    </span>
                    <span className="text-slate-400">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <ComplexPatternSimulator
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={(isCorrect, latencyMs) => {
                      handleRecordTrial(isCorrect, latencyMs);
                    }}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                  />
                </div>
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

              {/* Insights Sub-Navigation Filter Bar with Web Share API Button */}
              <div className="flex items-center justify-between gap-2 flex-wrap py-1">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all', label: '🌟 All Insights' },
                    { id: 'badges', label: '🎖️ Badges & Rewards' },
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

                {/* Share Progress Button */}
                <button
                  onClick={handleShareProgress}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer shrink-0 border border-cyan-400/40"
                  title="Share your weekly BPI trends and achievements"
                >
                  <Share2 className="w-3.5 h-3.5 fill-white" />
                  <span>Share Progress</span>
                </button>
              </div>

              {/* Milestone Badge Collection System */}
              {(insightsSubTab === 'all' || insightsSubTab === 'badges') && (
                <BadgeCollectionSystem
                  profile={activeProfile}
                  history={history}
                  currentBpi={bpi}
                  currentTier={tier}
                  onUpdateProfile={(updated) => {
                    const newProfiles = profiles.map((p) => (p.id === updated.id ? updated : p));
                    saveProfiles(newProfiles);
                  }}
                  currentTheme={currentTheme}
                />
              )}

              {/* 1. 3D Synaptic Brain Model with Animated Firing Paths */}
              {(insightsSubTab === 'all' || insightsSubTab === '3dbrain') && (
                <SynapticBrain3D
                  currentBPI={bpi}
                  currentTier={tier}
                  unlockedTodayLevel={unlockedTodayLevel}
                  activeGame={activeGame}
                  theme={currentTheme}
                  lastCompletedGame={lastCompletedGame}
                  onLaunchGame={(gameId) => {
                    setActiveGame(gameId as any);
                    setActiveAppTab('arcade');
                    setArcadeSubTab('games');
                  }}
                  onOpenWhyThisGame={(gameId) => {
                    setWhyThisGameId(gameId);
                  }}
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

                  {/* Weekly Trend Analysis: Recharts 7-Day BPI Trajectory */}
                  <WeeklyTrendAnalysis
                    currentBpi={bpi}
                    history={history}
                    profile={activeProfile}
                    currentTheme={currentTheme}
                    onLaunchGame={(gameId) => {
                      setActiveGame(gameId as any);
                      setActiveAppTab('arcade');
                    }}
                  />

                  {/* Cognitive Pulse: Real-Time 10-Trial Reaction Times & Processing Consistency */}
                  <CognitivePulse
                    history={history}
                    currentTheme={currentTheme}
                    onSimulateTrial={handleRecordTrial}
                  />

                  {/* BPI Longitudinal Progression Chart */}
                  <BpiProgressionChart currentBpi={bpi} />

                  {/* 30-Day Activity Heatmap */}
                  <BpiHeatmap bpi={bpi} />
                </>
              )}
            </motion.div>
          )}

          {/* SCIENTIFIC IQ SUITE TAB: Interactive IQ & G-Factor Standardized Lab */}
          {activeAppTab === 'iq_suite' && (
            <motion.div
              key="iq_suite"
              initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <IqSuiteDashboard
                currentTheme={currentTheme}
                activeProfileId={activeProfileId}
                activeProfileName={activeProfile?.name || 'Player'}
                activeAge={
                  activeProfile?.role === 'child' ? 9 :
                  activeProfile?.role === 'senior' ? 68 : 35
                }
                onUpdateBpi={(newBpi) => setBpi(newBpi)}
                onOpenComprehensiveIqModal={() => setIsComprehensiveIqModalOpen(true)}
              />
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
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1 sm:gap-1.5">
          {(['today', 'roadmap', 'arcade', 'insights', 'iq_suite'] as const).map((tab) => {
            const isActive = activeAppTab === tab;
            const labels = {
              today: { label: 'Todays Task', emoji: '🗓️' },
              roadmap: { label: 'Growth Tree', emoji: '🗺️' },
              arcade: { label: 'Free Arcade', emoji: '🕹️' },
              insights: { label: 'Insights', emoji: '📈' },
              iq_suite: { label: 'IQ Lab', emoji: '🧠' },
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

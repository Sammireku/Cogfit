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
import { safeSetLocalStorage } from './services/storageService';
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
import { PrismMatchSimulator } from './components/PrismMatchSimulator';
import { BlockDropSimulator } from './components/BlockDropSimulator';
import { PipeFlowSimulator } from './components/PipeFlowSimulator';
import { TileSlideSimulator } from './components/TileSlideSimulator';
import { ComprehensiveIqAssessmentModal } from './components/ComprehensiveIqAssessmentModal';
import { CognitivePulse } from './components/CognitivePulse';
import { WeeklyTrendAnalysis } from './components/WeeklyTrendAnalysis';
import { BadgeCollectionSystem } from './components/BadgeCollectionSystem';
import { ProgressiveGameLevelModal } from './components/ProgressiveGameLevelModal';
import { OnboardingAssessmentModal } from './components/OnboardingAssessmentModal';
import { GameScreenTutorialModal } from './components/GameScreenTutorialModal';
import { completeGameLevel, getUserGameLevelProgress } from './services/progressiveGameService';
import { backgroundSyncService } from './services/backgroundSyncService';
import { getBpiPlainLanguage } from './utils/bpiPlainLanguage';
import { checkAndTriggerDailyReminder, checkAndTriggerProactiveBpiReminder } from './utils/notifications';
import { binauralAudioEngine, getRecommendedWave } from './utils/audioEngine';
import { UserProfileAccount, PRESET_AVATARS } from './types/multiuser';
import { ROADMAP_STAGES, QUEST_ORDER, SIDE_QUEST_IDS, getRoadmapStage, getGameGrowthInfo, computeRoadmapState } from './data/roadmapPath';
import { resolveThemePreset, resolveCohort } from './utils/themePresets';
import { CognitiveChallengeModal } from './components/CognitiveChallengeModal';
import { ThemeSettingsPanel } from './components/ThemeSettingsPanel';
import { AiCoachNotification } from './components/AiCoachNotification';
import { AchievementShareModal } from './components/AchievementShareModal';
import { AppSplashAndLoader } from './components/AppSplashAndLoader';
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
  Compass,
  Search,
  X,
  ArrowLeft,
  Star,
  SkipForward,
  HeartHandshake,
  Pause,
  RotateCcw,
  Home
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
    questProgress: {
      stroop: { stars: 3, bestScore: 640, cleared: true, clearedAt: Date.now() - 86400000 * 2 },
      inhibitionimpulse: { stars: 2, bestScore: 590, cleared: true, clearedAt: Date.now() - 86400000 },
    },
    gameLevelProgress: {
      stroop: { currentLevel: 1, maxUnlockedLevel: 2, totalStars: 3 },
      inhibitionimpulse: { currentLevel: 1, maxUnlockedLevel: 2, totalStars: 2 },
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
    questProgress: {
      stroop: { stars: 3, bestScore: 910, cleared: true, clearedAt: Date.now() - 86400000 * 5 },
      inhibitionimpulse: { stars: 3, bestScore: 860, cleared: true, clearedAt: Date.now() - 86400000 * 4 },
      strooptask: { stars: 2, bestScore: 820, cleared: true, clearedAt: Date.now() - 86400000 * 3 },
      memory: { stars: 3, bestScore: 880, cleared: true, clearedAt: Date.now() - 86400000 * 2 },
    },
    gameLevelProgress: {
      stroop: { currentLevel: 2, maxUnlockedLevel: 3, totalStars: 6 },
      inhibitionimpulse: { currentLevel: 1, maxUnlockedLevel: 2, totalStars: 3 },
      strooptask: { currentLevel: 1, maxUnlockedLevel: 2, totalStars: 2 },
      memory: { currentLevel: 2, maxUnlockedLevel: 3, totalStars: 5 },
    },
    createdAt: Date.now() - 86400000 * 7,
  },
];

export interface ArcadeGameMetadata {
  id: string;
  name: string;
  category: 'executive' | 'memory' | 'speed' | 'reasoning' | 'visuospatial' | 'problem_solving' | 'social_junior';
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
  {
    id: 'prismmatch',
    name: 'Prism Match Puzzle',
    category: 'problem_solving',
    domain: 'Problem Solving · Match-3',
    icon: '💎',
    color: '#635BFF',
    badge: 'Pattern Match-3',
    region: 'dlPFC & Posterior Parietal',
    metric: 'Combo Chain Goal',
    desc: 'Match 3+ prisms, trigger Line & Nova blasts, and conquer Classic, Frost Break, and Blitz 60s modes.',
  },
  {
    id: 'blockdrop',
    name: 'Block Drop Puzzle',
    category: 'problem_solving',
    domain: 'Problem Solving · Blocks',
    icon: '🧱',
    color: '#10B981',
    badge: 'Spatial Block Drop',
    region: 'Superior Parietal & Premotor',
    metric: 'Line Clear Speed',
    desc: 'Rotate, Hold, and fit falling blocks across Marathon, Dig Down, and Sprint challenges.',
  },
  {
    id: 'pipeflow',
    name: 'Pipe Flow Puzzle',
    category: 'problem_solving',
    domain: 'Problem Solving · Flow',
    icon: '🔗',
    color: '#0284C7',
    badge: 'Path Connection',
    region: 'Prefrontal & Parietal',
    metric: '100% Grid Fill',
    desc: 'Connect matching icon pairs across grids without crossing lines to fill every cell.',
  },
  {
    id: 'tileslide',
    name: 'Tile Slide Puzzle',
    category: 'problem_solving',
    domain: 'Problem Solving · Sliding',
    icon: '🧩',
    color: '#F97360',
    badge: 'Sliding Mosaic',
    region: 'dlPFC & Premotor Cortex',
    metric: 'Par Move Goal',
    desc: 'Slide numbered or prism-spectrum tiles into order across 3×3 and 4×4 solvable boards.',
  },
];

export default function App() {
  const { user, profile, progress } = useAuth();

  // Multi-User Profile Accounts & Uploaded Profile Photos
  const [profiles, setProfiles] = useState<UserProfileAccount[]>(() => {
    try {
      const saved = localStorage.getItem('cogfit_multiuser_profiles');
      if (saved) {
        const parsed: UserProfileAccount[] = JSON.parse(saved);
        if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PROFILES;
        return parsed.map((p) => {
          if (p.questProgress !== undefined) return p;
          if (p.id === 'profile-child-1') {
            return {
              ...p,
              questProgress: DEFAULT_PROFILES[0].questProgress,
              gameLevelProgress: p.gameLevelProgress || DEFAULT_PROFILES[0].gameLevelProgress,
            };
          }
          if (p.id === 'profile-parent-1') {
            return {
              ...p,
              questProgress: DEFAULT_PROFILES[1].questProgress,
              gameLevelProgress: p.gameLevelProgress || DEFAULT_PROFILES[1].gameLevelProgress,
            };
          }
          return { ...p, questProgress: {} };
        });
      }
    } catch (e) {}
    return DEFAULT_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem('cogfit_active_profile_id') || 'profile-parent-1';
  });

  const [isMultiUserModalOpen, setIsMultiUserModalOpen] = useState(false);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const roadmapState = computeRoadmapState(activeProfile);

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
    | 'prismmatch'
    | 'blockdrop'
    | 'pipeflow'
    | 'tileslide'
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

  // Insights Sub-Tab Filter System (3D Brain default, All, Badges, Peak Hours, Leaderboard, Analytics)
  const [insightsSubTab, setInsightsSubTab] = useState<'all' | 'badges' | '3dbrain' | 'peak' | 'leaderboard' | 'analytics'>('3dbrain');

  // Progressive Game Level Selection Modal State
  const [isProgressiveLevelModalOpen, setIsProgressiveLevelModalOpen] = useState<boolean>(false);
  const [progressiveModalGame, setProgressiveModalGame] = useState<{ id: string; name: string; domain: string; icon: string } | null>(null);

  // Diagnostic Onboarding Assessment & Brain Roadmap Calibration Modal State
  const [isOnboardingAssessmentOpen, setIsOnboardingAssessmentOpen] = useState<boolean>(false);

  // Active Game Screen Tutorial & Brain Benefits Modal State
  const [isGameTutorialOpen, setIsGameTutorialOpen] = useState<boolean>(false);

  // Arcade Sub-Tab: Free-Play Games Library vs Household Arcade Duels
  const [arcadeSubTab, setArcadeSubTab] = useState<'games' | 'duels'>('games');
  const [gamesListFilter, setGamesListFilter] = useState<'all' | 'executive' | 'memory' | 'speed' | 'reasoning' | 'visuospatial' | 'problem_solving' | 'social_junior'>('all');
  const [librarySearch, setLibrarySearch] = useState<string>('');
  const [librarySort, setLibrarySort] = useState<'roadmap' | 'category' | 'weakest' | 'recent'>('roadmap');
  const [recentGames, setRecentGames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cogfit_recent_games');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isArenaOpen, setIsArenaOpen] = useState<boolean>(false);
  const [isArenaPaused, setIsArenaPaused] = useState<boolean>(false);
  const [arenaResetKey, setArenaResetKey] = useState<number>(0);
  const [arenaSessionStats, setArenaSessionStats] = useState<{
    gameId: string;
    total: number;
    correct: number;
    stageCleared: boolean;
  }>({ gameId: 'stroop', total: 0, correct: 0, stageCleared: false });
  const [isShareCardOpen, setIsShareCardOpen] = useState<boolean>(false);
  const [sessionErrorStreak, setSessionErrorStreak] = useState<number>(0);
  const [showRecoveryBanner, setShowRecoveryBanner] = useState<boolean>(false);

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

  // Save profiles safely (prevents uncaught QuotaExceededError crashes)
  const saveProfiles = (updated: UserProfileAccount[]) => {
    setProfiles(updated);
    safeSetLocalStorage('cogfit_multiuser_profiles', JSON.stringify(updated));
  };

  // Switch Active User
  const handleSelectProfile = (id: string) => {
    setActiveProfileId(id);
    safeSetLocalStorage('cogfit_active_profile_id', id);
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
    setActiveProfileId(newProfile.id);
    localStorage.setItem('cogfit_active_profile_id', newProfile.id);
    setActiveAgeBracket(newProfile.ageBracket);
    setBpi(newProfile.bpi);
    setTier(newProfile.tier);
    const todayStr = new Date().toISOString().split('T')[0];
    setWarmupCompletedTodayState(
      localStorage.getItem(`cogfit_warmup_completed_${newProfile.id}_${todayStr}`) === 'true'
    );
    // Close profile modal cleanly before launching onboarding assessment
    setIsMultiUserModalOpen(false);
    setTimeout(() => {
      setIsOnboardingAssessmentOpen(true);
    }, 300);
  };

  // Edit Existing User Account
  const handleUpdateProfile = (updatedProfile: UserProfileAccount) => {
    const updated = profiles.map((p) => (p.id === updatedProfile.id ? updatedProfile : p));
    saveProfiles(updated);
    if (updatedProfile.id === activeProfileId) {
      setActiveAgeBracket(updatedProfile.ageBracket);
    }
  };

  // Delete User Account (always preserves at least one profile)
  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const remaining = profiles.filter((p) => p.id !== id);
    if (remaining.length === 0) return;
    saveProfiles(remaining);
    if (id === activeProfileId) {
      const fallback = remaining[0];
      setActiveProfileId(fallback.id);
      localStorage.setItem('cogfit_active_profile_id', fallback.id);
      setActiveAgeBracket(fallback.ageBracket);
      setBpi(fallback.bpi);
      setTier(fallback.tier);
      const todayStr = new Date().toISOString().split('T')[0];
      setWarmupCompletedTodayState(
        localStorage.getItem(`cogfit_warmup_completed_${fallback.id}_${todayStr}`) === 'true'
      );
    }
  };

  const handleRestoreBackup = (restoredProfiles: UserProfileAccount[], restoredActiveId: string) => {
    if (!restoredProfiles.length) return;
    saveProfiles(restoredProfiles);
    const chosen = restoredProfiles.find((p) => p.id === restoredActiveId) || restoredProfiles[0];
    setActiveProfileId(chosen.id);
    safeSetLocalStorage('cogfit_active_profile_id', chosen.id);
    setActiveAgeBracket(chosen.ageBracket);
    setBpi(chosen.bpi);
    setTier(chosen.tier);
    const todayStr = new Date().toISOString().split('T')[0];
    try {
      setWarmupCompletedTodayState(
        localStorage.getItem(`cogfit_warmup_completed_${chosen.id}_${todayStr}`) === 'true'
      );
    } catch {}
  };

  // Purchase a Streak Freeze using NeuroCurrency
  const handleBuyStreakFreeze = () => {
    const FREEZE_COST = 50;
    const currentGems = activeProfile?.neuroCurrency ?? 150;
    if (currentGems < FREEZE_COST) return;
    triggerHaptic('correct');
    const updated = profiles.map((p) => {
      if (p.id === activeProfileId) {
        return {
          ...p,
          neuroCurrency: (p.neuroCurrency ?? 150) - FREEZE_COST,
          streakFreezeCount: (p.streakFreezeCount ?? 0) + 1,
        };
      }
      return p;
    });
    saveProfiles(updated);
    setAdaptiveReasonToast('Streak Freeze equipped! Your streak is protected ❄️');
    setTimeout(() => setAdaptiveReasonToast(null), 3500);
  };

  // Claim a completed Quest Zone bonus (+75 NeuroCurrency)
  const handleClaimZoneReward = (zoneNum: number, rewardGems: number) => {
    if (activeProfile?.claimedZoneRewards?.includes(zoneNum)) return;
    triggerHaptic('correct');
    const updated = profiles.map((p) => {
      if (p.id === activeProfileId) {
        const claimed = p.claimedZoneRewards || [];
        return {
          ...p,
          neuroCurrency: (p.neuroCurrency ?? 150) + rewardGems,
          claimedZoneRewards: [...claimed, zoneNum],
        };
      }
      return p;
    });
    saveProfiles(updated);
    setAdaptiveReasonToast(`Zone ${zoneNum} Bonus Claimed: +${rewardGems} NeuroCurrency 💎`);
    setTimeout(() => setAdaptiveReasonToast(null), 3500);
  };

  // Persist quest node progress (stars, best score, cleared) and unlock the next sequential roadmap stage
  const recordQuestNodeProgress = (gameId: string, accuracyPct: number, scoreEarned: number) => {
    const earnedStars = accuracyPct >= 85 ? 3 : accuracyPct >= 70 ? 2 : accuracyPct >= 50 ? 1 : 0;
    const cleared = accuracyPct >= 50;
    if (!cleared) return;

    let newlyUnlockedToast: string | null = null;

    const updated = profiles.map((p) => {
      if (p.id !== activeProfileId) return p;

      const beforeState = computeRoadmapState(p);
      const existing = p.questProgress?.[gameId];
      const bestStars = Math.max(existing?.stars || 0, earnedStars);
      const bestScore = Math.max(existing?.bestScore || 0, scoreEarned);
      const wasCleared = existing?.cleared || false;

      let workingProfile: UserProfileAccount = {
        ...p,
        questProgress: {
          ...(p.questProgress || {}),
          [gameId]: {
            stars: bestStars,
            bestScore,
            cleared: true,
            clearedAt: existing?.clearedAt || Date.now(),
          },
        },
      };

      const currentProg = getUserGameLevelProgress(workingProfile, gameId);
      const { updatedProfile: leveledProfile } = completeGameLevel(
        workingProfile,
        gameId,
        currentProg.maxUnlockedLevel,
        accuracyPct,
        scoreEarned
      );
      workingProfile = leveledProfile;

      const stage = getRoadmapStage(gameId);
      const afterState = computeRoadmapState(workingProfile);
      if (!wasCleared && stage) {
        if (afterState.allCleared && !beforeState.allCleared) {
          newlyUnlockedToast = `Stage #${stage.num} Cleared! Master Mind Summit Crowned!`;
        } else if (afterState.activeStage.num > beforeState.activeStage.num) {
          newlyUnlockedToast = `Stage #${stage.num} Cleared! Stage #${afterState.activeStage.num} (${afterState.activeStage.shortName}) unlocked!`;
        } else {
          newlyUnlockedToast = `Stage #${stage.num} (${stage.shortName}) Cleared!`;
        }
      }

      return workingProfile;
    });

    saveProfiles(updated);

    if (newlyUnlockedToast) {
      triggerHaptic('levelUp');
      setAdaptiveReasonToast(newlyUnlockedToast);
      setTimeout(() => setAdaptiveReasonToast(null), 4500);
      setLastCompletedGame({
        gameId,
        score: scoreEarned,
        timestamp: Date.now(),
      });
    }
  };

  // Return to Cogfit homepage from logo tap or pause menu
  const handleReturnHome = () => {
    setIsArenaOpen(false);
    setIsArenaPaused(false);
    setIsDashboardOpen(false);
    setIsGameTutorialOpen(false);
    setIsProgressiveLevelModalOpen(false);
    setIsComprehensiveIqModalOpen(false);
    setIsFocusResetModalOpen(false);
    setIsSessionSummaryOpen(false);
    setIsShareCardOpen(false);
    setIsCognitiveChallengeModalOpen(false);
    setIsWarmupModalOpen(false);
    setWhyThisGameId(null);
    setActiveAppTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Launch any unlocked game directly inside the distraction-free full-screen Arena
  const launchGameInArena = (gameId: string) => {
    if (!roadmapState.isGameUnlocked(gameId)) {
      const requestedStage = getRoadmapStage(gameId);
      triggerHaptic('error');
      setAdaptiveReasonToast(
        `Stage #${requestedStage?.num ?? '?'} is locked — clear Stage #${roadmapState.activeStage.num} (${roadmapState.activeStage.shortName}) first!`
      );
      setTimeout(() => setAdaptiveReasonToast(null), 3800);
      return;
    }

    triggerHaptic('correct');
    setActiveGame(gameId as any);
    setArenaSessionStats({
      gameId,
      total: 0,
      correct: 0,
      stageCleared: false,
    });
    setActiveAppTab('arcade');
    setArcadeSubTab('games');
    setSessionErrorStreak(0);
    setShowRecoveryBanner(false);
    setIsArenaPaused(false);
    setIsArenaOpen(true);
    setRecentGames((prev) => {
      const next = [gameId, ...prev.filter((id) => id !== gameId)].slice(0, 12);
      try {
        localStorage.setItem('cogfit_recent_games', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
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

    const mappedGameId = levelToGameMap[levelNumber] || 'stroop';
    if (passed) {
      setLastCompletedGame({
        gameId: mappedGameId,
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
        const existingQuest = p.questProgress?.[mappedGameId];
        const earnedStars = accuracy >= 85 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;

        return {
          ...p,
          unlockedTodayLevel: nextUnlocked,
          streakDays: nextStreak,
          lastCompletedDate: isFinishedAll4 ? todayStr : p.lastCompletedDate,
          levelScores: {
            ...p.levelScores,
            [String(levelNumber)]: { score, accuracy, passed },
          },
          questProgress: passed
            ? {
                ...(p.questProgress || {}),
                [mappedGameId]: {
                  stars: Math.max(existingQuest?.stars || 0, earnedStars),
                  bestScore: Math.max(existingQuest?.bestScore || 0, score),
                  cleared: true,
                  clearedAt: existingQuest?.clearedAt || Date.now(),
                },
              }
            : p.questProgress,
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

  const effectiveArenaPaused = isArenaPaused || isGameTutorialOpen || isProgressiveLevelModalOpen;

  // Toggle Pause with 'P' and close Arena with Escape key
  useEffect(() => {
    if (!isArenaOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isGameTutorialOpen || isProgressiveLevelModalOpen) return;
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setIsArenaPaused((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsArenaOpen(false);
        setIsArenaPaused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isArenaOpen, isGameTutorialOpen, isProgressiveLevelModalOpen]);

  // Synchronize Binaural Audio waves to active game modules (pause while game paused)
  useEffect(() => {
    if (soundEnabled && isArenaOpen && !effectiveArenaPaused) {
      const targetWave = getRecommendedWave(activeGame as any);
      binauralAudioEngine.start(targetWave);
    } else {
      binauralAudioEngine.stop();
    }
  }, [activeGame, soundEnabled, isArenaOpen, effectiveArenaPaused]);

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
      setSessionErrorStreak(0);
      setShowRecoveryBanner(false);
    } else {
      nextFailures += 1;
      nextSuccesses = 0;
      setSessionErrorStreak((prev) => {
        const nextErr = prev + 1;
        if (nextErr >= 3) setShowRecoveryBanner(true);
        return nextErr;
      });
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

    // Track current Arena run trials & automatically clear/unlock sequential Roadmap stage after 5+ trials at >=60% accuracy
    const nextStats =
      arenaSessionStats.gameId === activeGame
        ? {
            gameId: activeGame,
            total: arenaSessionStats.total + 1,
            correct: arenaSessionStats.correct + (isCorrect ? 1 : 0),
            stageCleared: arenaSessionStats.stageCleared,
          }
        : {
            gameId: activeGame,
            total: 1,
            correct: isCorrect ? 1 : 0,
            stageCleared: false,
          };

    const sessionAccPct = Math.round((nextStats.correct / nextStats.total) * 100);
    const shouldClearStageNow = !nextStats.stageCleared && nextStats.total >= 5 && sessionAccPct >= 60;
    if (shouldClearStageNow) {
      nextStats.stageCleared = true;
    }
    setArenaSessionStats(nextStats);

    if (shouldClearStageNow) {
      recordQuestNodeProgress(activeGame, sessionAccPct, Math.round(newBpi));
    }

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
      className={`min-h-screen ${themePreset.pageBgClass} font-sans selection:bg-[#635BFF] selection:text-white flex flex-col justify-between transition-colors duration-300 pb-24 ${
        adhdFlowState ? 'cogfit-adhd-flow' : ''
      } ${tremorSupport ? 'cogfit-tremor-snap' : ''}`}
    >
      {/* White Logo Splash Screen -> Centered 3D Brain Loading Screen */}
      <AppSplashAndLoader />

      {/* Onboarding Modal */}
      <OnboardingModal />

      {/* Connectivity indicator for offline PWA state (suppressed in fullscreen Arena so it never covers controls) */}
      <OfflineIndicator suppressInArena={isArenaOpen} />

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
        onRestoreBackup={handleRestoreBackup}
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
            void levelNumber;
            launchGameInArena(progressiveModalGame.id);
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
        onUpdateProfile={handleUpdateProfile}
        onDeleteProfile={handleDeleteProfile}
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

      {/* Visual PNG Achievement Share Card Modal */}
      <AchievementShareModal
        isOpen={isShareCardOpen}
        onClose={() => setIsShareCardOpen(false)}
        playerName={activeProfile?.name || 'Player'}
        bpi={bpi}
        tier={tier}
        streakDays={activeProfile?.streakDays || 5}
        dailyCompleted={Math.min(4, Math.max(0, unlockedTodayLevel - 1))}
        questCleared={QUEST_ORDER.filter((id) => activeProfile?.questProgress?.[id]?.cleared).length}
        questTotal={QUEST_ORDER.length}
        iqScore={activeProfile?.iqAssessment?.score}
        onCopySummary={handleShareProgress}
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
            launchGameInArena(pendingGameLaunch.game);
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
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1E1B4B] text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-[#3A357A] flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#F97360]" />
          <span>{adaptiveReasonToast}</span>
        </div>
      )}

      {/* Share Progress Toast Notification */}
      {showShareToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#065F46] text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2">
          <Share2 className="w-4 h-4 text-[#D1FAE5]" />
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
        onOpenChallenge={() => setIsCognitiveChallengeModalOpen(true)}
        onLogoClick={handleReturnHome}
        neuroCurrency={activeProfile?.neuroCurrency ?? 150}
      />

      {/* Main Game Stage Container */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 flex flex-col justify-start transition-colors ${
          currentTheme === 'highcontrast' ? 'font-sans' : 'font-sans'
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
              {/* Signature Midnight Indigo Hero Banner */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#1E1B4B] text-white shadow-xl shadow-[#1E1B4B]/15 relative overflow-hidden">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2.5 max-w-xl">
                  <div className="flex items-center gap-2.5 flex-wrap text-xs">
                    <span className="font-bold tracking-wider uppercase text-[#F97360]">
                      Daily Brain Fitness
                    </span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span className="text-[#D6D4F0] font-medium">
                      Player: <strong className="text-white">{activeProfile?.name}</strong>
                    </span>
                    <DailyStreakBadge
                      streakDays={activeProfile?.streakDays || 5}
                      unlockedTodayLevel={unlockedTodayLevel}
                      lastCompletedDate={activeProfile?.lastCompletedDate}
                      streakFreezeCount={activeProfile?.streakFreezeCount ?? 0}
                      neuroCurrency={activeProfile?.neuroCurrency ?? 150}
                      onBuyStreakFreeze={handleBuyStreakFreeze}
                      theme={currentTheme}
                    />
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                    4-Stage Daily Circuit
                  </h2>

                  <div className="w-10 h-1 rounded-full bg-[#F97360]" />

                  <p className="text-sm text-[#D6D4F0] leading-relaxed">
                    Warm up focus, flex rule switching, push working memory, and finish with cooperative family play.
                  </p>

                  {(() => {
                    const plain = getBpiPlainLanguage(bpi, 695);
                    return (
                      <div className="flex items-center gap-2 pt-1 flex-wrap text-xs text-[#D6D4F0]">
                        <span className="font-bold text-white tabular-nums">
                          BPI {Math.round(bpi)} ({plain.tierName})
                        </span>
                        <span className="text-white/30" aria-hidden="true">·</span>
                        <span>{plain.oneLiner}</span>
                      </div>
                    );
                  })()}
                </div>

                {/* Right: Circular Daily Ring + Primary Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
                  <div className="flex items-center gap-3.5 bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-3 rounded-2xl">
                    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                      <svg className="w-14 h-14 -rotate-90 transform" viewBox="0 0 48 48">
                        <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.18)" strokeWidth="4" fill="transparent" />
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          stroke="#F97360"
                          strokeWidth="4"
                          strokeDasharray="125.66"
                          strokeDashoffset={125.66 * (1 - Math.min(1, Math.max(0, unlockedTodayLevel - 1) / 4))}
                          strokeLinecap="round"
                          fill="transparent"
                          className="transition-all duration-700 ease-out"
                        />
                      </svg>
                      <span className="absolute text-xs font-extrabold tabular-nums text-white">
                        {roadmapState.progressPct}%
                      </span>
                    </div>
                    <div className="text-left space-y-0.5">
                      <span className="text-[11px] font-semibold text-[#D6D4F0] block">Roadmap Path</span>
                      <span className="text-sm font-extrabold text-white tabular-nums block">
                        {roadmapState.completedCount} / {roadmapState.totalStages} Stages
                      </span>
                      <span className="text-[11px] text-[#FDE68A] font-semibold block">
                        {roadmapState.allCleared
                          ? 'Brain Summit Crowned'
                          : `Stage #${roadmapState.activeStage.num}: ${roadmapState.activeStage.shortName}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => { triggerHaptic('tap'); setIsSessionSummaryOpen(true); }}
                      className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Summary</span>
                    </button>

                    <button
                      onClick={() => { triggerHaptic('tap'); setIsWarmupModalOpen(true); }}
                      className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Activity className="w-3.5 h-3.5 text-[#6EE7B7]" />
                      <span>{warmupCompletedTodayState ? 'Warmup Done' : 'Warmup (2m)'}</span>
                    </button>

                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        const targetGame = roadmapState.activeStage.gameId;

                        if (!warmupCompletedTodayState) {
                          setPendingGameLaunch({ tab: 'arcade', game: targetGame });
                          setIsWarmupModalOpen(true);
                          return;
                        }
                        launchGameInArena(targetGame);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#635BFF] hover:bg-[#7A73FF] text-white font-extrabold text-xs transition-colors shadow-lg cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play Stage #{roadmapState.activeStage.num}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Target Focus (AI Coach) comes immediately after Daily Brain Fitness */}
            <AiCoachNotification
              profile={activeProfile}
              history={history}
              onLaunchChallenge={(gameType) => {
                setCognitiveChallengeTargetGame({ gameType, autoStart: true });
                setIsCognitiveChallengeModalOpen(true);
              }}
            />

            {/* Daily Cognitive Training Budget Gauge */}
            <DailyCognitiveBudgetGauge
              currentBPI={bpi}
              theme={currentTheme}
              onOpenFocusReset={() => setIsFocusResetModalOpen(true)}
            />

            {/* 4-STAGE DAILY CIRCUIT (Synchronized to Sequential Roadmap Path) */}
            {(() => {
              const baseIdx = Math.max(0, Math.min(ROADMAP_STAGES.length - 3, roadmapState.activeStageIdx));
              const circuitStages = ROADMAP_STAGES.slice(baseIdx, baseIdx + 3);
              const dailyCards = [
                ...circuitStages.map((stage) => ({
                  key: stage.gameId,
                  stageNum: stage.num,
                  id: stage.gameId,
                  title: stage.shortName,
                  subtitle: stage.questType,
                  isSide: false,
                })),
                {
                  key: 'coop',
                  stageNum: 0,
                  id: 'coop',
                  title: 'Duo Co-op',
                  subtitle: 'Parent-Child Sync',
                  isSide: true,
                },
              ];

              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="font-extrabold text-lg text-[#1E1B4B]">Roadmap Daily Circuit</h4>
                      <p className="text-xs text-[#5C5B7A]">
                        Each stage unlocks sequentially along your Cognitive Quest Roadmap, ending with family co-op.
                      </p>
                    </div>
                    <button
                      onClick={() => { triggerHaptic('tap'); setActiveAppTab('roadmap'); }}
                      className="text-xs font-bold text-[#635BFF] hover:text-[#4C1D95] flex items-center gap-1 cursor-pointer tabular-nums"
                    >
                      <span>{roadmapState.completedCount}/{roadmapState.totalStages} Roadmap Cleared</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {dailyCards.map((item) => {
                      const status = item.isSide ? 'side' : roadmapState.getGameStatus(item.id);
                      const isUnlocked = status !== 'locked';
                      const isActiveStage = status === 'active';
                      const isDone = status === 'done';
                      const savedQuest = activeProfile?.questProgress?.[item.id];

                      return (
                        <div
                          key={item.key}
                          className={`p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl transition-all flex flex-col justify-between gap-3 border ${
                            isActiveStage
                              ? 'bg-[#635BFF] border-[#635BFF] text-white shadow-lg shadow-[#635BFF]/20'
                              : isUnlocked
                              ? 'bg-white border-[#E8E8F0] text-[#1E1B4B] shadow-sm'
                              : 'bg-[#F8F8FC] border-[#E8E8F0] text-[#7C7B99]'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5 flex-wrap">
                              <span
                                className={`text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider ${
                                  isActiveStage
                                    ? 'text-white/90'
                                    : isDone || isUnlocked
                                    ? 'text-[#059669]'
                                    : 'text-[#7C7B99]'
                                }`}
                              >
                                {item.isSide ? 'Side Quest' : `Stage #${item.stageNum}`}
                                {isActiveStage ? ' · Active' : isDone ? ' · Cleared' : ''}
                              </span>
                              {savedQuest?.bestScore ? (
                                <span className={`text-[10px] font-bold tabular-nums ${isActiveStage ? 'text-[#FDE68A]' : 'text-[#059669]'}`}>
                                  {savedQuest.bestScore} pts
                                </span>
                              ) : null}
                            </div>

                            <h5 className={`text-sm sm:text-lg font-extrabold tracking-tight leading-snug ${isActiveStage ? 'text-white' : isUnlocked ? 'text-[#1E1B4B]' : 'text-[#5C5B7A]'}`}>
                              {item.title}
                            </h5>
                            <p className={`text-[11px] sm:text-xs font-semibold truncate ${isActiveStage ? 'text-white/85' : 'text-[#5C5B7A]'}`}>
                              {item.subtitle}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 pt-1">
                            {isUnlocked ? (
                              <button
                                onClick={() => {
                                  triggerHaptic('tap');
                                  if (!warmupCompletedTodayState) {
                                    setPendingGameLaunch({ tab: 'arcade', game: item.id });
                                    setIsWarmupModalOpen(true);
                                    return;
                                  }
                                  launchGameInArena(item.id);
                                }}
                                className={`flex-1 py-2 px-2.5 rounded-xl font-bold text-[11px] sm:text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                                  isActiveStage
                                    ? 'bg-white text-[#635BFF] hover:bg-[#FAF9F5]'
                                    : 'bg-[#EFEBFF] text-[#4C1D95] hover:bg-[#E1DAFF]'
                                }`}
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>{isDone ? 'Replay' : 'Play'}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => launchGameInArena(item.id)}
                                className="flex-1 py-2 px-2 rounded-xl bg-white/70 border border-[#E8E8F0] text-[#7C7B99] text-[10px] sm:text-xs font-semibold text-center flex items-center justify-center gap-1 truncate cursor-pointer"
                              >
                                <Lock className="w-3 h-3 shrink-0" />
                                <span className="truncate">Clear #{item.stageNum - 1}</span>
                              </button>
                            )}
                            <button
                              onClick={() => setWhyThisGameId(item.id)}
                              className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
                                isActiveStage
                                  ? 'bg-white/15 hover:bg-white/25 text-white'
                                  : 'bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#5C5B7A]'
                              }`}
                              title="Why this game?"
                            >
                              <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Dedicated 4-Step Game Arena Flow (Matches PDF Slide 7) */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-sm text-[#1E1B4B]">How Every Module Flows</h4>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#FFF2F0] space-y-1">
                  <span className="text-xs font-extrabold text-[#9A3412] block">1. Briefing</span>
                  <p className="text-xs text-[#5C5B7A]">Select difficulty and preview BPI reward.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#EFEBFF] space-y-1">
                  <span className="text-xs font-extrabold text-[#3730A3] block">2. Active Play</span>
                  <p className="text-xs text-[#5C5B7A]">Live score, streak, and smooth timers.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#FEF3C7] space-y-1">
                  <span className="text-xs font-extrabold text-[#92400E] block">3. Pause &amp; Help</span>
                  <p className="text-xs text-[#5C5B7A]">Instant How-to-Play overlay anytime.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#D1FAE5] space-y-1">
                  <span className="text-xs font-extrabold text-[#065F46] block">4. Summary</span>
                  <p className="text-xs text-[#5C5B7A]">Accuracy, max streak, and BPI delta.</p>
                </div>
              </div>
            </div>
            </motion.div>
          )}

          {/* ROADMAP TAB: Cognitive Quest Map */}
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
                activeProfile={activeProfile}
                unlockedTodayLevel={unlockedTodayLevel}
                onOpenMultiUserModal={() => setIsMultiUserModalOpen(true)}
                onOpenOnboardingAssessment={() => {
                  triggerHaptic('tap');
                  setIsOnboardingAssessmentOpen(true);
                }}
                onLaunchGame={(gameId) => {
                  launchGameInArena(gameId);
                }}
                onClaimZoneReward={handleClaimZoneReward}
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
              {/* Clean Library Header: Games vs Duels */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E8F0] pb-4">
              <div>
                <h3 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">Library</h3>
                <p className="text-sm text-[#5C5B7A]">Browse games by category or jump into a household duel.</p>
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E8E8F0] shrink-0 shadow-sm">
                <button
                  onClick={() => { triggerHaptic('tap'); setArcadeSubTab('games'); }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    arcadeSubTab === 'games'
                      ? 'bg-[#635BFF] text-white'
                      : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
                  }`}
                >
                  Games ({ALL_GAMES_CATALOG.length})
                </button>
                <button
                  onClick={() => { triggerHaptic('tap'); setArcadeSubTab('duels'); }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    arcadeSubTab === 'duels'
                      ? 'bg-[#F97360] text-white'
                      : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Duels</span>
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
                  launchGameInArena(gameId);
                }}
                theme={currentTheme}
              />
            )}

            {/* GAMES VIEW: Roadmap-Gated, Searchable, Sortable & Categorized */}
            {arcadeSubTab === 'games' && (
              <>
                <div className="space-y-5">
                  {/* Roadmap Frontier Strip */}
                  <div className="p-4 rounded-2xl bg-[#EFEBFF] border border-[#DDD6FE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#635BFF]">
                          Active Roadmap Frontier
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white text-[#4C1D95] text-[10px] font-extrabold tabular-nums">
                          {roadmapState.completedCount}/{roadmapState.totalStages} Cleared
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-extrabold text-[#1E1B4B] truncate">
                        Stage #{roadmapState.activeStage.num}: {roadmapState.activeStage.title}
                      </h4>
                      <div className="w-full max-w-xs h-1.5 rounded-full bg-white/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#635BFF] transition-all duration-500"
                          style={{ width: `${Math.max(5, roadmapState.progressPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        onClick={() => { triggerHaptic('tap'); setActiveAppTab('roadmap'); }}
                        className="px-3 py-2 rounded-xl bg-white hover:bg-[#FAF9F5] border border-[#DDD6FE] text-[#4C1D95] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>View Map</span>
                      </button>
                      <button
                        onClick={() => launchGameInArena(roadmapState.activeStage.gameId)}
                        className="px-4 py-2 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play Stage #{roadmapState.activeStage.num}</span>
                      </button>
                    </div>
                  </div>

                  {/* Search + Sort Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#7C7B99] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={librarySearch}
                        onChange={(e) => setLibrarySearch(e.target.value)}
                        placeholder="Search games by name, skill, or brain area..."
                        className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#E8E8F0] focus:border-[#635BFF] focus:outline-none text-xs sm:text-sm text-[#1E1B4B] placeholder:text-[#7C7B99] shadow-sm transition-colors"
                      />
                      {librarySearch && (
                        <button
                          onClick={() => setLibrarySearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-[#FAF9F5] text-[#7C7B99] hover:text-[#1E1B4B] cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E8E8F0] shadow-sm shrink-0 overflow-x-auto no-scrollbar">
                      {([
                        { id: 'roadmap', label: 'Path Order' },
                        { id: 'category', label: 'Category' },
                        { id: 'weakest', label: 'Weakest First' },
                        { id: 'recent', label: 'Recent' },
                      ] as const).map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => { triggerHaptic('tap'); setLibrarySort(opt.id); }}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                            librarySort === opt.id
                              ? 'bg-[#635BFF] text-white'
                              : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                    {[
                      { id: 'all', label: 'All Categories' },
                      { id: 'problem_solving', label: 'Problem Solving' },
                      { id: 'executive', label: 'Executive & Focus' },
                      { id: 'memory', label: 'Working Memory' },
                      { id: 'speed', label: 'Speed & Sensory' },
                      { id: 'reasoning', label: 'Logic & Reasoning' },
                      { id: 'visuospatial', label: 'Visuospatial' },
                      { id: 'social_junior', label: 'Family & Kids' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          triggerHaptic('tap');
                          setGamesListFilter(cat.id as any);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                          gamesListFilter === cat.id
                            ? 'bg-[#1E1B4B] text-white'
                            : 'bg-white border border-[#E8E8F0] text-[#5C5B7A] hover:bg-[#EFEBFF] hover:text-[#4C1D95]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Categorized or Sorted Game Cards */}
                  {(() => {
                    const CATEGORIES: Array<{
                      id: 'executive' | 'memory' | 'speed' | 'reasoning' | 'visuospatial' | 'problem_solving' | 'social_junior';
                      title: string;
                      chip: string;
                    }> = [
                      { id: 'problem_solving', title: 'Problem Solving & Puzzles', chip: 'bg-[#EDE9FE] text-[#5B21B6]' },
                      { id: 'executive', title: 'Executive Function & Focus', chip: 'bg-[#FFF2F0] text-[#9A3412]' },
                      { id: 'memory', title: 'Working Memory', chip: 'bg-[#EFEBFF] text-[#4C1D95]' },
                      { id: 'speed', title: 'Processing Speed & Sensory', chip: 'bg-[#E0F2FE] text-[#075985]' },
                      { id: 'reasoning', title: 'Fluid Logic & Reasoning', chip: 'bg-[#D1FAE5] text-[#065F46]' },
                      { id: 'visuospatial', title: 'Visuospatial', chip: 'bg-[#ECFEFF] text-[#155E75]' },
                      { id: 'social_junior', title: 'Family Co-op & Kids', chip: 'bg-[#FEF3C7] text-[#92400E]' },
                    ];

                    const categoryMap = new Map(CATEGORIES.map((c) => [c.id, c]));
                    const q = librarySearch.trim().toLowerCase();

                    const filteredGames = ALL_GAMES_CATALOG.filter((g) => {
                      const matchesCat = gamesListFilter === 'all' || g.category === gamesListFilter;
                      if (!matchesCat) return false;
                      if (!q) return true;
                      return (
                        g.name.toLowerCase().includes(q) ||
                        g.desc.toLowerCase().includes(q) ||
                        g.domain.toLowerCase().includes(q) ||
                        g.badge.toLowerCase().includes(q) ||
                        g.region.toLowerCase().includes(q)
                      );
                    });

                    const renderGameCard = (game: ArcadeGameMetadata) => {
                      const cat = categoryMap.get(game.category) || CATEGORIES[0];
                      const isCurrent = activeGame === game.id;
                      const prog = getUserGameLevelProgress(activeProfile, game.id);
                      const stageInfo = getRoadmapStage(game.id);
                      const questStatus = roadmapState.getGameStatus(game.id);
                      const isLocked = questStatus === 'locked';
                      const questIdx = stageInfo ? stageInfo.num - 1 : -1;
                      const stars = questIdx >= 0 ? roadmapState.getStars(questIdx) : (activeProfile?.questProgress?.[game.id]?.stars ?? 0);
                      const maxLvl = Math.min(60, Math.max(1, prog.maxUnlockedLevel));
                      const pct = Math.round((maxLvl / 60) * 100);

                      return (
                        <div
                          key={game.id}
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                            isLocked
                              ? 'bg-[#F8F8FC] border-[#E8E8F0] opacity-85'
                              : isCurrent
                              ? 'bg-[#FAF9FF] border-2 border-[#635BFF] shadow-md shadow-[#635BFF]/10'
                              : 'bg-white border-[#E8E8F0] hover:border-[#C7C5E8] hover:shadow-sm'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${cat.chip}`}>
                                {game.badge}
                              </span>
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md tabular-nums shrink-0 ${
                                  questStatus === 'done'
                                    ? 'bg-[#D1FAE5] text-[#065F46]'
                                    : questStatus === 'active'
                                    ? 'bg-[#635BFF] text-white'
                                    : questStatus === 'locked'
                                    ? 'bg-[#E2E8F0] text-[#475569]'
                                    : 'bg-[#FEF3C7] text-[#92400E]'
                                }`}
                              >
                                {stageInfo
                                  ? `Stage #${stageInfo.num} · ${
                                      questStatus === 'done' ? 'Cleared' : questStatus === 'active' ? 'Active' : 'Locked'
                                    }`
                                  : 'Side Quest'}
                              </span>
                            </div>

                            <div>
                              <h5 className="text-sm font-extrabold text-[#1E1B4B] leading-snug">
                                {game.name}
                              </h5>
                              <p className="text-xs text-[#5C5B7A] leading-relaxed line-clamp-2 mt-1">
                                {game.desc}
                              </p>
                            </div>

                            {/* Per-card Growth Level, Game Level & Quest Stars */}
                            <div className="space-y-1 pt-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-[#4C1D95] tabular-nums">
                                  {(() => {
                                    const gInfo = getGameGrowthInfo(game.id);
                                    return gInfo.isSideQuest
                                      ? `Bonus · Lv ${maxLvl}/60`
                                      : `GL${gInfo.level} · Lv ${maxLvl}/60`;
                                  })()}
                                </span>
                                <span className="flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
                                  {[1, 2, 3].map((s) => (
                                    <Star
                                      key={s}
                                      className={`w-3 h-3 ${
                                        s <= stars ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#E2E1EE]'
                                      }`}
                                    />
                                  ))}
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-[#F1F0F7] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#635BFF] transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-[#F0EFF6]">
                            <button
                              onClick={() => { triggerHaptic('tap'); setWhyThisGameId(game.id); }}
                              className="p-2 bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#5C5B7A] hover:text-[#635BFF] rounded-xl transition-colors cursor-pointer"
                              title="Why this game?"
                            >
                              <HelpCircle className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                if (isLocked) {
                                  launchGameInArena(game.id);
                                  return;
                                }
                                triggerHaptic('tap');
                                setProgressiveModalGame({ id: game.id, name: game.name, domain: game.domain, icon: game.icon });
                                setIsProgressiveLevelModalOpen(true);
                              }}
                              className={`px-2.5 py-2 rounded-xl text-[11px] font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                                isLocked
                                  ? 'bg-[#F1F0F7] text-[#94A3B8]'
                                  : 'bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#1E1B4B]'
                              }`}
                              title={isLocked ? `Unlock Stage #${stageInfo ? stageInfo.num - 1 : ''} first` : 'Levels & progression'}
                            >
                              <Layers className="w-3.5 h-3.5 text-[#635BFF]" />
                              <span>Levels</span>
                            </button>

                            {isLocked ? (
                              <button
                                onClick={() => launchGameInArena(game.id)}
                                className="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#475569]"
                              >
                                <Lock className="w-3 h-3 shrink-0" />
                                <span className="truncate">Clear #{stageInfo ? stageInfo.num - 1 : '?'}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => launchGameInArena(game.id)}
                                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                  questStatus === 'active' || isCurrent
                                    ? 'bg-[#635BFF] hover:bg-[#5148E5] text-white'
                                    : 'bg-[#1E1B4B] hover:bg-[#635BFF] text-white'
                                }`}
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>{questStatus === 'done' ? 'Replay' : 'Play'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    };

                    if (filteredGames.length === 0) {
                      return (
                        <div className="p-8 rounded-2xl bg-white border border-[#E8E8F0] text-center space-y-2">
                          <p className="text-sm font-bold text-[#1E1B4B]">No games match &ldquo;{librarySearch}&rdquo;</p>
                          <button
                            onClick={() => { setLibrarySearch(''); setGamesListFilter('all'); }}
                            className="px-3.5 py-1.5 rounded-xl bg-[#EFEBFF] text-[#4C1D95] text-xs font-bold cursor-pointer"
                          >
                            Reset Filters
                          </button>
                        </div>
                      );
                    }

                    if (librarySort !== 'category') {
                      const sorted = [...filteredGames].sort((a, b) => {
                        if (librarySort === 'roadmap') {
                          const sa = getRoadmapStage(a.id)?.num ?? (SIDE_QUEST_IDS.has(a.id) ? 900 : 950);
                          const sb = getRoadmapStage(b.id)?.num ?? (SIDE_QUEST_IDS.has(b.id) ? 900 : 950);
                          return sa - sb;
                        }
                        if (librarySort === 'weakest') {
                          const pa = getUserGameLevelProgress(activeProfile, a.id);
                          const pb = getUserGameLevelProgress(activeProfile, b.id);
                          const sa = activeProfile?.questProgress?.[a.id]?.stars ?? 0;
                          const sb = activeProfile?.questProgress?.[b.id]?.stars ?? 0;
                          if (sa !== sb) return sa - sb;
                          return pa.maxUnlockedLevel - pb.maxUnlockedLevel;
                        }
                        const ra = recentGames.indexOf(a.id);
                        const rb = recentGames.indexOf(b.id);
                        const normA = ra === -1 ? 999 : ra;
                        const normB = rb === -1 ? 999 : rb;
                        return normA - normB;
                      });

                      return (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs font-semibold text-[#7C7B99]">
                            <span>
                              {librarySort === 'roadmap'
                                ? `Sorted sequentially along the Cognitive Quest Roadmap (Stage 1 → ${ROADMAP_STAGES.length} + Side Quests)`
                                : librarySort === 'weakest'
                                ? 'Sorted by lowest mastery first'
                                : 'Sorted by recently played'}
                            </span>
                            <span className="tabular-nums">{sorted.length} games</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                            {sorted.map(renderGameCard)}
                          </div>
                        </div>
                      );
                    }

                    const visibleCategories = CATEGORIES.filter(
                      (c) => gamesListFilter === 'all' || gamesListFilter === c.id
                    );

                    return visibleCategories.map((cat) => {
                      const catGames = filteredGames.filter((g) => g.category === cat.id);
                      if (catGames.length === 0) return null;

                      return (
                        <div key={cat.id} className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg ${cat.chip}`}>
                                {cat.title}
                              </span>
                              <span className="text-xs font-semibold text-[#7C7B99] tabular-nums">
                                {catGames.length}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                            {catGames.map(renderGameCard)}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                <div id="simulation-playground" />

                {/* Full-Screen Viewport-Bounded Responsive Game Arena Overlay */}
                {isArenaOpen && (() => {
                  const currentGameMeta = ALL_GAMES_CATALOG.find((g) => g.id === activeGame) || {
                    id: activeGame,
                    name: activeGame.toUpperCase(),
                    domain: 'Cognitive Arena',
                    icon: '🎮',
                    badge: 'Active Module',
                  };
                  const gameProgress = getUserGameLevelProgress(activeProfile, activeGame);
                  const currentStage = getRoadmapStage(activeGame);
                  const questIdx = currentStage ? currentStage.num - 1 : -1;
                  const nextQuestStage =
                    questIdx >= 0 && questIdx + 1 < ROADMAP_STAGES.length
                      ? ROADMAP_STAGES[questIdx + 1]
                      : roadmapState.activeStage;
                  const isCurrentStageCleared =
                    Boolean(activeProfile?.questProgress?.[activeGame]?.cleared) ||
                    arenaSessionStats.stageCleared;
                  const sessionCorrectHits =
                    arenaSessionStats.gameId === activeGame ? arenaSessionStats.correct : 0;

                  return (
                    <div className="fixed inset-0 z-50 h-[100dvh] bg-[#FAF9F5] flex flex-col overflow-hidden">
                      {/* Sticky Responsive Arena Header with Back & Cancel */}
                      <div className="shrink-0 bg-white border-b border-[#E8E8F0] shadow-xs px-3 py-2.5 sm:px-5 sm:py-3">
                        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                          <div className="flex items-center justify-between gap-2 min-w-0">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <button
                                onClick={() => { triggerHaptic('tap'); setIsArenaOpen(false); setIsArenaPaused(false); }}
                                className="px-2.5 py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => { triggerHaptic('tap'); handleReturnHome(); }}
                                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                                title="Cogfit Homepage"
                                aria-label="Go to Cogfit Homepage"
                              >
                                <img
                                  src="/cogfit-logo-mark.png"
                                  alt="Cogfit"
                                  className="w-6 h-6 object-contain"
                                />
                              </button>

                              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EFEBFF] flex items-center justify-center text-base sm:text-lg shrink-0">
                                {currentGameMeta.icon}
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs sm:text-sm font-extrabold text-[#1E1B4B] tracking-tight truncate">
                                    {currentGameMeta.name}
                                  </h4>
                                  <span className="text-[10px] sm:text-[11px] font-bold text-[#635BFF] tabular-nums shrink-0">
                                    {currentStage
                                      ? `GL${currentStage.growthLevel} · Stage #${currentStage.num}/${ROADMAP_STAGES.length}`
                                      : 'Side Quest'}{' '}
                                    · Lv {Math.min(60, Math.max(1, gameProgress.maxUnlockedLevel))}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-[#5C5B7A] truncate">
                                  <span className="truncate">{currentGameMeta.domain}</span>
                                  {currentStage && (
                                    <span
                                      className={`font-bold tabular-nums shrink-0 ${
                                        isCurrentStageCleared ? 'text-[#059669]' : 'text-[#F97360]'
                                      }`}
                                    >
                                      {isCurrentStageCleared
                                        ? '· Roadmap Cleared ✓'
                                        : `· Quest ${Math.min(5, sessionCorrectHits)}/5 hits`}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => { triggerHaptic('tap'); setIsArenaOpen(false); setIsArenaPaused(false); }}
                              className="sm:hidden px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap justify-between sm:justify-end">
                            {activeGame !== 'kids' && activeGame !== 'coop' && (
                              <div className="flex bg-[#FAF9F5] p-1 rounded-xl border border-[#E8E8F0]">
                                {(['easy', 'intermediate', 'difficult'] as const).map((lvl) => {
                                  const isActive = difficultyLevel === lvl;
                                  return (
                                    <button
                                      key={lvl}
                                      onClick={() => { triggerHaptic('tap'); setDifficultyLevel(lvl); setShowRecoveryBanner(false); }}
                                      className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer ${
                                        isActive
                                          ? 'bg-[#635BFF] text-white'
                                          : 'text-[#5C5B7A] hover:text-[#1E1B4B]'
                                      }`}
                                    >
                                      {lvl === 'intermediate' ? 'Med' : lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                type="button"
                                onClick={() => {
                                  triggerHaptic('tap');
                                  setIsArenaPaused((prev) => !prev);
                                }}
                                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                  isArenaPaused
                                    ? 'bg-[#059669] hover:bg-[#047857] text-white shadow-sm'
                                    : 'bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#FDE68A] text-[#92400E]'
                                }`}
                                aria-label={isArenaPaused ? 'Resume game' : 'Pause game'}
                                title={isArenaPaused ? 'Resume game (P)' : 'Pause game (P)'}
                              >
                                {isArenaPaused ? (
                                  <>
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                    <span>Resume</span>
                                  </>
                                ) : (
                                  <>
                                    <Pause className="w-3.5 h-3.5" />
                                    <span>Pause</span>
                                  </>
                                )}
                              </button>

                              <button
                                onClick={() => { triggerHaptic('tap'); setIsGameTutorialOpen(true); }}
                                className="px-2.5 py-2 rounded-xl bg-[#EFEBFF] hover:bg-[#E1DAFF] text-[#4C1D95] text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <HelpCircle className="w-3.5 h-3.5" />
                                <span className="hidden xs:inline">How to Play</span>
                              </button>

                              <button
                                onClick={() => {
                                  triggerHaptic('tap');
                                  setProgressiveModalGame({ id: currentGameMeta.id, name: currentGameMeta.name, domain: currentGameMeta.domain, icon: currentGameMeta.icon });
                                  setIsProgressiveLevelModalOpen(true);
                                }}
                                className="px-2.5 py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              >
                                <Layers className="w-3.5 h-3.5 text-[#635BFF]" />
                                <span>Levels</span>
                              </button>

                              <button
                                onClick={() => {
                                  if (nextQuestStage && !roadmapState.isGameUnlocked(nextQuestStage.gameId)) {
                                    triggerHaptic('error');
                                    setAdaptiveReasonToast(
                                      `Clear Stage #${currentStage?.num ?? '?'} first (5+ trials at ≥60% accuracy) to unlock Stage #${nextQuestStage.num}!`
                                    );
                                    setTimeout(() => setAdaptiveReasonToast(null), 3800);
                                    return;
                                  }
                                  if (nextQuestStage) launchGameInArena(nextQuestStage.gameId);
                                }}
                                className={`px-2.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                  nextQuestStage && roadmapState.isGameUnlocked(nextQuestStage.gameId)
                                    ? 'bg-[#1E1B4B] hover:bg-[#635BFF] text-white'
                                    : 'bg-[#E2E8F0] text-[#64748B]'
                                }`}
                                title={`Next stage: ${nextQuestStage?.title || 'Roadmap Frontier'}`}
                              >
                                <span>Next #{nextQuestStage?.num ?? ''}</span>
                                <SkipForward className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => { triggerHaptic('tap'); setIsArenaOpen(false); setIsArenaPaused(false); }}
                                className="hidden sm:inline-flex px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Scrollable Arena Play Stage */}
                      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">

                        {/* Mid-Session Adaptive Recovery Banner (triggers after 3 consecutive misses) */}
                        {showRecoveryBanner && (
                          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-2.5">
                              <span className="w-8 h-8 rounded-xl bg-[#D1FAE5] text-[#059669] flex items-center justify-center shrink-0">
                                <HeartHandshake className="w-4 h-4" />
                              </span>
                              <div>
                                <p className="text-xs font-extrabold text-[#065F46]">
                                  Taking a breather helps ({sessionErrorStreak} misses in a row)
                                </p>
                                <p className="text-[11px] text-[#047857]">
                                  Reset focus with a calm 60-second breath or ease the pace for a smoother flow.
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                              <button
                                onClick={() => { triggerHaptic('tap'); setIsFocusResetModalOpen(true); }}
                                className="px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer"
                              >
                                60s Focus Reset
                              </button>
                              {difficultyLevel !== 'easy' && (
                                <button
                                  onClick={() => { triggerHaptic('tap'); setDifficultyLevel('easy'); setShowRecoveryBanner(false); setSessionErrorStreak(0); }}
                                  className="px-3 py-1.5 rounded-xl bg-white border border-[#A7F3D0] text-[#065F46] hover:bg-[#D1FAE5] text-xs font-bold cursor-pointer"
                                >
                                  Switch to Easy
                                </button>
                              )}
                              <button
                                onClick={() => setShowRecoveryBanner(false)}
                                className="p-1.5 rounded-lg text-[#047857] hover:bg-[#D1FAE5] cursor-pointer"
                                aria-label="Dismiss recovery suggestion"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Active Simulation Playground Panel */}
                        <div className="cogfit-arena-spotlight p-4 sm:p-6 rounded-3xl bg-white border border-[#E8E8F0] shadow-sm flex flex-col justify-center min-h-[460px] relative">
                          {/* Pause Overlay (shields active timed stimuli & pauses clocks/audio) */}
                          {isArenaPaused && (
                            <div className="absolute inset-0 z-30 bg-white/95 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-5 sm:p-8 text-center animate-in fade-in duration-150">
                              <div className="w-full max-w-sm space-y-5">
                                <div className="w-14 h-14 rounded-2xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center mx-auto border border-[#DDD6FE]">
                                  <Pause className="w-7 h-7" />
                                </div>

                                <div className="space-y-1">
                                  <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#635BFF] block">
                                    Game Paused
                                  </span>
                                  <h3 className="text-xl font-extrabold text-[#1E1B4B] tracking-tight">
                                    {currentGameMeta.name}
                                  </h3>
                                  <p className="text-xs text-[#5C5B7A]">
                                    Timers and audio are paused. Pick up right where you left off whenever you&apos;re ready.
                                  </p>
                                </div>

                                <div className="space-y-2.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      triggerHaptic('tap');
                                      setIsArenaPaused(false);
                                    }}
                                    className="w-full py-3 px-4 rounded-2xl bg-[#635BFF] hover:bg-[#5148E5] text-white font-extrabold text-sm transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                  >
                                    <Play className="w-4 h-4 fill-current" />
                                    <span>Resume Game</span>
                                  </button>

                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        triggerHaptic('tap');
                                        setArenaResetKey((k) => k + 1);
                                        setArenaSessionStats({
                                          gameId: activeGame,
                                          total: 0,
                                          correct: 0,
                                          stageCleared: false,
                                        });
                                        setIsArenaPaused(false);
                                      }}
                                      className="py-2.5 px-3 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5 text-[#635BFF]" />
                                      <span>Restart</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        triggerHaptic('tap');
                                        setIsGameTutorialOpen(true);
                                      }}
                                      className="py-2.5 px-3 rounded-xl bg-[#EFEBFF] hover:bg-[#E1DAFF] text-[#4C1D95] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <HelpCircle className="w-3.5 h-3.5" />
                                      <span>How to Play</span>
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        triggerHaptic('tap');
                                        setIsArenaOpen(false);
                                        setIsArenaPaused(false);
                                      }}
                                      className="py-2.5 px-3 rounded-xl bg-white hover:bg-[#FAF9F5] border border-[#E8E8F0] text-[#5C5B7A] hover:text-[#1E1B4B] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <ArrowLeft className="w-3.5 h-3.5" />
                                      <span>Back</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        triggerHaptic('tap');
                                        handleReturnHome();
                                      }}
                                      className="py-2.5 px-3 rounded-xl bg-[#1E1B4B] hover:bg-[#635BFF] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      <Home className="w-3.5 h-3.5" />
                                      <span>Homepage</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          <div key={`${activeGame}-${arenaResetKey}`} className="w-full">
              {/* NEW: Co-Op Game Simulator */}
              {activeGame === 'coop' && (
                <ParentChildCoopGame
                  soundEnabled={soundEnabled}
                  onRecordTrial={handleRecordTrial}
                  currentBPI={bpi}
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  isPaused={effectiveArenaPaused}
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
                  <div className="px-4 py-2.5 bg-[#EFEBFF] border border-[#DDD6FE] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#4C1D95] uppercase tracking-wide">
                      Raven's Progressive Matrix Reasoning (Gf)
                    </span>
                    <span className="text-[#64748B] tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <MatrixReasoning
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      if (acc >= 50) {
                        setArenaSessionStats({
                          gameId: 'matrixreasoning',
                          total: 5,
                          correct: Math.max(3, Math.round((acc / 100) * 5)),
                          stageCleared: true,
                        });
                        recordQuestNodeProgress('matrixreasoning', acc, Math.round(bpi));
                      }
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'spatialgrid' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#92400E] uppercase tracking-wide">
                      Adaptive Spatial Grid Span (WMC)
                    </span>
                    <span className="text-[#92400E]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <SpatialGrid
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      if (acc >= 50) {
                        setArenaSessionStats({
                          gameId: 'spatialgrid',
                          total: 5,
                          correct: Math.max(3, Math.round((acc / 100) * 5)),
                          stageCleared: true,
                        });
                        recordQuestNodeProgress('spatialgrid', acc, Math.round(bpi));
                      }
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'symbolsearch' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#D1FAE5] border border-[#A7F3D0] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#065F46] uppercase tracking-wide">
                      Rapid Symbol Coding &amp; Search (Gs)
                    </span>
                    <span className="text-[#065F46]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <SymbolSearch
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      if (acc >= 50) {
                        setArenaSessionStats({
                          gameId: 'symbolsearch',
                          total: 5,
                          correct: Math.max(3, Math.round((acc / 100) * 5)),
                          stageCleared: true,
                        });
                        recordQuestNodeProgress('symbolsearch', acc, Math.round(bpi));
                      }
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'strooptask' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#FFF2F0] border border-[#FADBD6] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#9A3412] uppercase tracking-wide">
                      Clinical Stroop Inhibition Probe (EF)
                    </span>
                    <span className="text-[#9A3412]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <StroopTask
                    difficultyBeta={difficultyLevel === 'easy' ? -1.0 : difficultyLevel === 'difficult' ? 1.2 : 0.0}
                    theme={currentTheme}
                    onSessionFinish={(acc, rt) => {
                      handleRecordTrial(acc >= 75, rt);
                      if (acc >= 50) {
                        setArenaSessionStats({
                          gameId: 'strooptask',
                          total: 5,
                          correct: Math.max(3, Math.round((acc / 100) * 5)),
                          stageCleared: true,
                        });
                        recordQuestNodeProgress('strooptask', acc, Math.round(bpi));
                      }
                      triggerHaptic('correct');
                    }}
                  />
                </div>
              )}

              {activeGame === 'auditorypitch' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#E0F2FE] border border-[#BAE6FD] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#075985] uppercase tracking-wide">
                      Auditory Pitch Discrimination (Ga)
                    </span>
                    <span className="text-[#075985]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <AuditoryPitchSimulator
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={(isCorrect, latencyMs) => {
                      handleRecordTrial(isCorrect, latencyMs);
                    }}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}

              {activeGame === 'inhibitionimpulse' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#FFF2F0] border border-[#FADBD6] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#9A3412] uppercase tracking-wide">
                      Inhibition Impulse Control (Go / No-Go EF)
                    </span>
                    <span className="text-[#9A3412]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <InhibitionImpulseSimulator
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={(isCorrect, latencyMs) => {
                      handleRecordTrial(isCorrect, latencyMs);
                    }}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}

              {activeGame === 'complexpattern' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#EFEBFF] border border-[#DDD6FE] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#4C1D95] uppercase tracking-wide">
                      Complex Pattern Recognition (Fluid Reasoning Gf)
                    </span>
                    <span className="text-[#64748B] tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <ComplexPatternSimulator
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={(isCorrect, latencyMs) => {
                      handleRecordTrial(isCorrect, latencyMs);
                    }}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}

              {activeGame === 'prismmatch' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#EDE9FE] border border-[#DDD6FE] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#5B21B6] uppercase tracking-wide">
                      Prism Match Puzzle (Problem Solving)
                    </span>
                    <span className="text-[#64748B] tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <PrismMatchSimulator
                    activeAgeBracket={activeAgeBracket}
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={handleRecordTrial}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}

              {activeGame === 'blockdrop' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#D1FAE5] border border-[#A7F3D0] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#065F46] uppercase tracking-wide">
                      Block Drop Puzzle (Problem Solving)
                    </span>
                    <span className="text-[#065F46]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <BlockDropSimulator
                    activeAgeBracket={activeAgeBracket}
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={handleRecordTrial}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}

              {activeGame === 'pipeflow' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#E0F2FE] border border-[#BAE6FD] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#075985] uppercase tracking-wide">
                      Pipe Flow Puzzle (Problem Solving)
                    </span>
                    <span className="text-[#075985]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <PipeFlowSimulator
                    activeAgeBracket={activeAgeBracket}
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={handleRecordTrial}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}

              {activeGame === 'tileslide' && (
                <div className="space-y-4">
                  <div className="px-4 py-2.5 bg-[#FFF2F0] border border-[#FECACA] rounded-2xl flex items-center justify-between text-xs font-bold">
                    <span className="text-[#9A3412] uppercase tracking-wide">
                      Tile Slide Puzzle (Problem Solving)
                    </span>
                    <span className="text-[#9A3412]/75 tabular-nums">Difficulty: {difficultyLevel.toUpperCase()}</span>
                  </div>
                  <TileSlideSimulator
                    activeAgeBracket={activeAgeBracket}
                    difficultyLevel={difficultyLevel}
                    onRecordTrial={handleRecordTrial}
                    currentBPI={Math.round(bpi)}
                    currentTier={tier}
                    soundEnabled={soundEnabled}
                    isPaused={effectiveArenaPaused}
                  />
                </div>
              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  );
                })()}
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
              {/* 1. 3D Synaptic Brain Model — Default & First Card in Insights */}
              <SynapticBrain3D
                currentBPI={bpi}
                currentTier={tier}
                unlockedTodayLevel={unlockedTodayLevel}
                activeGame={activeGame}
                theme={currentTheme}
                lastCompletedGame={lastCompletedGame}
                onLaunchGame={(gameId) => {
                  launchGameInArena(gameId);
                }}
                onOpenWhyThisGame={(gameId) => {
                  setWhyThisGameId(gameId);
                }}
              />

              {/* 2. Target Focus (AI Coach) */}
              <AiCoachNotification
                profile={activeProfile}
                history={history}
                onLaunchChallenge={(gameType) => {
                  setCognitiveChallengeTargetGame({ gameType, autoStart: true });
                  setIsCognitiveChallengeModalOpen(true);
                }}
              />

              {/* 3. 7-Day Baseline & Fatigue Alert */}
              <BpiFatigueAlert
                currentBPI={bpi}
                sevenDayAverageBPI={695}
                history={history}
                levelScores={activeProfile?.levelScores}
                onOpenFocusReset={() => setIsFocusResetModalOpen(true)}
                onLaunchRecommendedGame={(gameId) => {
                  launchGameInArena(gameId);
                }}
                theme={currentTheme}
              />

              {/* Insights Sub-Navigation Filter Bar with Web Share API Button */}
              <div className="flex items-center justify-between gap-2 flex-wrap py-1">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white p-1.5 rounded-2xl border border-[#E8E8F0] shadow-sm">
                  {[
                    { id: '3dbrain', label: '3D Brain' },
                    { id: 'all', label: 'All Insights' },
                    { id: 'badges', label: 'Badges' },
                    { id: 'peak', label: 'Peak Hours' },
                    { id: 'leaderboard', label: 'Leaderboard' },
                    { id: 'analytics', label: 'Analytics' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => { triggerHaptic('tap'); setInsightsSubTab(tab.id as any); }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        insightsSubTab === tab.id
                          ? 'bg-[#635BFF] text-white'
                          : 'text-[#5C5B7A] hover:text-[#1E1B4B] hover:bg-[#FAF9F5]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => { triggerHaptic('tap'); setIsShareCardOpen(true); }}
                  className="px-4 py-2.5 rounded-xl bg-[#1E1B4B] hover:bg-[#635BFF] text-white font-bold text-xs transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Card</span>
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
                      launchGameInArena(gameId);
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

      {/* Frosted Light Sticky Bottom Navigation */}
      {!isArenaOpen && (
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E8F0] shadow-[0_-4px_20px_rgba(30,27,75,0.06)] px-2 py-2">
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1.5">
          {(['today', 'roadmap', 'arcade', 'insights', 'iq_suite'] as const).map((tab) => {
            const isActive = activeAppTab === tab;
            const navMeta = {
              today: { label: 'Today', Icon: CheckCircle2 },
              roadmap: { label: 'Roadmap', Icon: Compass },
              arcade: { label: 'Library', Icon: Layers },
              insights: { label: 'Insights', Icon: Activity },
              iq_suite: { label: 'IQ Lab', Icon: Brain },
            }[tab];
            const Icon = navMeta.Icon;

            return (
              <motion.button
                key={tab}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  triggerHaptic('tap');
                  setActiveAppTab(tab);
                }}
                className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-colors cursor-pointer text-center min-h-[48px] ${
                  isActive
                    ? 'bg-[#635BFF] text-white shadow-sm'
                    : 'text-[#5C5B7A] hover:bg-[#FAF9F5] hover:text-[#1E1B4B]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[11px] font-bold tracking-tight block truncate w-full">
                  {navMeta.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}

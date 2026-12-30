import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Brain,
  Target,
  Zap,
  Sparkles,
  Compass,
  Play,
  Lock,
  Star,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  BarChart3,
  Trophy,
  Users,
  Grid3X3,
  RefreshCw,
  GitBranch,
  Eye,
  Hash,
  Volume2,
  BookOpen,
  Rotate3D,
  Puzzle,
  ShieldAlert,
  Crown,
  Smile,
  HeartHandshake,
  Flag,
} from 'lucide-react';
import { CognitiveIndexMatrix, AgeBracketKey } from '../types/godot';
import { UserProfileAccount } from '../types/multiuser';
import { AGE_BRACKETS } from '../data/profiles';
import { triggerHaptic } from '../utils/haptics';

interface BrainRoadmapProps {
  currentBPI: number;
  currentTier: number;
  activeAgeBracket: AgeBracketKey;
  onSelectAgeBracket?: (key: AgeBracketKey) => void;
  cognitiveIndex?: CognitiveIndexMatrix;
  activeProfileName?: string;
  activeProfile?: UserProfileAccount;
  unlockedTodayLevel?: number;
  onOpenMultiUserModal?: () => void;
  onOpenOnboardingAssessment?: () => void;
  onLaunchGame?: (gameId: string) => void;
  onClaimZoneReward?: (zoneNum: number, rewardGems: number) => void;
}

interface QuestNode {
  num: number;
  zone: number;
  gameId: string;
  title: string;
  shortName: string;
  questType: 'Warmup' | 'Quest' | 'Milestone' | 'Boss' | 'Co-op' | 'Side';
  goal: string;
  rewardBpi: number;
  xp: number;
  // Percentage coordinates inside the custom 480x1180 SVG/CSS quest canvas
  xPct: number;
  yPct: number;
  Icon: React.ElementType;
}

interface QuestZoneMeta {
  zone: number;
  title: string;
  landmark: string;
  badgeBg: string;
  badgeText: string;
  nodeBg: string;
  nodeBorder: string;
  accentHex: string;
  yLabelPct: number;
  align: 'left' | 'right';
}

const QUEST_ZONES: QuestZoneMeta[] = [
  {
    zone: 5,
    title: 'Master Mind Summit',
    landmark: 'Brain Observatory',
    badgeBg: 'bg-[#FEF3C7]',
    badgeText: 'text-[#92400E]',
    nodeBg: 'bg-[#F59E0B]',
    nodeBorder: 'border-[#FDE68A]',
    accentHex: '#D97706',
    yLabelPct: 12.5,
    align: 'left',
  },
  {
    zone: 4,
    title: 'Chrono Ridge',
    landmark: 'Speed & Processing',
    badgeBg: 'bg-[#E0F2FE]',
    badgeText: 'text-[#075985]',
    nodeBg: 'bg-[#0284C7]',
    nodeBorder: 'border-[#BAE6FD]',
    accentHex: '#0284C7',
    yLabelPct: 30,
    align: 'right',
  },
  {
    zone: 3,
    title: 'Logic River',
    landmark: 'Reasoning & Switching',
    badgeBg: 'bg-[#D1FAE5]',
    badgeText: 'text-[#065F46]',
    nodeBg: 'bg-[#10B981]',
    nodeBorder: 'border-[#A7F3D0]',
    accentHex: '#10B981',
    yLabelPct: 50,
    align: 'left',
  },
  {
    zone: 2,
    title: 'Memory Maze',
    landmark: 'Working Memory Span',
    badgeBg: 'bg-[#EFEBFF]',
    badgeText: 'text-[#4C1D95]',
    nodeBg: 'bg-[#635BFF]',
    nodeBorder: 'border-[#C4B5FD]',
    accentHex: '#635BFF',
    yLabelPct: 68,
    align: 'right',
  },
  {
    zone: 1,
    title: 'Focus Meadow',
    landmark: 'Attention & Control',
    badgeBg: 'bg-[#FFF2F0]',
    badgeText: 'text-[#9A3412]',
    nodeBg: 'bg-[#F97360]',
    nodeBorder: 'border-[#FECACA]',
    accentHex: '#F97360',
    yLabelPct: 86,
    align: 'left',
  },
];

// Bottom-to-top winding S-curve progression across all 15 main Cogfit modules
const QUEST_NODES: QuestNode[] = [
  // Zone 1: Focus Meadow
  {
    num: 1,
    zone: 1,
    gameId: 'stroop',
    title: 'Stroop Color Clash',
    shortName: 'Stroop Clash',
    questType: 'Warmup',
    goal: 'Ignore conflicting words and tap matching ink pigments at speed.',
    rewardBpi: 25,
    xp: 120,
    xPct: 24,
    yPct: 92,
    Icon: Zap,
  },
  {
    num: 2,
    zone: 1,
    gameId: 'inhibitionimpulse',
    title: 'Impulse Control Gate',
    shortName: 'Go / No-Go',
    questType: 'Quest',
    goal: 'Tap briskly on Go cues and suppress false alarms on No-Go signals.',
    rewardBpi: 30,
    xp: 150,
    xPct: 53,
    yPct: 89.5,
    Icon: ShieldAlert,
  },
  {
    num: 3,
    zone: 1,
    gameId: 'strooptask',
    title: 'Clinical Stroop Probe',
    shortName: 'Stroop Probe',
    questType: 'Boss',
    goal: 'Clear microsecond interference gating to unlock Memory Maze.',
    rewardBpi: 35,
    xp: 200,
    xPct: 77,
    yPct: 85.5,
    Icon: Target,
  },
  // Zone 2: Memory Maze
  {
    num: 4,
    zone: 2,
    gameId: 'memory',
    title: 'Memory Grid Matrix',
    shortName: 'Memory Grid',
    questType: 'Quest',
    goal: 'Encode and replay glowing tile patterns as the matrix expands.',
    rewardBpi: 35,
    xp: 180,
    xPct: 30,
    yPct: 75,
    Icon: Grid3X3,
  },
  {
    num: 5,
    zone: 2,
    gameId: 'spatialgrid',
    title: 'Adaptive Spatial Span',
    shortName: 'Spatial Span',
    questType: 'Quest',
    goal: 'Hold dynamic coordinates inside an IRT-scaled recall grid.',
    rewardBpi: 40,
    xp: 220,
    xPct: 55,
    yPct: 71.5,
    Icon: Compass,
  },
  {
    num: 6,
    zone: 2,
    gameId: 'nback',
    title: 'Dual N-Back Sprint',
    shortName: 'Dual N-Back',
    questType: 'Boss',
    goal: 'Track simultaneous visual and sound cues N steps behind to cross Logic River.',
    rewardBpi: 45,
    xp: 260,
    xPct: 76,
    yPct: 67.5,
    Icon: Brain,
  },
  // Zone 3: Logic River
  {
    num: 7,
    zone: 3,
    gameId: 'taskswitcher',
    title: 'Cognitive Task Switcher',
    shortName: 'Task Switcher',
    questType: 'Quest',
    goal: 'Switch effortlessly between competing shape and number rules.',
    rewardBpi: 40,
    xp: 210,
    xPct: 24,
    yPct: 57,
    Icon: RefreshCw,
  },
  {
    num: 8,
    zone: 3,
    gameId: 'taskmatrix',
    title: 'Logical Gate Matrix',
    shortName: 'Logic Gates',
    questType: 'Milestone',
    goal: 'Resolve boolean logic chains while maintaining working recall.',
    rewardBpi: 45,
    xp: 250,
    xPct: 50,
    yPct: 53.5,
    Icon: GitBranch,
  },
  {
    num: 9,
    zone: 3,
    gameId: 'matrixreasoning',
    title: "Raven's Progressive Matrix",
    shortName: "Raven's Matrix",
    questType: 'Boss',
    goal: 'Deduce missing abstract pattern rules to ascend Chrono Ridge.',
    rewardBpi: 50,
    xp: 300,
    xPct: 76,
    yPct: 49.5,
    Icon: Puzzle,
  },
  // Zone 4: Chrono Ridge
  {
    num: 10,
    zone: 4,
    gameId: 'speedmatch',
    title: 'Saccadic Speed Match',
    shortName: 'Speed Match',
    questType: 'Quest',
    goal: 'Verify rapid visual symbol matches under tight reaction timers.',
    rewardBpi: 40,
    xp: 230,
    xPct: 24,
    yPct: 40,
    Icon: Eye,
  },
  {
    num: 11,
    zone: 4,
    gameId: 'symbolsearch',
    title: 'Rapid Symbol Coding',
    shortName: 'Symbol Coding',
    questType: 'Quest',
    goal: 'Translate digit-symbol pairs rapidly to push processing speed.',
    rewardBpi: 45,
    xp: 260,
    xPct: 48,
    yPct: 37.5,
    Icon: Hash,
  },
  {
    num: 12,
    zone: 4,
    gameId: 'auditorypitch',
    title: 'Auditory Pitch Acuity',
    shortName: 'Pitch Acuity',
    questType: 'Quest',
    goal: 'Detect micro-tonal frequency shifts with crisp sensory focus.',
    rewardBpi: 50,
    xp: 280,
    xPct: 74,
    yPct: 35,
    Icon: Volume2,
  },
  {
    num: 13,
    zone: 4,
    gameId: 'wordsynapse',
    title: 'Word Synapse Sprint',
    shortName: 'Word Synapse',
    questType: 'Boss',
    goal: 'Chain fast verbal associations to unlock the Summit Trail.',
    rewardBpi: 55,
    xp: 310,
    xPct: 68,
    yPct: 27,
    Icon: BookOpen,
  },
  // Zone 5: Master Mind Summit
  {
    num: 14,
    zone: 5,
    gameId: 'spatialorientation',
    title: '3D Spatial Orientation',
    shortName: '3D Rotation',
    questType: 'Milestone',
    goal: 'Mentally rotate 3D wireframes to identify congruent angles.',
    rewardBpi: 60,
    xp: 340,
    xPct: 32,
    yPct: 21,
    Icon: Rotate3D,
  },
  {
    num: 15,
    zone: 5,
    gameId: 'complexpattern',
    title: 'Complex Pattern Recognition',
    shortName: 'Summit Pattern',
    questType: 'Boss',
    goal: 'Solve recursive multi-rule matrices to crown Brain Summit.',
    rewardBpi: 75,
    xp: 450,
    xPct: 50,
    yPct: 12.5,
    Icon: Crown,
  },
];

// Side Quests mapped along the Cogfit world (Family Co-op & Junior Zone)
const SIDE_QUESTS = [
  {
    id: 'coop',
    title: 'Parent-Child Duo Sync',
    subtitle: '2-Player Co-op Side Quest',
    goal: 'Play together on one screen to build coupled timing & teamwork.',
    rewardBpi: 40,
    bg: 'bg-[#FFF2F0] border-[#FECACA]',
    iconBg: 'bg-[#F97360] text-white',
    badge: 'text-[#9A3412]',
    Icon: HeartHandshake,
  },
  {
    id: 'kids',
    title: 'Junior Brain Zone',
    subtitle: 'Playful Ages 6–12 Side Quest',
    goal: 'Gentle multimodal mini-games designed for young explorers.',
    rewardBpi: 30,
    bg: 'bg-[#FEF3C7] border-[#FDE68A]',
    iconBg: 'bg-[#F59E0B] text-white',
    badge: 'text-[#92400E]',
    Icon: Smile,
  },
];

// Smooth cubic bezier SVG path connecting nodes 1 -> 15 -> Summit Observatory
const QUEST_PATH_D = [
  'M 115 1085', // Node 1 (24%, 92%)
  'C 185 1078, 210 1068, 254 1056', // Node 2 (53%, 89.5%)
  'C 320 1045, 368 1030, 370 1009', // Node 3 (77%, 85.5%)
  'C 372 960, 120 945, 144 885', // Node 4 (30%, 75%)
  'C 162 848, 224 852, 264 844', // Node 5 (55%, 71.5%)
  'C 316 832, 365 820, 365 796', // Node 6 (76%, 67.5%)
  'C 365 735, 98 730, 115 673', // Node 7 (24%, 57%)
  'C 128 638, 198 640, 240 631', // Node 8 (50%, 53.5%)
  'C 300 620, 368 612, 365 584', // Node 9 (76%, 49.5%)
  'C 360 532, 102 528, 115 472', // Node 10 (24%, 40%)
  'C 124 446, 190 450, 230 442', // Node 11 (48%, 37.5%)
  'C 286 432, 355 432, 355 413', // Node 12 (74%, 35%)
  'C 356 376, 336 346, 326 319', // Node 13 (68%, 27%)
  'C 310 278, 152 292, 154 248', // Node 14 (32%, 21%)
  'C 156 196, 238 192, 240 148', // Node 15 (50%, 12.5%)
  'L 240 72', // Observatory Summit
].join(' ');

const getPillarLabel = (key: keyof CognitiveIndexMatrix) => {
  switch (key) {
    case 'workingMemory':
      return {
        name: 'Working Memory',
        desc: 'Recall visual matrices & n-steps back',
        icon: Brain,
        barColor: 'bg-[#635BFF]',
        textColor: 'text-[#4C1D95]',
      };
    case 'processingSpeed':
      return {
        name: 'Processing Speed',
        desc: 'Speed-match & latency reaction',
        icon: Zap,
        barColor: 'bg-[#0284C7]',
        textColor: 'text-[#075985]',
      };
    case 'focusAttention':
      return {
        name: 'Inhibitory Focus',
        desc: 'Suppress cognitive color interference',
        icon: Target,
        barColor: 'bg-[#F97360]',
        textColor: 'text-[#9A3412]',
      };
    case 'visuospatial':
      return {
        name: 'Visuospatial Processing',
        desc: 'Formulate shadow outlines & grid symmetry',
        icon: Compass,
        barColor: 'bg-[#10B981]',
        textColor: 'text-[#065F46]',
      };
    case 'cognitiveFlexibility':
      return {
        name: 'Cognitive Flexibility',
        desc: 'Rapid task-set shifting',
        icon: Sparkles,
        barColor: 'bg-[#F59E0B]',
        textColor: 'text-[#92400E]',
      };
    default:
      return null;
  }
};

export const BrainRoadmap: React.FC<BrainRoadmapProps> = ({
  currentBPI,
  currentTier,
  activeAgeBracket,
  onSelectAgeBracket,
  cognitiveIndex = {
    workingMemory: 700,
    processingSpeed: 680,
    focusAttention: 720,
    visuospatial: 650,
    cognitiveFlexibility: 690,
  },
  activeProfileName = 'Player 1',
  activeProfile,
  unlockedTodayLevel = 1,
  onOpenMultiUserModal,
  onOpenOnboardingAssessment,
  onLaunchGame,
  onClaimZoneReward,
}) => {
  const currentBracket = AGE_BRACKETS[activeAgeBracket] || AGE_BRACKETS['26-55'];
  const [openDrawer, setOpenDrawer] = useState<'assessment' | 'matrix' | 'track' | null>(null);
  const activeNodeRef = useRef<HTMLDivElement | null>(null);

  const questProgressMap = activeProfile?.questProgress || {};
  const claimedZones = activeProfile?.claimedZoneRewards || [];

  const getIsNodePersistedCleared = (gameId: string): boolean => {
    return Boolean(questProgressMap[gameId]?.cleared);
  };

  const completedCount = useMemo(() => {
    const persistedCleared = QUEST_NODES.filter((n) => Boolean(questProgressMap[n.gameId]?.cleared)).length;
    if (persistedCleared > 0) return persistedCleared;
    const fromDaily = Math.max(0, unlockedTodayLevel - 1);
    const fromTier = Math.max(0, Math.floor((currentTier - 1) * 1.3));
    const fromBpi = Math.max(0, Math.floor((currentBPI - 550) / 36));
    return Math.min(
      QUEST_NODES.length,
      Math.max(fromDaily, Math.min(QUEST_NODES.length - 1, Math.max(fromTier, fromBpi)))
    );
  }, [questProgressMap, currentBPI, currentTier, unlockedTodayLevel]);

  const activeNodeIndex = useMemo(() => {
    const firstUncleared = QUEST_NODES.findIndex((n) => !questProgressMap[n.gameId]?.cleared);
    if (Object.keys(questProgressMap).length > 0 && firstUncleared >= 0) {
      return firstUncleared;
    }
    return Math.min(QUEST_NODES.length - 1, completedCount);
  }, [questProgressMap, completedCount]);

  const [selectedNodeNum, setSelectedNodeNum] = useState<number>(QUEST_NODES[activeNodeIndex].num);

  // Smoothly scroll the active NEXT quest node into view when opening the Roadmap page
  useEffect(() => {
    const timer = window.setTimeout(() => {
      activeNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 280);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedNode =
    QUEST_NODES.find((n) => n.num === selectedNodeNum) || QUEST_NODES[activeNodeIndex];
  const selectedIdx = QUEST_NODES.findIndex((n) => n.num === selectedNode.num);
  const selectedZone =
    QUEST_ZONES.find((z) => z.zone === selectedNode.zone) || QUEST_ZONES[QUEST_ZONES.length - 1];

  const getNodeStatus = (idx: number): 'done' | 'active' | 'locked' => {
    const node = QUEST_NODES[idx];
    if (getIsNodePersistedCleared(node.gameId)) return 'done';
    if (Object.keys(questProgressMap).length === 0 && idx < completedCount) return 'done';
    if (idx === activeNodeIndex) return 'active';
    return 'locked';
  };

  const getNodeStars = (idx: number): number => {
    const node = QUEST_NODES[idx];
    const saved = questProgressMap[node.gameId]?.stars;
    if (saved !== undefined && saved > 0) return Math.min(3, saved);
    if (Object.keys(questProgressMap).length === 0 && idx < completedCount) {
      return idx % 4 === 1 ? 2 : 3;
    }
    return 0;
  };

  const totalStars = QUEST_NODES.reduce((sum, _, idx) => sum + getNodeStars(idx), 0);
  const maxStars = QUEST_NODES.length * 3;
  const progressPct = Math.round((completedCount / QUEST_NODES.length) * 100);
  const selectedStatus = getNodeStatus(selectedIdx);

  const toggleDrawer = (drawer: 'assessment' | 'matrix' | 'track') => {
    triggerHaptic('tap');
    setOpenDrawer((prev) => (prev === drawer ? null : drawer));
  };

  const SelectedIcon = selectedNode.Icon;

  return (
    <div className="w-full space-y-6 max-w-6xl mx-auto py-1">
      {/* 1. FIRST THING ON THE PAGE: Bespoke Cogfit Cognitive Quest Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Original Illustrated Cogfit Quest Map Canvas */}
        <div className="lg:col-span-7 xl:col-span-7">
          <div className="relative w-full max-w-[540px] mx-auto rounded-3xl overflow-hidden border border-[#E8E8F0] shadow-xl shadow-[#1E1B4B]/10 bg-[#FAF9F5]">
            {/* Compact Top Title Strip INSIDE the Map Header */}
            <div className="absolute top-0 left-0 right-0 z-20 px-4 py-3 flex items-center justify-between gap-2 bg-gradient-to-b from-[#1E1B4B] via-[#1E1B4B]/90 to-transparent text-white">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#F97360] flex items-center justify-center shrink-0 shadow-sm">
                  <Crown className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FDE68A] block">
                    Cogfit Quest Map
                  </span>
                  <h2 className="text-sm font-extrabold text-white truncate">
                    Road to Brain Summit
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 text-[11px] font-extrabold tabular-nums">
                <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white flex items-center gap-1">
                  <Star className="w-3 h-3 text-[#FDE68A] fill-[#FDE68A]" />
                  {totalStars}/{maxStars}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#635BFF] text-white">
                  {progressPct}%
                </span>
              </div>
            </div>

            {/* Aspect-locked Illustrated SVG + Interactive HTML Node Layer */}
            <div className="relative w-full aspect-[480/1180]">
              {/* Custom Cogfit Biome Landscape & Winding Stone Path SVG */}
              <svg
                viewBox="0 0 480 1180"
                className="w-full h-full block select-none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  {/* Vertical Biome Sky & Terrain Gradient */}
                  <linearGradient id="cogfitWorldBg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1E1B4B" />
                    <stop offset="12%" stopColor="#4338CA" />
                    <stop offset="22%" stopColor="#E0F2FE" />
                    <stop offset="40%" stopColor="#ECFDF5" />
                    <stop offset="59%" stopColor="#D1FAE5" />
                    <stop offset="76%" stopColor="#EFEBFF" />
                    <stop offset="92%" stopColor="#FFF2F0" />
                    <stop offset="100%" stopColor="#FEF3C7" />
                  </linearGradient>

                  <linearGradient id="cogfitPathFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FDE68A" />
                    <stop offset="50%" stopColor="#F5F3EC" />
                    <stop offset="100%" stopColor="#F3E8D8" />
                  </linearGradient>

                  <linearGradient id="cogfitRiver" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7DD3FC" />
                    <stop offset="50%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#60A5FA" />
                  </linearGradient>
                </defs>

                {/* Base Biome Background */}
                <rect x="0" y="0" width="480" height="1180" fill="url(#cogfitWorldBg)" />

                {/* Subtle Top Stars in Midnight Indigo Summit Sky */}
                <g fill="#FDE68A" opacity="0.65">
                  <circle cx="58" cy="54" r="2.2" />
                  <circle cx="112" cy="86" r="1.5" />
                  <circle cx="168" cy="48" r="2" />
                  <circle cx="312" cy="56" r="1.8" />
                  <circle cx="378" cy="82" r="2.4" />
                  <circle cx="424" cy="44" r="1.6" />
                  <circle cx="84" cy="126" r="1.4" />
                  <circle cx="404" cy="128" r="1.8" />
                </g>

                {/* Summit Mountain Peaks */}
                <polygon points="0,255 125,115 240,185 365,105 480,250 480,295 0,295" fill="#EDE9FE" opacity="0.65" />
                <polygon points="105,270 240,78 380,270" fill="#FFFFFF" opacity="0.92" />
                <polygon points="195,142 240,78 286,142 260,136 240,148 218,135" fill="#635BFF" opacity="0.18" />

                {/* Summit Observatory Dome */}
                <g transform="translate(240, 68)">
                  <rect x="-26" y="-8" width="52" height="26" rx="6" fill="#FFFFFF" stroke="#1E1B4B" strokeWidth="2" />
                  <path d="M -24 -8 A 24 22 0 0 1 24 -8 Z" fill="#635BFF" stroke="#1E1B4B" strokeWidth="2" />
                  <circle cx="0" cy="-16" r="5" fill="#FDE68A" />
                  <rect x="-7" y="4" width="14" height="14" rx="4" fill="#F97360" />
                </g>

                {/* Zone 4: Chrono Ridge Clouds & Rolling Hills */}
                <path d="M0,455 Q120,410 260,445 T480,430 L480,515 L0,515 Z" fill="#BAE6FD" opacity="0.45" />
                <ellipse cx="78" cy="316" rx="42" ry="15" fill="#FFFFFF" opacity="0.72" />
                <ellipse cx="408" cy="296" rx="46" ry="16" fill="#FFFFFF" opacity="0.72" />

                {/* Zone 3: Logic River Winding Across Canvas */}
                <path
                  d="M-10,636 Q110,602 240,632 T490,618 L490,658 Q360,672 240,644 T-10,668 Z"
                  fill="url(#cogfitRiver)"
                  opacity="0.78"
                />
                {/* Wooden Bridge at Logic Gates crossing */}
                <g transform="translate(240, 636) rotate(-4)">
                  <rect x="-28" y="-12" width="56" height="24" rx="5" fill="#D97706" opacity="0.88" />
                  <line x1="-18" y1="-12" x2="-18" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                  <line x1="-6" y1="-12" x2="-6" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                  <line x1="6" y1="-12" x2="6" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                  <line x1="18" y1="-12" x2="18" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                </g>

                {/* Zone 2: Memory Maze Geometric Hedge Blocks */}
                <g fill="#C4B5FD" opacity="0.42">
                  <rect x="34" y="790" width="64" height="14" rx="7" />
                  <rect x="34" y="790" width="14" height="58" rx="7" />
                  <rect x="34" y="834" width="48" height="14" rx="7" />
                  <rect x="394" y="758" width="56" height="14" rx="7" />
                  <rect x="436" y="758" width="14" height="58" rx="7" />
                  <rect x="380" y="802" width="70" height="14" rx="7" />
                </g>

                {/* Zone 1: Focus Meadow Soft Rolling Hills */}
                <path d="M0,1040 Q140,985 280,1030 T480,1010 L480,1180 L0,1180 Z" fill="#FDE68A" opacity="0.28" />
                <circle cx="418" cy="1090" r="32" fill="#FECACA" opacity="0.45" />
                <circle cx="56" cy="1126" r="26" fill="#FDE68A" opacity="0.45" />
                <circle cx="62" cy="968" r="18" fill="#A7F3D0" opacity="0.55" />
                <circle cx="426" cy="952" r="20" fill="#A7F3D0" opacity="0.55" />

                {/* Subtle Zone Divider Contours */}
                <line x1="20" y1="300" x2="460" y2="300" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 6" opacity="0.45" />
                <line x1="20" y1="538" x2="460" y2="538" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 6" opacity="0.35" />
                <line x1="20" y1="742" x2="460" y2="742" stroke="#A78BFA" strokeWidth="1" strokeDasharray="4 6" opacity="0.35" />
                <line x1="20" y1="956" x2="460" y2="956" stroke="#FCA5A5" strokeWidth="1" strokeDasharray="4 6" opacity="0.4" />

                {/* Winding Cobblestone Quest Path: Outer Shadow + Cream Road + Dashed Center */}
                <path
                  d={QUEST_PATH_D}
                  fill="none"
                  stroke="#1E1B4B"
                  strokeWidth="36"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.1"
                />
                <path
                  d={QUEST_PATH_D}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="30"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.95"
                />
                <path
                  d={QUEST_PATH_D}
                  fill="none"
                  stroke="url(#cogfitPathFill)"
                  strokeWidth="24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={QUEST_PATH_D}
                  fill="none"
                  stroke="#635BFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 10"
                  opacity="0.45"
                />
              </svg>

              {/* Floating Zone Signpost Pills */}
              {QUEST_ZONES.map((zone) => (
                <div
                  key={zone.zone}
                  style={{ top: `${zone.yLabelPct}%` }}
                  className={`absolute z-10 pointer-events-none px-2.5 py-1 rounded-xl shadow-sm border border-white/80 backdrop-blur-sm ${zone.badgeBg} ${zone.badgeText} ${
                    zone.align === 'left' ? 'left-3' : 'right-3'
                  }`}
                >
                  <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-80 block leading-none">
                    Zone {zone.zone}
                  </span>
                  <span className="text-[11px] font-extrabold leading-tight block">
                    {zone.title}
                  </span>
                </div>
              ))}

              {/* Interactive Cogfit Game Quest Nodes (1..15) */}
              {QUEST_NODES.map((node, idx) => {
                const status = getNodeStatus(idx);
                const isSelected = selectedNode.num === node.num;
                const stars = getNodeStars(idx);
                const zoneMeta =
                  QUEST_ZONES.find((z) => z.zone === node.zone) || QUEST_ZONES[0];
                const NodeIcon = node.Icon;

                return (
                  <div
                    key={node.num}
                    ref={status === 'active' ? activeNodeRef : undefined}
                    style={{ left: `${node.xPct}%`, top: `${node.yPct}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center ${
                      isSelected ? 'z-30' : status === 'active' ? 'z-20' : 'z-10'
                    }`}
                  >
                    {/* Active NEXT bounce pointer */}
                    {status === 'active' && (
                      <span className="mb-1 px-2 py-0.5 rounded-full bg-[#F97360] text-white text-[9px] font-extrabold uppercase tracking-wider shadow-md animate-bounce whitespace-nowrap">
                        Next
                      </span>
                    )}

                    {/* 3 Stars Arc above node */}
                    {status !== 'active' && (
                      <div className="flex items-center gap-0.5 mb-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 sm:w-3 sm:h-3 drop-shadow-sm ${
                              s <= stars
                                ? 'text-[#F59E0B] fill-[#FBBF24]'
                                : 'text-white/90 fill-white/60'
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {/* Tactile Circular Node Button */}
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setSelectedNodeNum(node.num);
                      }}
                      className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border-4 flex flex-col items-center justify-center transition-all cursor-pointer shadow-lg active:scale-95 ${
                        isSelected
                          ? 'bg-[#635BFF] border-white text-white ring-4 ring-[#635BFF]/40 scale-110'
                          : status === 'done'
                          ? 'bg-[#10B981] border-white text-white hover:scale-105'
                          : status === 'active'
                          ? `${zoneMeta.nodeBg} border-white text-white ring-4 ring-[#F97360]/45 scale-105`
                          : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-[#635BFF]/50 hover:scale-105'
                      }`}
                      aria-label={`Stage ${node.num}: ${node.title}`}
                    >
                      <NodeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span className="text-[9px] font-extrabold leading-none tabular-nums mt-0.5 opacity-95">
                        {node.num}
                      </span>

                      {status === 'done' && (
                        <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-white text-[#059669] flex items-center justify-center shadow-sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {status === 'locked' && (
                        <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#1E1B4B] text-white flex items-center justify-center shadow-sm">
                          <Lock className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>

                    {/* Crisp Compact Cogfit Game Label Pill */}
                    <span
                      className={`mt-1 px-2 py-0.5 rounded-lg text-[9px] sm:text-[10px] font-extrabold whitespace-nowrap shadow-sm border ${
                        isSelected
                          ? 'bg-[#1E1B4B] text-white border-[#1E1B4B]'
                          : 'bg-white/95 text-[#1E1B4B] border-[#E8E8F0]'
                      }`}
                    >
                      {node.shortName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Active Quest Briefing, Side Quests & Full Zone Index */}
        <div className="lg:col-span-5 xl:col-span-5 space-y-4 lg:sticky lg:top-20">
          {/* Selected Quest Node Card */}
          <div className="bg-white border border-[#E8E8F0] rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm ${selectedZone.nodeBg}`}
                >
                  <SelectedIcon className="w-6 h-6" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${selectedZone.badgeBg} ${selectedZone.badgeText}`}
                    >
                      Zone {selectedZone.zone} · {selectedNode.questType}
                    </span>
                    <span className="text-[11px] font-bold text-[#7C7B99] tabular-nums">
                      #{selectedNode.num}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1E1B4B] leading-snug">
                    {selectedNode.title}
                  </h3>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#5C5B7A] leading-relaxed">
              {selectedNode.goal}
            </p>

            {/* Rewards & Stars Row */}
            <div className="flex items-center justify-between gap-2 bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#059669]">
                <Trophy className="w-4 h-4 text-[#F59E0B]" />
                <span className="tabular-nums">+{selectedNode.rewardBpi} BPI</span>
                <span className="text-[#CBD5E1]">·</span>
                <span className="text-[#635BFF] tabular-nums">+{selectedNode.xp} XP</span>
              </div>

              <div className="flex items-center gap-0.5">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= getNodeStars(selectedIdx)
                        ? 'text-[#F59E0B] fill-[#FBBF24]'
                        : 'text-[#CBD5E1]'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                triggerHaptic('correct');
                if (onLaunchGame) onLaunchGame(selectedNode.gameId);
              }}
              className={`w-full py-3 px-5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm ${
                selectedStatus === 'done'
                  ? 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46]'
                  : selectedStatus === 'active'
                  ? 'bg-[#635BFF] hover:bg-[#5148E5] text-white'
                  : 'bg-[#1E1B4B] hover:bg-[#635BFF] text-white'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {selectedStatus === 'done'
                  ? 'Replay Quest Stage'
                  : selectedStatus === 'active'
                  ? 'Start Quest Stage'
                  : 'Practice Ahead'}
              </span>
            </button>
          </div>

          {/* Family & Junior Side Quests */}
          <div className="bg-white border border-[#E8E8F0] rounded-3xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-[#1E1B4B] flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-[#F97360]" />
                <span>Side Quests</span>
              </h4>
              <span className="text-[11px] font-semibold text-[#7C7B99]">
                Play anytime
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {SIDE_QUESTS.map((sq) => {
                const SqIcon = sq.Icon;
                return (
                  <button
                    key={sq.id}
                    onClick={() => {
                      triggerHaptic('correct');
                      if (onLaunchGame) onLaunchGame(sq.id);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all hover:shadow-sm cursor-pointer flex items-center justify-between gap-3 ${sq.bg}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${sq.iconBg}`}
                      >
                        <SqIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider block ${sq.badge}`}>
                          {sq.subtitle}
                        </span>
                        <span className="text-xs font-extrabold text-[#1E1B4B] block truncate">
                          {sq.title}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] font-extrabold text-[#059669] tabular-nums shrink-0">
                      +{sq.rewardBpi} BPI
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zone Progress Overview */}
          <div className="bg-white border border-[#E8E8F0] rounded-3xl p-5 shadow-sm space-y-3">
            <h4 className="text-sm font-extrabold text-[#1E1B4B]">Zone Progress</h4>
            <div className="space-y-2.5">
              {[...QUEST_ZONES].reverse().map((zone) => {
                const zNodes = QUEST_NODES.filter((n) => n.zone === zone.zone);
                const cleared = zNodes.filter((n) => {
                  const globalIdx = QUEST_NODES.findIndex((all) => all.num === n.num);
                  return getNodeStatus(globalIdx) === 'done';
                }).length;
                const pct = Math.round((cleared / zNodes.length) * 100);
                const isZoneComplete = cleared === zNodes.length;
                const isClaimed = claimedZones.includes(zone.zone);

                return (
                  <div
                    key={zone.zone}
                    className="p-2.5 rounded-xl hover:bg-[#FAF9F5] transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <button
                        onClick={() => {
                          triggerHaptic('tap');
                          setSelectedNodeNum(zNodes[0].num);
                        }}
                        className="font-extrabold text-[#1E1B4B] truncate cursor-pointer hover:text-[#635BFF]"
                      >
                        Z{zone.zone} · {zone.title}
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        {isZoneComplete && onClaimZoneReward && !isClaimed && (
                          <button
                            onClick={() => {
                              triggerHaptic('levelUp');
                              onClaimZoneReward(zone.zone, 75);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#F97360] hover:bg-[#EA614E] text-white text-[10px] font-extrabold cursor-pointer"
                          >
                            Claim +75
                          </button>
                        )}
                        {isZoneComplete && isClaimed && (
                          <span className="text-[10px] font-bold text-[#059669]">Claimed</span>
                        )}
                        <span className="font-bold text-[#5C5B7A] tabular-nums">
                          {cleared}/{zNodes.length}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-[#F1F0F7] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: zone.accentHex }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2. BELOW THE MAP: Compact Personal Growth Controls (Assessment, Index Matrix, Track, User) */}
      <div className="bg-white border border-[#E8E8F0] rounded-3xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#635BFF] block">
              Personal Growth Tools
            </span>
            <p className="text-xs text-[#5C5B7A]">
              Expand Assessment, Diagnostic Index Matrix, or Age Track anytime.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => toggleDrawer('assessment')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap border ${
                openDrawer === 'assessment'
                  ? 'bg-[#635BFF] text-white border-[#635BFF]'
                  : 'bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#1E1B4B] border-[#E8E8F0]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Assessment</span>
              {openDrawer === 'assessment' ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={() => toggleDrawer('matrix')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap border ${
                openDrawer === 'matrix'
                  ? 'bg-[#635BFF] text-white border-[#635BFF]'
                  : 'bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#1E1B4B] border-[#E8E8F0]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Index Matrix</span>
              {openDrawer === 'matrix' ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={() => toggleDrawer('track')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap border ${
                openDrawer === 'track'
                  ? 'bg-[#635BFF] text-white border-[#635BFF]'
                  : 'bg-[#FAF9F5] hover:bg-[#EFEBFF] text-[#1E1B4B] border-[#E8E8F0]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Age Track</span>
            </button>

            {onOpenMultiUserModal && (
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  onOpenMultiUserModal();
                }}
                className="px-3 py-2 rounded-xl bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5 text-[#F97360]" />
                <span>{activeProfileName}</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable 1: Assessment Panel */}
        {openDrawer === 'assessment' && (
          <div className="bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="font-extrabold text-[#635BFF] uppercase tracking-wider">
                  Intake Calibration
                </span>
                {activeProfile?.iqAssessment ? (
                  <span className="px-2 py-0.5 rounded-lg bg-[#D1FAE5] text-[#065F46] font-bold tabular-nums">
                    IQ {activeProfile.iqAssessment.score} · BPI {activeProfile.iqAssessment.bpi}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] text-[#92400E] font-bold">
                    Assessment Pending
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C5B7A] leading-relaxed max-w-xl">
                {activeProfile?.iqAssessment
                  ? `Primary focus: ${activeProfile.iqAssessment.primaryFocus}. Recalibrate anytime to tailor quest pacing.`
                  : 'Complete a quick baseline assessment to personalize your starting quest zone and difficulty.'}
              </p>
            </div>

            {onOpenOnboardingAssessment && (
              <button
                onClick={() => {
                  triggerHaptic('tap');
                  onOpenOnboardingAssessment();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold text-xs shadow-sm cursor-pointer shrink-0 flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {activeProfile?.iqAssessment ? 'Recalibrate Path' : 'Start Assessment'}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Expandable 2: Diagnostic Index Matrix */}
        {openDrawer === 'matrix' && (
          <div className="bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-[#1E1B4B] flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#635BFF]" />
                <span>Diagnostic Index Matrix</span>
              </h3>
              <span className="text-xs font-bold text-[#635BFF] tabular-nums">
                Tier {currentTier} · BPI {Math.round(currentBPI)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {(Object.keys(cognitiveIndex) as Array<keyof CognitiveIndexMatrix>).map((key) => {
                const val = cognitiveIndex[key] || 650;
                const pillar = getPillarLabel(key);
                if (!pillar) return null;
                const IconComp = pillar.icon;
                const pct = Math.min(100, Math.max(12, ((val - 400) / 600) * 100));

                return (
                  <div
                    key={key}
                    className="p-3 rounded-xl bg-white border border-[#E8E8F0] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <IconComp className={`w-3.5 h-3.5 shrink-0 ${pillar.textColor}`} />
                      <span className="font-extrabold text-xs text-[#1E1B4B] tabular-nums">
                        {Math.round(val)}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#1E1B4B] block truncate">
                      {pillar.name}
                    </span>
                    <div className="w-full bg-[#E8E8F0] h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`${pillar.barColor} h-full rounded-full transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Expandable 3: Lifespan Age Track */}
        {openDrawer === 'track' && (
          <div className="bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl p-4 space-y-3">
            <div className="text-xs font-extrabold text-[#1E1B4B]">
              Active Lifespan Track:{' '}
              <span className="text-[#635BFF]">{currentBracket.name}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(AGE_BRACKETS) as AgeBracketKey[]).map((key) => {
                const cfg = AGE_BRACKETS[key];
                const isSelected = activeAgeBracket === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      triggerHaptic('selection');
                      if (onSelectAgeBracket) onSelectAgeBracket(key);
                      setOpenDrawer(null);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#635BFF] text-white'
                        : 'bg-white border border-[#E8E8F0] text-[#1E1B4B] hover:bg-[#EFEBFF]'
                    }`}
                  >
                    {cfg.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

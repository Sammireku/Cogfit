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
  Gem,
  Blocks,
  Waypoints,
  LayoutGrid,
} from 'lucide-react';
import { CognitiveIndexMatrix, AgeBracketKey } from '../types/godot';
import { UserProfileAccount } from '../types/multiuser';
import { AGE_BRACKETS } from '../data/profiles';
import {
  ROADMAP_STAGES,
  ROADMAP_ZONES,
  GROWTH_LEVELS,
  computeRoadmapState,
  getGrowthLevelMeta,
  RoadmapStageDef,
} from '../data/roadmapPath';
import { getUserGameLevelProgress } from '../services/progressiveGameService';
import { ResponsiveModalShell } from './ResponsiveModalShell';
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

interface QuestNode extends RoadmapStageDef {
  Icon: React.ElementType;
}

const STAGE_ICONS: Record<string, React.ElementType> = {
  stroop: Zap,
  inhibitionimpulse: ShieldAlert,
  strooptask: Target,
  memory: Grid3X3,
  spatialgrid: Compass,
  prismmatch: Gem,
  pipeflow: Waypoints,
  nback: Brain,
  taskswitcher: RefreshCw,
  taskmatrix: GitBranch,
  blockdrop: Blocks,
  tileslide: LayoutGrid,
  matrixreasoning: Puzzle,
  speedmatch: Eye,
  symbolsearch: Hash,
  auditorypitch: Volume2,
  wordsynapse: BookOpen,
  spatialorientation: Rotate3D,
  complexpattern: Crown,
};

const QUEST_ZONES = ROADMAP_ZONES;

const QUEST_NODES: QuestNode[] = ROADMAP_STAGES.map((stage) => ({
  ...stage,
  Icon: STAGE_ICONS[stage.gameId] || Sparkles,
}));

// Side Quests mapped along the Cogfit world (Family Co-op & Junior Zone)
const SIDE_QUESTS = [
  {
    id: 'coop',
    title: 'Parent-Child Duo Sync',
    subtitle: '2-Player Co-op Side Quest',
    gameType: 'Social Co-op · Side Quest',
    goal: 'Play together on one screen to build coupled timing & teamwork.',
    rewardBpi: 40,
    xp: 180,
    bg: 'bg-[#FFF2F0] border-[#FECACA]',
    iconBg: 'bg-[#F97360] text-white',
    badge: 'text-[#9A3412]',
    Icon: HeartHandshake,
  },
  {
    id: 'kids',
    title: 'Junior Brain Zone',
    subtitle: 'Playful Ages 6–12 Side Quest',
    gameType: 'Junior Multi-Modal · Side Quest',
    goal: 'Gentle multimodal mini-games designed for young explorers.',
    rewardBpi: 30,
    xp: 150,
    bg: 'bg-[#FEF3C7] border-[#FDE68A]',
    iconBg: 'bg-[#F59E0B] text-white',
    badge: 'text-[#92400E]',
    Icon: Smile,
  },
];

// Smooth cubic bezier SVG path connecting all 19 nodes -> Summit Observatory (480x1320 viewBox)
const QUEST_PATH_D = [
  'M 106 1228', // 1 (22%, 93%)
  'C 178 1218, 212 1206, 250 1195', // 2 (52%, 90.5%)
  'C 314 1178, 368 1168, 374 1148', // 3 (78%, 87%)
  'C 380 1102, 108 1094, 115 1063', // 4 (24%, 80.5%)
  'C 122 1034, 206 1036, 250 1023', // 5 (52%, 77.5%)
  'C 308 1008, 374 1000, 374 977', // 6 Prism Match (78%, 74%)
  'C 374 938, 308 922, 250 904', // 7 Pipe Flow (52%, 68.5%)
  'C 188 884, 112 868, 115 838', // 8 Dual N-Back (24%, 63.5%)
  'C 118 806, 198 796, 250 779', // 9 Task Switcher (52%, 59%)
  'C 306 760, 374 754, 374 733', // 10 Logic Gates (78%, 55.5%)
  'C 374 694, 306 680, 250 660', // 11 Block Drop (52%, 50%)
  'C 188 638, 112 630, 115 601', // 12 Tile Slide (24%, 45.5%)
  'C 118 568, 200 558, 250 535', // 13 Raven's Matrix (52%, 40.5%)
  'C 308 510, 376 504, 374 482', // 14 Speed Match (78%, 36.5%)
  'C 372 444, 302 436, 240 416', // 15 Symbol Coding (50%, 31.5%)
  'C 178 396, 112 384, 115 356', // 16 Pitch Acuity (24%, 27%)
  'C 118 324, 214 316, 278 297', // 17 Word Synapse (58%, 22.5%)
  'C 226 268, 144 260, 144 231', // 18 3D Rotation (30%, 17.5%)
  'C 144 188, 232 184, 240 145', // 19 Summit Pattern (50%, 11%)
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

  const claimedZones = activeProfile?.claimedZoneRewards || [];
  const roadmapState = useMemo(() => computeRoadmapState(activeProfile), [activeProfile]);

  const completedCount = roadmapState.completedCount;
  const [popupNodeNum, setPopupNodeNum] = useState<number | null>(null);
  const [popupSideQuestId, setPopupSideQuestId] = useState<string | null>(null);

  // Smoothly scroll the active NEXT quest node into view when opening the Roadmap page
  useEffect(() => {
    const timer = window.setTimeout(() => {
      activeNodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 280);
    return () => window.clearTimeout(timer);
  }, []);

  const popupNode = popupNodeNum !== null
    ? QUEST_NODES.find((n) => n.num === popupNodeNum) || null
    : null;
  const popupNodeIdx = popupNode ? QUEST_NODES.findIndex((n) => n.num === popupNode.num) : -1;
  const popupZone = popupNode
    ? QUEST_ZONES.find((z) => z.zone === popupNode.zone) || QUEST_ZONES[QUEST_ZONES.length - 1]
    : null;
  const popupGrowth = popupNode ? getGrowthLevelMeta(popupNode.growthLevel) : null;
  const popupStatus = popupNodeIdx >= 0 ? roadmapState.getStatus(popupNodeIdx) : 'locked';
  const popupGameProgress = popupNode
    ? getUserGameLevelProgress(activeProfile, popupNode.gameId)
    : null;

  const popupSideQuest = popupSideQuestId
    ? SIDE_QUESTS.find((sq) => sq.id === popupSideQuestId) || null
    : null;
  const popupSideProgress = popupSideQuest
    ? getUserGameLevelProgress(activeProfile, popupSideQuest.id)
    : null;

  const getNodeStatus = roadmapState.getStatus;
  const getNodeStars = roadmapState.getStars;
  const totalStars = roadmapState.totalStars;
  const maxStars = roadmapState.maxStars;
  const progressPct = roadmapState.progressPct;

  const toggleDrawer = (drawer: 'assessment' | 'matrix' | 'track') => {
    triggerHaptic('tap');
    setOpenDrawer((prev) => (prev === drawer ? null : drawer));
  };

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
            <div className="relative w-full aspect-[480/1320]">
              {/* Custom Cogfit Biome Landscape & Winding Stone Path SVG */}
              <svg
                viewBox="0 0 480 1320"
                className="w-full h-full block select-none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  {/* Vertical Biome Sky & Terrain Gradient */}
                  <linearGradient id="cogfitWorldBg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1E1B4B" />
                    <stop offset="10%" stopColor="#4338CA" />
                    <stop offset="20%" stopColor="#E0F2FE" />
                    <stop offset="38%" stopColor="#ECFDF5" />
                    <stop offset="56%" stopColor="#D1FAE5" />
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
                <rect x="0" y="0" width="480" height="1320" fill="url(#cogfitWorldBg)" />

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
                <path d="M0,480 Q120,435 260,470 T480,455 L480,545 L0,545 Z" fill="#BAE6FD" opacity="0.45" />
                <ellipse cx="78" cy="340" rx="42" ry="15" fill="#FFFFFF" opacity="0.72" />
                <ellipse cx="408" cy="318" rx="46" ry="16" fill="#FFFFFF" opacity="0.72" />

                {/* Zone 3: Logic River Winding Across Canvas */}
                <path
                  d="M-10,700 Q110,666 240,696 T490,682 L490,724 Q360,738 240,710 T-10,734 Z"
                  fill="url(#cogfitRiver)"
                  opacity="0.78"
                />
                {/* Wooden Bridge */}
                <g transform="translate(240, 700) rotate(-4)">
                  <rect x="-28" y="-12" width="56" height="24" rx="5" fill="#D97706" opacity="0.88" />
                  <line x1="-18" y1="-12" x2="-18" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                  <line x1="-6" y1="-12" x2="-6" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                  <line x1="6" y1="-12" x2="6" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                  <line x1="18" y1="-12" x2="18" y2="12" stroke="#FEF3C7" strokeWidth="2" opacity="0.8" />
                </g>

                {/* Zone 2: Memory Maze Geometric Hedge Blocks */}
                <g fill="#C4B5FD" opacity="0.42">
                  <rect x="34" y="885" width="64" height="14" rx="7" />
                  <rect x="34" y="885" width="14" height="58" rx="7" />
                  <rect x="34" y="929" width="48" height="14" rx="7" />
                  <rect x="394" y="850" width="56" height="14" rx="7" />
                  <rect x="436" y="850" width="14" height="58" rx="7" />
                  <rect x="380" y="894" width="70" height="14" rx="7" />
                </g>

                {/* Zone 1: Focus Meadow Soft Rolling Hills */}
                <path d="M0,1170 Q140,1115 280,1160 T480,1140 L480,1320 L0,1320 Z" fill="#FDE68A" opacity="0.28" />
                <circle cx="418" cy="1220" r="32" fill="#FECACA" opacity="0.45" />
                <circle cx="56" cy="1256" r="26" fill="#FDE68A" opacity="0.45" />
                <circle cx="62" cy="1098" r="18" fill="#A7F3D0" opacity="0.55" />
                <circle cx="426" cy="1082" r="20" fill="#A7F3D0" opacity="0.55" />

                {/* Subtle Zone Divider Contours */}
                <line x1="20" y1="272" x2="460" y2="272" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 6" opacity="0.45" />
                <line x1="20" y1="506" x2="460" y2="506" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 6" opacity="0.35" />
                <line x1="20" y1="812" x2="460" y2="812" stroke="#A78BFA" strokeWidth="1" strokeDasharray="4 6" opacity="0.35" />
                <line x1="20" y1="1102" x2="460" y2="1102" stroke="#FCA5A5" strokeWidth="1" strokeDasharray="4 6" opacity="0.4" />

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

              {/* Floating Zone & Growth Level Signposts */}
              {QUEST_ZONES.map((zone) => (
                <div
                  key={zone.zone}
                  style={{ top: `${zone.yLabelPct}%` }}
                  className={`absolute z-10 pointer-events-none px-2.5 py-1 rounded-xl shadow-sm border border-white/80 backdrop-blur-sm ${zone.badgeBg} ${zone.badgeText} ${
                    zone.align === 'left' ? 'left-3' : 'right-3'
                  }`}
                >
                  <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-80 block leading-none">
                    Level {zone.zone}
                  </span>
                  <span className="text-[11px] font-extrabold leading-tight block">
                    {zone.title}
                  </span>
                </div>
              ))}

              {/* Interactive Cogfit Game Quest Nodes (1..17) */}
              {QUEST_NODES.map((node, idx) => {
                const status = getNodeStatus(idx);
                const isSelected = popupNodeNum === node.num;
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

                    {/* Tactile Circular Node Button — opens game popup modal */}
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setPopupSideQuestId(null);
                        setPopupNodeNum(node.num);
                      }}
                      className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-full border-4 flex flex-col items-center justify-center transition-all cursor-pointer shadow-lg active:scale-95 ${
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
                      <NodeIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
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

                    {/* Crisp Compact Cogfit Game Label */}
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

        {/* RIGHT: Growth Level Ladder linked to Roadmap + Side Quests */}
        <div className="lg:col-span-5 xl:col-span-5 space-y-4 lg:sticky lg:top-20">
          {/* Growth Level Ladder (1-to-1 with Roadmap Zones) */}
          <div className="bg-white border border-[#E8E8F0] rounded-3xl p-5 shadow-sm space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#635BFF] block">
                  Growth Progression
                </span>
                <h4 className="text-base font-extrabold text-[#1E1B4B]">
                  Growth Level Ladder
                </h4>
                <p className="text-xs text-[#5C5B7A] mt-0.5">
                  Tap any stage on the map or below to view details and play.
                </p>
              </div>
              <span className="text-xs font-extrabold text-[#635BFF] tabular-nums shrink-0">
                {completedCount}/{ROADMAP_STAGES.length}
              </span>
            </div>

            <div className="space-y-3">
              {GROWTH_LEVELS.map((gl) => {
                const glNodes = QUEST_NODES.filter((n) => n.growthLevel === gl.level);
                const cleared = glNodes.filter((n) => {
                  const globalIdx = QUEST_NODES.findIndex((all) => all.num === n.num);
                  return getNodeStatus(globalIdx) === 'done';
                }).length;
                const pct = Math.round((cleared / glNodes.length) * 100);
                const isZoneComplete = cleared === glNodes.length;
                const isClaimed = claimedZones.includes(gl.level);
                const isCurrentGL = roadmapState.activeGrowthLevel.level === gl.level && !roadmapState.allCleared;

                return (
                  <div
                    key={gl.level}
                    className={`p-3 rounded-2xl border space-y-2 transition-colors ${
                      isCurrentGL
                        ? 'bg-[#FAF9FF] border-[#C4B5FD]'
                        : 'bg-[#FAF9F5]/80 border-[#E8E8F0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E1B4B]">
                          <span>Level {gl.level} · {gl.shortTitle}</span>
                          {isCurrentGL && (
                            <span className="text-[10px] font-bold text-[#635BFF]">Current</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#5C5B7A] truncate">{gl.zoneTitle} · {gl.summary}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isZoneComplete && onClaimZoneReward && !isClaimed && (
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic('levelUp');
                              onClaimZoneReward(gl.level, 75);
                            }}
                            className="px-2 py-0.5 rounded-lg bg-[#F97360] hover:bg-[#EA614E] text-white text-[10px] font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            Claim +75
                          </button>
                        )}
                        {isZoneComplete && isClaimed && (
                          <span className="text-[10px] font-bold text-[#059669]">Claimed</span>
                        )}
                        <span className="text-xs font-bold text-[#5C5B7A] tabular-nums">
                          {cleared}/{glNodes.length}
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-1.5 bg-[#E8E8F0] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: gl.accentHex }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {glNodes.map((n) => {
                        const globalIdx = QUEST_NODES.findIndex((all) => all.num === n.num);
                        const st = getNodeStatus(globalIdx);
                        return (
                          <button
                            key={n.num}
                            type="button"
                            onClick={() => {
                              triggerHaptic('selection');
                              setPopupSideQuestId(null);
                              setPopupNodeNum(n.num);
                            }}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors border ${
                              st === 'done'
                                ? 'bg-[#D1FAE5] border-[#A7F3D0] text-[#065F46]'
                                : st === 'active'
                                ? 'bg-[#635BFF] border-[#635BFF] text-white'
                                : 'bg-white border-[#E8E8F0] text-[#5C5B7A] hover:border-[#635BFF]/40'
                            }`}
                          >
                            {st === 'done' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                            {st === 'locked' && <Lock className="w-3 h-3 shrink-0 opacity-70" />}
                            <span className="tabular-nums">#{n.num}</span>
                            <span>{n.shortName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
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
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      setPopupNodeNum(null);
                      setPopupSideQuestId(sq.id);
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
        </div>
      </div>

      {/* Selected Roadmap Stage Popup Modal */}
      {popupNode && popupZone && popupGrowth && (() => {
        const PopupIcon = popupNode.Icon;
        const playerLvl = Math.min(12, Math.max(1, popupGameProgress?.maxUnlockedLevel || 1));
        const stars = getNodeStars(popupNodeIdx);

        return (
          <ResponsiveModalShell
            isOpen
            onClose={() => setPopupNodeNum(null)}
            onBack={() => setPopupNodeNum(null)}
            onCancel={() => setPopupNodeNum(null)}
            backLabel="Close"
            cancelLabel="Cancel"
            hideBack
            variant="light"
            maxWidthClass="max-w-md"
            title={popupNode.title}
            subtitle={`${popupNode.gameType} · Stage #${popupNode.num}/${ROADMAP_STAGES.length}`}
            icon={
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xs ${popupZone.nodeBg}`}>
                <PopupIcon className="w-5 h-5" />
              </div>
            }
            footer={
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setPopupNodeNum(null);
                  }}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-slate-100 border border-[#E8E8F0] text-[#1E1B4B] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>

                {popupStatus === 'locked' ? (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('selection');
                      const frontier = roadmapState.activeStage;
                      setPopupNodeNum(null);
                      if (onLaunchGame) onLaunchGame(frontier.gameId);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span className="truncate">Play #{roadmapState.activeStage.num}: {roadmapState.activeStage.shortName}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('correct');
                      const targetId = popupNode.gameId;
                      setPopupNodeNum(null);
                      if (onLaunchGame) onLaunchGame(targetId);
                    }}
                    className="flex-1 py-3 px-5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Play Now</span>
                  </button>
                )}
              </div>
            }
          >
            <div className="space-y-4">
              {/* Structured Details: Name, Type, Growth Level & Player Level */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C7B99] block">
                    Game Type
                  </span>
                  <span className="font-extrabold text-[#1E1B4B] block leading-snug">
                    {popupNode.gameType}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C7B99] block">
                    Level
                  </span>
                  <span className="font-extrabold text-[#635BFF] block leading-snug tabular-nums">
                    Growth L{popupGrowth.level} · Game Lv {playerLvl}/12
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#5C5B7A]">
                  {popupGrowth.name} · {popupNode.questType}
                </span>
                <p className="text-xs sm:text-sm text-[#1E1B4B]/85 leading-relaxed">
                  {popupNode.goal}
                </p>
              </div>

              {/* Reward & Stars strip */}
              <div className="flex items-center justify-between gap-2 bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-[#059669]">
                  <Trophy className="w-4 h-4 text-[#F59E0B]" />
                  <span className="tabular-nums">+{popupNode.rewardBpi} BPI</span>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="text-[#635BFF] tabular-nums">+{popupNode.xp} XP</span>
                </div>

                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= stars ? 'text-[#F59E0B] fill-[#FBBF24]' : 'text-[#CBD5E1]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {popupStatus === 'locked' && (
                <div className="p-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-2.5 text-xs text-[#92400E]">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Stage #{popupNode.num} is locked. Clear{' '}
                    <strong>
                      Stage #{popupNode.num - 1} ({QUEST_NODES[popupNodeIdx - 1]?.shortName})
                    </strong>{' '}
                    first to unlock it on your Roadmap.
                  </span>
                </div>
              )}
            </div>
          </ResponsiveModalShell>
        );
      })()}

      {/* Side Quest Popup Modal */}
      {popupSideQuest && (() => {
        const SqIcon = popupSideQuest.Icon;
        const playerLvl = Math.min(12, Math.max(1, popupSideProgress?.maxUnlockedLevel || 1));

        return (
          <ResponsiveModalShell
            isOpen
            onClose={() => setPopupSideQuestId(null)}
            onCancel={() => setPopupSideQuestId(null)}
            cancelLabel="Cancel"
            hideBack
            variant="light"
            maxWidthClass="max-w-md"
            title={popupSideQuest.title}
            subtitle={popupSideQuest.gameType}
            icon={
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${popupSideQuest.iconBg}`}>
                <SqIcon className="w-5 h-5" />
              </div>
            }
            footer={
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setPopupSideQuestId(null);
                  }}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-slate-100 border border-[#E8E8F0] text-[#1E1B4B] text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('correct');
                    const id = popupSideQuest.id;
                    setPopupSideQuestId(null);
                    if (onLaunchGame) onLaunchGame(id);
                  }}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play Now</span>
                </button>
              </div>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C7B99] block">
                    Game Type
                  </span>
                  <span className="font-extrabold text-[#1E1B4B] block leading-snug">
                    {popupSideQuest.gameType}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C7B99] block">
                    Level
                  </span>
                  <span className="font-extrabold text-[#635BFF] block leading-snug tabular-nums">
                    Play Anytime · Lv {playerLvl}/12
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#1E1B4B]/85 leading-relaxed">
                {popupSideQuest.goal}
              </p>

              <div className="flex items-center gap-2 bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#059669]">
                <Trophy className="w-4 h-4 text-[#F59E0B]" />
                <span className="tabular-nums">+{popupSideQuest.rewardBpi} BPI</span>
                <span className="text-[#CBD5E1]">·</span>
                <span className="text-[#635BFF] tabular-nums">+{popupSideQuest.xp} XP</span>
              </div>
            </div>
          </ResponsiveModalShell>
        );
      })()}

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

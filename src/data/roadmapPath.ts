import { UserProfileAccount } from '../types/multiuser';

export type GameCategoryId =
  | 'executive'
  | 'memory'
  | 'speed'
  | 'reasoning'
  | 'visuospatial'
  | 'problem_solving'
  | 'social_junior';

export interface GrowthLevelDef {
  level: number;
  name: string;
  shortTitle: string;
  summary: string;
  zoneTitle: string;
  badgeBg: string;
  badgeText: string;
  accentHex: string;
  nodeBg: string;
  requiredCompletedStages: number;
}

export interface RoadmapZoneDef {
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

export interface RoadmapStageDef {
  num: number;
  zone: number;
  growthLevel: number;
  gameId: string;
  title: string;
  shortName: string;
  gameType: string;
  category: GameCategoryId;
  questType: 'Warmup' | 'Quest' | 'Milestone' | 'Boss';
  goal: string;
  rewardBpi: number;
  xp: number;
  xPct: number;
  yPct: number;
}

export const GROWTH_LEVELS: GrowthLevelDef[] = [
  {
    level: 1,
    name: 'Growth Level 1 · Foundation',
    shortTitle: 'Foundation',
    summary: 'Attention gating, impulse control, and fast visual focus.',
    zoneTitle: 'Focus Meadow',
    badgeBg: 'bg-[#FFF2F0]',
    badgeText: 'text-[#9A3412]',
    accentHex: '#F97360',
    nodeBg: 'bg-[#F97360]',
    requiredCompletedStages: 0,
  },
  {
    level: 2,
    name: 'Growth Level 2 · Recall & Flow',
    shortTitle: 'Recall & Flow',
    summary: 'Working memory span and Match-3 pattern planning.',
    zoneTitle: 'Memory Maze',
    badgeBg: 'bg-[#EFEBFF]',
    badgeText: 'text-[#4C1D95]',
    accentHex: '#635BFF',
    nodeBg: 'bg-[#635BFF]',
    requiredCompletedStages: 3,
  },
  {
    level: 3,
    name: 'Growth Level 3 · Logic & Strategy',
    shortTitle: 'Logic & Strategy',
    summary: 'Rule switching, sliding puzzles, and spatial block packing.',
    zoneTitle: 'Logic River',
    badgeBg: 'bg-[#D1FAE5]',
    badgeText: 'text-[#065F46]',
    accentHex: '#10B981',
    nodeBg: 'bg-[#10B981]',
    requiredCompletedStages: 8,
  },
  {
    level: 4,
    name: 'Growth Level 4 · Speed & Fluency',
    shortTitle: 'Speed & Fluency',
    summary: 'Rapid coding, auditory acuity, and verbal agility.',
    zoneTitle: 'Chrono Ridge',
    badgeBg: 'bg-[#E0F2FE]',
    badgeText: 'text-[#075985]',
    accentHex: '#0284C7',
    nodeBg: 'bg-[#0284C7]',
    requiredCompletedStages: 13,
  },
  {
    level: 5,
    name: 'Growth Level 5 · Mastery Summit',
    shortTitle: 'Mastery Summit',
    summary: '3D mental rotation and multi-rule pattern synthesis.',
    zoneTitle: 'Master Mind Summit',
    badgeBg: 'bg-[#FEF3C7]',
    badgeText: 'text-[#92400E]',
    accentHex: '#D97706',
    nodeBg: 'bg-[#F59E0B]',
    requiredCompletedStages: 17,
  },
];

export const ROADMAP_ZONES: RoadmapZoneDef[] = [
  {
    zone: 5,
    title: 'Master Mind Summit',
    landmark: 'Brain Observatory',
    badgeBg: 'bg-[#FEF3C7]',
    badgeText: 'text-[#92400E]',
    nodeBg: 'bg-[#F59E0B]',
    nodeBorder: 'border-[#FDE68A]',
    accentHex: '#D97706',
    yLabelPct: 10.5,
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
    yLabelPct: 26,
    align: 'right',
  },
  {
    zone: 3,
    title: 'Logic River',
    landmark: 'Reasoning & Puzzles',
    badgeBg: 'bg-[#D1FAE5]',
    badgeText: 'text-[#065F46]',
    nodeBg: 'bg-[#10B981]',
    nodeBorder: 'border-[#A7F3D0]',
    accentHex: '#10B981',
    yLabelPct: 45,
    align: 'left',
  },
  {
    zone: 2,
    title: 'Memory Maze',
    landmark: 'Memory & Pattern Match',
    badgeBg: 'bg-[#EFEBFF]',
    badgeText: 'text-[#4C1D95]',
    nodeBg: 'bg-[#635BFF]',
    nodeBorder: 'border-[#C4B5FD]',
    accentHex: '#635BFF',
    yLabelPct: 65,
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
    yLabelPct: 84,
    align: 'left',
  },
];

export const ROADMAP_STAGES: RoadmapStageDef[] = [
  // Zone 1 / Growth Level 1: Focus Meadow (Stages 1-3)
  {
    num: 1,
    zone: 1,
    growthLevel: 1,
    gameId: 'stroop',
    title: 'Stroop Color Clash',
    shortName: 'Stroop Clash',
    gameType: 'Executive Function',
    category: 'executive',
    questType: 'Warmup',
    goal: 'Ignore conflicting words and tap matching ink pigments at speed.',
    rewardBpi: 25,
    xp: 120,
    xPct: 22,
    yPct: 93,
  },
  {
    num: 2,
    zone: 1,
    growthLevel: 1,
    gameId: 'inhibitionimpulse',
    title: 'Impulse Control Gate',
    shortName: 'Go / No-Go',
    gameType: 'Executive Function',
    category: 'executive',
    questType: 'Quest',
    goal: 'Tap briskly on Go cues and suppress false alarms on No-Go signals.',
    rewardBpi: 30,
    xp: 150,
    xPct: 52,
    yPct: 90.5,
  },
  {
    num: 3,
    zone: 1,
    growthLevel: 1,
    gameId: 'strooptask',
    title: 'Clinical Stroop Probe',
    shortName: 'Stroop Probe',
    gameType: 'Executive Function',
    category: 'executive',
    questType: 'Boss',
    goal: 'Clear microsecond interference gating to unlock Memory Maze.',
    rewardBpi: 35,
    xp: 200,
    xPct: 78,
    yPct: 87,
  },
  // Zone 2 / Growth Level 2: Memory Maze (Stages 4-8)
  {
    num: 4,
    zone: 2,
    growthLevel: 2,
    gameId: 'memory',
    title: 'Memory Grid Matrix',
    shortName: 'Memory Grid',
    gameType: 'Working Memory',
    category: 'memory',
    questType: 'Quest',
    goal: 'Encode and replay glowing tile patterns as the matrix expands.',
    rewardBpi: 35,
    xp: 180,
    xPct: 24,
    yPct: 80.5,
  },
  {
    num: 5,
    zone: 2,
    growthLevel: 2,
    gameId: 'spatialgrid',
    title: 'Adaptive Spatial Span',
    shortName: 'Spatial Span',
    gameType: 'Working Memory',
    category: 'memory',
    questType: 'Quest',
    goal: 'Hold dynamic coordinates inside an IRT-scaled recall grid.',
    rewardBpi: 40,
    xp: 220,
    xPct: 52,
    yPct: 77.5,
  },
  {
    num: 6,
    zone: 2,
    growthLevel: 2,
    gameId: 'prismmatch',
    title: 'Prism Match Puzzle',
    shortName: 'Prism Match',
    gameType: 'Problem Solving · Match-3',
    category: 'problem_solving',
    questType: 'Milestone',
    goal: 'Match 3+ prisms, trigger Line & Nova blasts, and conquer Classic, Frost Break, and Blitz modes.',
    rewardBpi: 42,
    xp: 240,
    xPct: 78,
    yPct: 74,
  },
  {
    num: 7,
    zone: 2,
    growthLevel: 2,
    gameId: 'pipeflow',
    title: 'Pipe Flow Puzzle',
    shortName: 'Pipe Flow',
    gameType: 'Problem Solving · Flow',
    category: 'problem_solving',
    questType: 'Quest',
    goal: 'Connect matching icon pairs without crossing paths and fill 100% of the grid.',
    rewardBpi: 44,
    xp: 250,
    xPct: 52,
    yPct: 68.5,
  },
  {
    num: 8,
    zone: 2,
    growthLevel: 2,
    gameId: 'nback',
    title: 'Dual N-Back Sprint',
    shortName: 'Dual N-Back',
    gameType: 'Working Memory',
    category: 'memory',
    questType: 'Boss',
    goal: 'Track simultaneous visual and sound cues N steps behind to cross Logic River.',
    rewardBpi: 45,
    xp: 260,
    xPct: 24,
    yPct: 63.5,
  },
  // Zone 3 / Growth Level 3: Logic River (Stages 9-13)
  {
    num: 9,
    zone: 3,
    growthLevel: 3,
    gameId: 'taskswitcher',
    title: 'Cognitive Task Switcher',
    shortName: 'Task Switcher',
    gameType: 'Executive Function',
    category: 'executive',
    questType: 'Quest',
    goal: 'Switch effortlessly between competing shape and number rules.',
    rewardBpi: 40,
    xp: 210,
    xPct: 52,
    yPct: 59,
  },
  {
    num: 10,
    zone: 3,
    growthLevel: 3,
    gameId: 'taskmatrix',
    title: 'Logical Gate Matrix',
    shortName: 'Logic Gates',
    gameType: 'Fluid Reasoning',
    category: 'reasoning',
    questType: 'Milestone',
    goal: 'Resolve boolean logic chains while maintaining working recall.',
    rewardBpi: 45,
    xp: 250,
    xPct: 78,
    yPct: 55.5,
  },
  {
    num: 11,
    zone: 3,
    growthLevel: 3,
    gameId: 'blockdrop',
    title: 'Block Drop Puzzle',
    shortName: 'Block Drop',
    gameType: 'Problem Solving · Blocks',
    category: 'problem_solving',
    questType: 'Milestone',
    goal: 'Rotate, Hold, and pack falling blocks across Marathon, Dig Down, and Sprint challenges.',
    rewardBpi: 48,
    xp: 270,
    xPct: 52,
    yPct: 50,
  },
  {
    num: 12,
    zone: 3,
    growthLevel: 3,
    gameId: 'tileslide',
    title: 'Tile Slide Puzzle',
    shortName: 'Tile Slide',
    gameType: 'Problem Solving · Sliding',
    category: 'problem_solving',
    questType: 'Quest',
    goal: 'Slide numbered and spectrum mosaic tiles into order in as few moves as possible.',
    rewardBpi: 48,
    xp: 275,
    xPct: 24,
    yPct: 45.5,
  },
  {
    num: 13,
    zone: 3,
    growthLevel: 3,
    gameId: 'matrixreasoning',
    title: "Raven's Progressive Matrix",
    shortName: "Raven's Matrix",
    gameType: 'Fluid Reasoning',
    category: 'reasoning',
    questType: 'Boss',
    goal: 'Deduce missing abstract pattern rules to ascend Chrono Ridge.',
    rewardBpi: 50,
    xp: 300,
    xPct: 52,
    yPct: 40.5,
  },
  // Zone 4 / Growth Level 4: Chrono Ridge (Stages 14-17)
  {
    num: 14,
    zone: 4,
    growthLevel: 4,
    gameId: 'speedmatch',
    title: 'Saccadic Speed Match',
    shortName: 'Speed Match',
    gameType: 'Processing Speed',
    category: 'speed',
    questType: 'Quest',
    goal: 'Verify rapid visual symbol matches under tight reaction timers.',
    rewardBpi: 40,
    xp: 230,
    xPct: 78,
    yPct: 36.5,
  },
  {
    num: 15,
    zone: 4,
    growthLevel: 4,
    gameId: 'symbolsearch',
    title: 'Rapid Symbol Coding',
    shortName: 'Symbol Coding',
    gameType: 'Processing Speed',
    category: 'speed',
    questType: 'Quest',
    goal: 'Translate digit-symbol pairs rapidly to push processing speed.',
    rewardBpi: 45,
    xp: 260,
    xPct: 50,
    yPct: 31.5,
  },
  {
    num: 16,
    zone: 4,
    growthLevel: 4,
    gameId: 'auditorypitch',
    title: 'Auditory Pitch Acuity',
    shortName: 'Pitch Acuity',
    gameType: 'Sensory Processing',
    category: 'speed',
    questType: 'Quest',
    goal: 'Detect micro-tonal frequency shifts with crisp sensory focus.',
    rewardBpi: 50,
    xp: 280,
    xPct: 24,
    yPct: 27,
  },
  {
    num: 17,
    zone: 4,
    growthLevel: 4,
    gameId: 'wordsynapse',
    title: 'Word Synapse Sprint',
    shortName: 'Word Synapse',
    gameType: 'Language & Executive',
    category: 'executive',
    questType: 'Boss',
    goal: 'Chain fast verbal associations to unlock the Summit Trail.',
    rewardBpi: 55,
    xp: 310,
    xPct: 58,
    yPct: 22.5,
  },
  // Zone 5 / Growth Level 5: Master Mind Summit (Stages 18-19)
  {
    num: 18,
    zone: 5,
    growthLevel: 5,
    gameId: 'spatialorientation',
    title: '3D Spatial Orientation',
    shortName: '3D Rotation',
    gameType: 'Visuospatial',
    category: 'visuospatial',
    questType: 'Milestone',
    goal: 'Mentally rotate 3D wireframes to identify congruent angles.',
    rewardBpi: 60,
    xp: 340,
    xPct: 30,
    yPct: 17.5,
  },
  {
    num: 19,
    zone: 5,
    growthLevel: 5,
    gameId: 'complexpattern',
    title: 'Complex Pattern Recognition',
    shortName: 'Summit Pattern',
    gameType: 'Fluid Reasoning',
    category: 'reasoning',
    questType: 'Boss',
    goal: 'Solve recursive multi-rule matrices to crown Brain Summit.',
    rewardBpi: 75,
    xp: 450,
    xPct: 50,
    yPct: 11,
  },
];

export const SIDE_QUEST_IDS = new Set(['coop', 'kids']);
export const QUEST_ORDER = ROADMAP_STAGES.map((s) => s.gameId);

export function getRoadmapStage(gameId: string): RoadmapStageDef | undefined {
  return ROADMAP_STAGES.find((s) => s.gameId === gameId);
}

export function getGrowthLevelMeta(levelOrZone: number): GrowthLevelDef {
  return GROWTH_LEVELS.find((g) => g.level === levelOrZone) || GROWTH_LEVELS[0];
}

export function getGameGrowthInfo(gameId: string): {
  level: number;
  label: string;
  shortTitle: string;
  gameType: string;
  isSideQuest: boolean;
  stageNum: number | null;
} {
  const stage = getRoadmapStage(gameId);
  if (stage) {
    const gl = getGrowthLevelMeta(stage.growthLevel);
    return {
      level: gl.level,
      label: gl.name,
      shortTitle: gl.shortTitle,
      gameType: stage.gameType,
      isSideQuest: false,
      stageNum: stage.num,
    };
  }
  return {
    level: 0,
    label: 'Bonus · Play Anytime',
    shortTitle: 'Side Quest',
    gameType: gameId === 'coop' ? 'Social Co-op' : 'Junior Multi-Modal',
    isSideQuest: true,
    stageNum: null,
  };
}

export interface RoadmapProgressState {
  activeStageIdx: number;
  activeStage: RoadmapStageDef;
  activeGrowthLevel: GrowthLevelDef;
  completedCount: number;
  totalStages: number;
  allCleared: boolean;
  progressPct: number;
  totalStars: number;
  maxStars: number;
  getStatus: (stageIdx: number) => 'done' | 'active' | 'locked';
  getStars: (stageIdx: number) => number;
  isGameUnlocked: (gameId: string) => boolean;
  getGameStatus: (gameId: string) => 'done' | 'active' | 'locked' | 'side';
}

/**
 * Computes sequential roadmap progression strictly along Stage 1 -> Stage 17.
 * Stage 1 is always unlocked. Stage k unlocks only after Stage k-1 is cleared.
 * Side quests ('coop', 'kids') remain playable anytime.
 */
export function computeRoadmapState(profile?: UserProfileAccount | null): RoadmapProgressState {
  const questProgress = profile?.questProgress || {};

  let sequentialCleared = 0;
  for (let i = 0; i < ROADMAP_STAGES.length; i++) {
    const stage = ROADMAP_STAGES[i];
    if (questProgress[stage.gameId]?.cleared) {
      sequentialCleared += 1;
    } else {
      break;
    }
  }

  const allCleared = sequentialCleared >= ROADMAP_STAGES.length;
  const activeStageIdx = allCleared ? ROADMAP_STAGES.length - 1 : sequentialCleared;
  const activeStage = ROADMAP_STAGES[activeStageIdx];
  const activeGrowthLevel = getGrowthLevelMeta(activeStage.growthLevel);

  const getStatus = (idx: number): 'done' | 'active' | 'locked' => {
    if (idx < sequentialCleared) return 'done';
    if (idx === activeStageIdx && !allCleared) return 'active';
    return 'locked';
  };

  const getStars = (idx: number): number => {
    const stage = ROADMAP_STAGES[idx];
    if (!stage) return 0;
    if (idx >= sequentialCleared) return 0;
    const saved = questProgress[stage.gameId]?.stars;
    return saved && saved > 0 ? Math.min(3, saved) : 1;
  };

  const isGameUnlocked = (gameId: string): boolean => {
    if (SIDE_QUEST_IDS.has(gameId)) return true;
    const idx = ROADMAP_STAGES.findIndex((s) => s.gameId === gameId);
    if (idx === -1) return true;
    return idx <= activeStageIdx;
  };

  const getGameStatus = (gameId: string): 'done' | 'active' | 'locked' | 'side' => {
    if (SIDE_QUEST_IDS.has(gameId)) return 'side';
    const idx = ROADMAP_STAGES.findIndex((s) => s.gameId === gameId);
    if (idx === -1) return 'side';
    return getStatus(idx);
  };

  const totalStars = ROADMAP_STAGES.reduce((sum, _, idx) => sum + getStars(idx), 0);
  const totalStages = ROADMAP_STAGES.length;
  const maxStars = totalStages * 3;
  const progressPct = Math.round((sequentialCleared / totalStages) * 100);

  return {
    activeStageIdx,
    activeStage,
    activeGrowthLevel,
    completedCount: sequentialCleared,
    totalStages,
    allCleared,
    progressPct,
    totalStars,
    maxStars,
    getStatus,
    getStars,
    isGameUnlocked,
    getGameStatus,
  };
}


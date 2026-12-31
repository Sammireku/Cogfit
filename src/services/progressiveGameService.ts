import { UserProfileAccount } from '../types/multiuser';

export interface GameLevelSegment {
  id: number;
  segmentTitle: string;
  segmentSubtitle: string;
  badge: string;
  color: string;
  levels: GameLevelDef[];
}

export interface GameLevelDef {
  levelNumber: number;
  title: string;
  description: string;
  modifierText: string;
  speedMultiplier: number;
  targetAccuracyPct: number;
  targetLatencyMs: number;
  rewardGems: number;
  rewardXp: number;
  starRequirement: number;
  distractorLevel: 'none' | 'light' | 'moderate' | 'heavy' | 'inversion';
}

export const MAX_GAME_LEVEL = 60;
export const LEVELS_PER_SEGMENT = 10;

const BASE_SEGMENTS_TEMPLATE: Omit<GameLevelSegment, 'levels'>[] = [
  {
    id: 1,
    segmentTitle: 'Chapter I: Foundations',
    segmentSubtitle: 'Levels 1–10 · Baseline Calibration & Core Rhythm',
    badge: 'Bronze Circuit',
    color: '#06b6d4',
  },
  {
    id: 2,
    segmentTitle: 'Chapter II: Pattern Builders',
    segmentSubtitle: 'Levels 11–20 · Expanding Grids & Added Load',
    badge: 'Silver Circuit',
    color: '#3b82f6',
  },
  {
    id: 3,
    segmentTitle: 'Chapter III: Dual Focus',
    segmentSubtitle: 'Levels 21–30 · Interference Shielding & Multi-Step Planning',
    badge: 'Emerald Circuit',
    color: '#10b981',
  },
  {
    id: 4,
    segmentTitle: 'Chapter IV: Rule Inversion',
    segmentSubtitle: 'Levels 31–40 · Dynamic Switching & Tighter Budgets',
    badge: 'Gold Circuit',
    color: '#a855f7',
  },
  {
    id: 5,
    segmentTitle: 'Chapter V: Speed Mastery',
    segmentSubtitle: 'Levels 41–50 · High-Cadence Flow & Deep Constraints',
    badge: 'Sapphire Circuit',
    color: '#0284c7',
  },
  {
    id: 6,
    segmentTitle: 'Chapter VI: Grandmaster Apex',
    segmentSubtitle: 'Levels 51–60 · Peak Challenge & Full Mastery',
    badge: 'Platinum Matrix',
    color: '#f59e0b',
  },
];

const CHAPTER_TIER_NAMES = [
  'Ignition',
  'Focus',
  'Momentum',
  'Precision',
  'Cascade',
  'Shift',
  'Insight',
  'Surge',
  'Threshold',
  'Gatekeeper',
];

export function getGameSegments(gameId: string, gameName: string): GameLevelSegment[] {
  return BASE_SEGMENTS_TEMPLATE.map((seg) => {
    const startLevel = (seg.id - 1) * LEVELS_PER_SEGMENT + 1;
    const levels: GameLevelDef[] = Array.from({ length: LEVELS_PER_SEGMENT }, (_, offset) => {
      const levelNumber = startLevel + offset;
      const tierFrac = (levelNumber - 1) / (MAX_GAME_LEVEL - 1);
      const speedMultiplier = Number((1.0 + tierFrac * 0.65).toFixed(2));
      const targetAccuracyPct = Math.min(94, 72 + Math.round(tierFrac * 20));
      const targetLatencyMs = Math.max(260, 520 - Math.round(tierFrac * 240));
      const rewardGems = 20 + Math.floor(levelNumber / 2) * 3;
      const rewardXp = 45 + levelNumber * 4;
      const starRequirement = offset < 3 ? 1 : offset < 7 ? 2 : 3;
      const distractorLevel: GameLevelDef['distractorLevel'] =
        seg.id === 1
          ? offset < 5
            ? 'none'
            : 'light'
          : seg.id === 2
          ? 'light'
          : seg.id === 3
          ? 'moderate'
          : seg.id === 4
          ? 'heavy'
          : 'inversion';

      return {
        levelNumber,
        title: `Level ${levelNumber}: ${getLevelTitle(gameId, levelNumber)}`,
        description: `Advance ${gameName} mastery inside ${seg.segmentTitle.split(':')[1]?.trim() || seg.segmentTitle}.`,
        modifierText: `${speedMultiplier}× Tempo · ${distractorLevel === 'none' ? 'Standard Focus' : distractorLevel === 'inversion' ? 'Apex Challenge' : `${distractorLevel[0].toUpperCase()}${distractorLevel.slice(1)} Load`}`,
        speedMultiplier,
        targetAccuracyPct,
        targetLatencyMs,
        rewardGems,
        rewardXp,
        starRequirement,
        distractorLevel,
      };
    });

    return {
      ...seg,
      levels,
    };
  });
}

function getLevelTitle(_gameId: string, levelNumber: number): string {
  const segIdx = Math.floor((levelNumber - 1) / LEVELS_PER_SEGMENT);
  const subIdx = (levelNumber - 1) % LEVELS_PER_SEGMENT;
  const prefixes = ['Starter', 'Echo', 'Vector', 'Inversion', 'Apex', 'Grandmaster'];
  const prefix = prefixes[segIdx] || 'Master';
  const suffix = CHAPTER_TIER_NAMES[subIdx] || 'Trial';
  return `${prefix} ${suffix}`;
}

export function getUserGameLevelProgress(
  profile?: UserProfileAccount | null,
  gameId: string = 'stroop'
): { currentLevel: number; maxUnlockedLevel: number; totalStars: number } {
  if (!profile?.gameLevelProgress || !profile.gameLevelProgress[gameId]) {
    return {
      currentLevel: 1,
      maxUnlockedLevel: 1,
      totalStars: 0,
    };
  }
  return profile.gameLevelProgress[gameId];
}

export function completeGameLevel(
  profile: UserProfileAccount,
  gameId: string,
  levelNumber: number,
  accuracy: number,
  score: number
): {
  updatedProfile: UserProfileAccount;
  earnedGems: number;
  earnedStars: number;
  unlockedNext: boolean;
} {
  const currentProgress = getUserGameLevelProgress(profile, gameId);
  const earnedStars = accuracy >= 90 ? 3 : accuracy >= 80 ? 2 : accuracy >= 70 ? 1 : 0;
  const isPassed = earnedStars >= 1;

  let newMaxUnlocked = currentProgress.maxUnlockedLevel;
  let unlockedNext = false;

  if (isPassed && levelNumber >= currentProgress.maxUnlockedLevel) {
    newMaxUnlocked = Math.min(MAX_GAME_LEVEL, levelNumber + 1);
    unlockedNext = true;
  }

  const earnedGems = isPassed ? 20 + Math.floor(levelNumber / 2) * 3 : 5;
  const newGems = (profile.neuroCurrency || 150) + earnedGems;

  const existingGameProgress = profile.gameLevelProgress || {};
  const updatedGameProgress = {
    ...existingGameProgress,
    [gameId]: {
      currentLevel: levelNumber,
      maxUnlockedLevel: newMaxUnlocked,
      totalStars: Math.max(currentProgress.totalStars, currentProgress.totalStars + earnedStars),
    },
  };

  const updatedProfile: UserProfileAccount = {
    ...profile,
    neuroCurrency: newGems,
    gameLevelProgress: updatedGameProgress,
    levelScores: {
      ...(profile.levelScores || {}),
      [gameId]: {
        score,
        accuracy: accuracy / 100,
        passed: isPassed,
      },
    },
  };

  return {
    updatedProfile,
    earnedGems,
    earnedStars,
    unlockedNext,
  };
}

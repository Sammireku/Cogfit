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

const BASE_SEGMENTS_TEMPLATE: Omit<GameLevelSegment, 'levels'>[] = [
  {
    id: 1,
    segmentTitle: 'Segment I: Neural Foundations',
    segmentSubtitle: 'Single Stimulus & Baseline Synaptic Priming',
    badge: '⭐ Bronze Circuit',
    color: '#06b6d4',
  },
  {
    id: 2,
    segmentTitle: 'Segment II: Interference Shielding',
    segmentSubtitle: 'Dual-Load Cues & Visual Distractor Suppression',
    badge: '⭐⭐ Silver Circuit',
    color: '#3b82f6',
  },
  {
    id: 3,
    segmentTitle: 'Segment III: Sensory Inversion & Rapid Set-Shift',
    segmentSubtitle: 'Dynamic Rule Inversion & Time Compression',
    badge: '⭐⭐⭐ Gold Circuit',
    color: '#a855f7',
  },
  {
    id: 4,
    segmentTitle: 'Segment IV: Trans-Synaptic Mastery',
    segmentSubtitle: 'Ultra-Cadence Gating & Maximum Cognitive Load',
    badge: '🏆 Platinum Matrix',
    color: '#f59e0b',
  },
];

export function getGameSegments(gameId: string, gameName: string): GameLevelSegment[] {
  return BASE_SEGMENTS_TEMPLATE.map((seg) => {
    const startLevel = (seg.id - 1) * 3 + 1;
    const levels: GameLevelDef[] = [
      {
        levelNumber: startLevel,
        title: `Level ${startLevel}: ${getLevelTitle(gameId, startLevel)}`,
        description: `Calibrate core ${gameName} dynamics under controlled baseline constraints.`,
        modifierText: 'Standard Cadence (650ms window) • Pure Target Stimuli',
        speedMultiplier: 1.0,
        targetAccuracyPct: 75,
        targetLatencyMs: 480,
        rewardGems: 25,
        rewardXp: 50,
        starRequirement: 1,
        distractorLevel: 'none',
      },
      {
        levelNumber: startLevel + 1,
        title: `Level ${startLevel + 1}: ${getLevelTitle(gameId, startLevel + 1)}`,
        description: `Increased stimulus frequency with introductory peripheral cues.`,
        modifierText: '+15% Speed Gating • Minor Peripheral Flashes',
        speedMultiplier: 1.15,
        targetAccuracyPct: 80,
        targetLatencyMs: 420,
        rewardGems: 35,
        rewardXp: 75,
        starRequirement: 2,
        distractorLevel: seg.id === 1 ? 'light' : seg.id === 2 ? 'moderate' : 'heavy',
      },
      {
        levelNumber: startLevel + 2,
        title: `Level ${startLevel + 2}: ${getLevelTitle(gameId, startLevel + 2)}`,
        description: `Segment gatekeeper trial. Requires high accuracy under time compression.`,
        modifierText: '+30% Speed Gating • Rule Flip & Incongruent Distractors',
        speedMultiplier: 1.3,
        targetAccuracyPct: 85,
        targetLatencyMs: 360,
        rewardGems: 50,
        rewardXp: 100,
        starRequirement: 3,
        distractorLevel: seg.id === 1 ? 'moderate' : seg.id === 2 ? 'heavy' : 'inversion',
      },
    ];

    return {
      ...seg,
      levels,
    };
  });
}

function getLevelTitle(gameId: string, levelNumber: number): string {
  const titlesByLevel: Record<number, string> = {
    1: 'Synaptic Ignition',
    2: 'Attentional Focus',
    3: 'Interference Threshold',
    4: 'Dual-Stimulus Cascade',
    5: 'Feature Discrimination',
    6: 'Distractor Suppression',
    7: 'Inverse Rule Switch',
    8: 'Speed Compression',
    9: 'Frontal Gatekeeper',
    10: 'Trans-Synaptic Flow',
    11: 'Hyper-Speed Execution',
    12: 'Grandmaster Apex',
  };
  return titlesByLevel[levelNumber] || `Apex Circuit ${levelNumber}`;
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
    newMaxUnlocked = Math.min(12, levelNumber + 1);
    unlockedNext = true;
  }

  const earnedGems = isPassed ? 25 + levelNumber * 5 : 5;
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

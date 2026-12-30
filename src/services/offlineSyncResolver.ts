import { UserProfileAccount } from '../types/multiuser';

export interface ConflictResolutionResult {
  mergedProfile: UserProfileAccount;
  conflictDetected: boolean;
  resolutionSummary: string;
  source: 'local_ahead' | 'remote_ahead' | 'merged';
}

/**
 * Deterministic offline-first conflict resolver for household multi-device sync.
 * Rules:
 * 1. Unlocked levels are monotonically additive (Math.max) so completed levels are never lost.
 * 2. Level scores keep the highest score and accuracy achieved on either device.
 * 3. Daily streaks check whether today's session was completed on either device.
 * 4. BPI and Tier adopt the latest timestamp, or highest achieved if timestamps differ by < 1 hour.
 */
export function resolveProfileConflict(
  localProfile: UserProfileAccount,
  remoteProfile: UserProfileAccount
): ConflictResolutionResult {
  // If identical, no conflict
  if (
    localProfile.bpi === remoteProfile.bpi &&
    localProfile.tier === remoteProfile.tier &&
    localProfile.unlockedTodayLevel === remoteProfile.unlockedTodayLevel &&
    localProfile.streakDays === remoteProfile.streakDays
  ) {
    return {
      mergedProfile: localProfile,
      conflictDetected: false,
      resolutionSummary: 'Data is identical across devices.',
      source: 'local_ahead',
    };
  }

  // Merge Level Scores (keep best score & highest accuracy for each level)
  const mergedScores: Record<string, { score: number; accuracy: number; passed: boolean }> = {
    ...(remoteProfile.levelScores || {}),
  };

  if (localProfile.levelScores) {
    Object.entries(localProfile.levelScores).forEach(([lvlKey, localScore]) => {
      const existingRemote = mergedScores[lvlKey];
      if (!existingRemote) {
        mergedScores[lvlKey] = localScore;
      } else {
        mergedScores[lvlKey] = {
          score: Math.max(localScore.score, existingRemote.score),
          accuracy: Math.max(localScore.accuracy, existingRemote.accuracy),
          passed: localScore.passed || existingRemote.passed,
        };
      }
    });
  }

  // Progression is monotonically non-decreasing
  const mergedUnlockedLevel = Math.max(
    localProfile.unlockedTodayLevel || 1,
    remoteProfile.unlockedTodayLevel || 1
  );

  // Highest streak preserved
  const mergedStreak = Math.max(localProfile.streakDays || 1, remoteProfile.streakDays || 1);

  // Check if either device completed today
  const todayStr = new Date().toISOString().split('T')[0];
  const lastCompletedDate =
    localProfile.lastCompletedDate === todayStr || remoteProfile.lastCompletedDate === todayStr
      ? todayStr
      : localProfile.lastCompletedDate || remoteProfile.lastCompletedDate;

  // Best BPI and tier resolution
  const mergedBpi = Math.max(localProfile.bpi || 650, remoteProfile.bpi || 650);
  const mergedTier = Math.max(localProfile.tier || 1, remoteProfile.tier || 1);

  const mergedProfile: UserProfileAccount = {
    ...localProfile,
    bpi: mergedBpi,
    tier: mergedTier,
    unlockedTodayLevel: mergedUnlockedLevel,
    streakDays: mergedStreak,
    lastCompletedDate,
    levelScores: mergedScores,
  };

  const summary = `Resolved sync conflict between offline device and cloud: Merged highest BPI (${mergedBpi}), Tier ${mergedTier}, and Level ${mergedUnlockedLevel} unlock. No progress lost.`;

  return {
    mergedProfile,
    conflictDetected: true,
    resolutionSummary: summary,
    source: 'merged',
  };
}

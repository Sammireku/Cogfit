import { useState, useEffect } from 'react';
import { backgroundSyncService, SyncStatus, QueuedTrialLog } from '../services/backgroundSyncService';
import { useAuth } from '../context/AuthContext';

export function useBackgroundSync() {
  const { user, progress } = useAuth();
  const [status, setStatus] = useState<SyncStatus>(() => backgroundSyncService.getStatus());
  const [queuedTrials, setQueuedTrials] = useState<QueuedTrialLog[]>(() => backgroundSyncService.getQueuedTrials());

  useEffect(() => {
    const unsubscribe = backgroundSyncService.subscribe((newStatus) => {
      setStatus(newStatus);
      setQueuedTrials(backgroundSyncService.getQueuedTrials());
    });

    return () => unsubscribe();
  }, []);

  const triggerSync = async () => {
    if (progress) {
      return await backgroundSyncService.flushQueueToFirebase(progress);
    }
    return await backgroundSyncService.flushQueueToFirebase();
  };

  const queueTrial = async (data: {
    gameType: string;
    isCorrect: boolean;
    latencyMs: number;
    difficultyTier: number;
    scoreEarned: number;
    bpiAtTrial: number;
    profileId?: string;
  }) => {
    const userId = user?.uid || 'guest_user';
    return await backgroundSyncService.queueTrialResult({
      ...data,
      userId,
    });
  };

  return {
    ...status,
    queuedTrials,
    triggerSync,
    queueTrial,
  };
}

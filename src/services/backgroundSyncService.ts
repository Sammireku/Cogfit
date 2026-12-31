import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProgressData } from '../types/user';

export interface QueuedTrialLog {
  id: string;
  userId: string;
  profileId?: string;
  gameType: string;
  isCorrect: boolean;
  latencyMs: number;
  difficultyTier: number;
  scoreEarned: number;
  bpiAtTrial: number;
  timestamp: number;
  retries: number;
}

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt: number | null;
  swRegistered: boolean;
  swBackgroundSyncSupported: boolean;
  lastError: string | null;
}

const STORAGE_QUEUE_KEY = 'cogfit_offline_trials_queue';
const STORAGE_LAST_SYNC_KEY = 'cogfit_last_synced_timestamp';
const MAX_QUEUED_ITEMS = 50;

class BackgroundSyncService {
  private listeners: Set<(status: SyncStatus) => void> = new Set();
  private isSyncing: boolean = false;
  private lastError: string | null = null;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private swBackgroundSyncSupported: boolean = false;
  private syncTimeout: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initService();
    }
  }

  private initService() {
    window.addEventListener('online', () => {
      this.notifyListeners();
      this.scheduleFlush(1200);
    });

    window.addEventListener('offline', () => {
      this.notifyListeners();
    });

    // Only register Service Worker in production builds to avoid dev-iframe console errors
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          this.swRegistration = reg;
          this.swBackgroundSyncSupported = 'sync' in reg;
          this.notifyListeners();

          const queue = this.getQueuedTrials();
          if (queue.length > 0 && 'sync' in reg) {
            (reg as any).sync.register('sync-trial-results').catch(() => {});
          }
        })
        .catch(() => {
          // Ignore SW registration failure inside sandboxed iframes
        });

      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'EXECUTE_BACKGROUND_FIREBASE_SYNC') {
          this.scheduleFlush(400);
        }
      });
    }

    if (navigator.onLine && this.getQueuedTrials().length > 0) {
      this.scheduleFlush(4000);
    }
  }

  public getQueuedTrials(): QueuedTrialLog[] {
    try {
      const raw = localStorage.getItem(STORAGE_QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveQueue(queue: QueuedTrialLog[]) {
    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUED_ITEMS)));
    } catch (e) {
      console.warn('[BackgroundSync] Failed to persist queue:', e);
    }
    this.notifyListeners();
  }

  public async queueTrialResult(trialData: {
    userId: string;
    profileId?: string;
    gameType: string;
    isCorrect: boolean;
    latencyMs: number;
    difficultyTier: number;
    scoreEarned: number;
    bpiAtTrial: number;
  }): Promise<QueuedTrialLog> {
    const newLog: QueuedTrialLog = {
      ...trialData,
      id: `trial_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      timestamp: Date.now(),
      retries: 0,
    };

    const currentQueue = this.getQueuedTrials();
    currentQueue.push(newLog);
    this.saveQueue(currentQueue);

    if (this.swRegistration && 'sync' in this.swRegistration) {
      try {
        await (this.swRegistration as any).sync.register('sync-trial-results');
      } catch {}
    }

    window.dispatchEvent(new CustomEvent('cogfit_trial_recorded', { detail: newLog }));

    // Batch flush with a generous 15s debounce to keep Firestore writes tiny
    if (navigator.onLine) {
      this.scheduleFlush(15_000);
    }

    return newLog;
  }

  private scheduleFlush(delayMs: number = 1500) {
    if (this.syncTimeout !== null) window.clearTimeout(this.syncTimeout);
    this.syncTimeout = window.setTimeout(() => {
      this.syncTimeout = null;
      void this.flushQueueToFirebase();
    }, delayMs);
  }

  // Compresses the entire queued batch into 1 single Firestore summary write (saves ~95% ops)
  public async flushQueueToFirebase(
    userProgressFallback?: UserProgressData
  ): Promise<{ syncedCount: number; errors: number }> {
    if (this.isSyncing) return { syncedCount: 0, errors: 0 };
    if (!navigator.onLine) return { syncedCount: 0, errors: 0 };

    const queue = this.getQueuedTrials();
    if (queue.length === 0) return { syncedCount: 0, errors: 0 };

    const currentUser = auth.currentUser;
    if (!currentUser) {
      return { syncedCount: 0, errors: 0 };
    }

    this.isSyncing = true;
    this.lastError = null;
    this.notifyListeners();

    try {
      const progressRef = doc(db, 'users', currentUser.uid, 'progress', 'summary');
      const userRef = doc(db, 'users', currentUser.uid);

      const recent = queue.slice(-10);
      const total = recent.length;
      const correctCount = recent.filter((t) => t.isCorrect).length;
      const accuracyPct = total > 0 ? correctCount / total : 1;
      const avgLat = recent.reduce((sum, t) => sum + (t.latencyMs || 450), 0) / Math.max(1, total);
      const lastItem = queue[queue.length - 1];
      const nextTier = Math.max(1, Math.min(10, lastItem.difficultyTier || 5));

      const nextBpi = Math.round(
        Math.max(
          100,
          Math.min(
            1000,
            accuracyPct * 500 +
              Math.max(0, Math.min(1, (2000 - avgLat) / 2000)) * 300 +
              (nextTier / 10) * 200
          )
        )
      );

      const batchScore = queue.reduce((sum, t) => sum + (t.scoreEarned || 0), 0);

      await setDoc(
        progressRef,
        {
          userId: currentUser.uid,
          brainPerformanceIndex: nextBpi,
          currentDifficultyTier: nextTier,
          averageLatencyMs: Math.round(avgLat),
          totalScore: (userProgressFallback?.totalScore ?? 0) + batchScore,
          totalGamesPlayed: (userProgressFallback?.totalGamesPlayed ?? 0) + queue.length,
          lastUpdated: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await setDoc(
        userRef,
        {
          uid: currentUser.uid,
          brainPerformanceIndex: nextBpi,
          currentDifficultyTier: nextTier,
          lastLoginAt: new Date().toISOString(),
        },
        { merge: true }
      );

      const syncedCount = queue.length;
      const now = Date.now();
      try {
        localStorage.setItem(STORAGE_LAST_SYNC_KEY, String(now));
      } catch {}

      this.saveQueue([]);
      window.dispatchEvent(
        new CustomEvent('cogfit_sync_completed', {
          detail: { syncedCount, timestamp: now },
        })
      );
      return { syncedCount, errors: 0 };
    } catch (err: any) {
      this.lastError = err?.message || 'Sync paused';
      console.warn('[BackgroundSync] Compact flush deferred:', this.lastError);
      return { syncedCount: 0, errors: queue.length };
    } finally {
      this.isSyncing = false;
      this.notifyListeners();
    }
  }

  public clearQueue() {
    this.saveQueue([]);
  }

  public getStatus(): SyncStatus {
    const queue = this.getQueuedTrials();
    let lastSyncedAt: number | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_LAST_SYNC_KEY);
      lastSyncedAt = raw ? Number(raw) : null;
    } catch {}
    return {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      isSyncing: this.isSyncing,
      pendingCount: queue.length,
      lastSyncedAt,
      swRegistered: this.swRegistration !== null,
      swBackgroundSyncSupported: this.swBackgroundSyncSupported,
      lastError: this.lastError,
    };
  }

  public subscribe(callback: (status: SyncStatus) => void): () => void {
    this.listeners.add(callback);
    callback(this.getStatus());
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners() {
    const status = this.getStatus();
    this.listeners.forEach((cb) => {
      try {
        cb(status);
      } catch {}
    });
  }
}

export const backgroundSyncService = new BackgroundSyncService();

import { doc, collection, addDoc, updateDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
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

class BackgroundSyncService {
  private listeners: Set<(status: SyncStatus) => void> = new Set();
  private isSyncing: boolean = false;
  private lastError: string | null = null;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private swBackgroundSyncSupported: boolean = false;
  private syncTimeout: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initService();
    }
  }

  private initService() {
    // 1. Listen for network changes
    window.addEventListener('online', () => {
      console.log('[BackgroundSync] Network restored! Triggering queue flush.');
      this.notifyListeners();
      this.scheduleFlush(500);
    });

    window.addEventListener('offline', () => {
      console.log('[BackgroundSync] Device went offline. Trials will queue locally.');
      this.notifyListeners();
    });

    // 2. Register Service Worker and establish message channel
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          this.swRegistration = reg;
          this.swBackgroundSyncSupported = 'sync' in reg;
          console.log('[BackgroundSync] SW registered. Background Sync supported:', this.swBackgroundSyncSupported);
          this.notifyListeners();

          // Check if there are existing pending trials and register sync tag
          const queue = this.getQueuedTrials();
          if (queue.length > 0 && 'sync' in reg) {
            (reg as any).sync.register('sync-trial-results').catch(() => {});
          }
        })
        .catch((err) => {
          console.debug('[BackgroundSync] SW register error:', err);
        });

      // 3. Listen for postMessages from Service Worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'EXECUTE_BACKGROUND_FIREBASE_SYNC') {
          console.log('[BackgroundSync] Received sync instruction from Service Worker:', event.data);
          this.scheduleFlush(100);
        }
      });
    }

    // Attempt initial sync if online on boot
    if (navigator.onLine) {
      this.scheduleFlush(2500);
    }
  }

  // Retrieve current queued trials from persistent storage
  public getQueuedTrials(): QueuedTrialLog[] {
    try {
      const raw = localStorage.getItem(STORAGE_QUEUE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('[BackgroundSync] Error reading queue from storage:', e);
      return [];
    }
  }

  // Save current queue array
  private saveQueue(queue: QueuedTrialLog[]) {
    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(queue));
      this.notifyListeners();
    } catch (e) {
      console.error('[BackgroundSync] Failed to persist queue:', e);
    }
  }

  // Queue a new trial result locally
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
      id: `trial_${Date.now()}_${Math.random().toString(36).substr(2, 7)}`,
      timestamp: Date.now(),
      retries: 0,
    };

    const currentQueue = this.getQueuedTrials();
    currentQueue.push(newLog);
    this.saveQueue(currentQueue);

    // Notify active Service Worker to request Background Sync
    if (this.swRegistration && 'sync' in this.swRegistration) {
      try {
        await (this.swRegistration as any).sync.register('sync-trial-results');
      } catch (err) {
        console.debug('[BackgroundSync] Sync registration skipped:', err);
      }
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'QUEUE_TRIAL',
        trialId: newLog.id,
      });
    }

    // Dispatch real-time event for Cognitive Pulse and other immediate listeners
    window.dispatchEvent(
      new CustomEvent('cogfit_trial_recorded', {
        detail: newLog,
      })
    );

    // If online, schedule non-blocking flush
    if (navigator.onLine) {
      this.scheduleFlush(800);
    }

    return newLog;
  }

  // Schedule debounced flush
  private scheduleFlush(delayMs: number = 500) {
    if (this.syncTimeout) clearTimeout(this.syncTimeout);
    this.syncTimeout = setTimeout(() => {
      this.flushQueueToFirebase().catch((err) => {
        console.debug('[BackgroundSync] Debounced flush catch:', err);
      });
    }, delayMs);
  }

  // Flush all queued trials to Firebase Firestore
  public async flushQueueToFirebase(userProgressFallback?: UserProgressData): Promise<{ syncedCount: number; errors: number }> {
    if (this.isSyncing) {
      return { syncedCount: 0, errors: 0 };
    }

    if (!navigator.onLine) {
      console.log('[BackgroundSync] Device is offline. Postponing sync until connection is restored.');
      return { syncedCount: 0, errors: 0 };
    }

    const queue = this.getQueuedTrials();
    if (queue.length === 0) {
      return { syncedCount: 0, errors: 0 };
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      console.log('[BackgroundSync] No authenticated user active. Trials remain securely queued in local storage.');
      return { syncedCount: 0, errors: 0 };
    }

    this.isSyncing = true;
    this.lastError = null;
    this.notifyListeners();

    let syncedCount = 0;
    let errorCount = 0;
    const remainingQueue: QueuedTrialLog[] = [];

    try {
      const trialsColRef = collection(db, 'users', currentUser.uid, 'trials');
      const progressRef = doc(db, 'users', currentUser.uid, 'progress', 'summary');
      const userRef = doc(db, 'users', currentUser.uid);

      for (const item of queue) {
        try {
          // Push trial record to Firestore
          await addDoc(trialsColRef, {
            userId: currentUser.uid,
            gameType: item.gameType,
            isCorrect: item.isCorrect,
            latencyMs: item.latencyMs,
            profileType: item.profileId || 'ADULTS',
            difficultyTier: item.difficultyTier,
            timestamp: new Date(item.timestamp).toISOString(),
            bpiAtTrial: item.bpiAtTrial,
            scoreEarned: item.scoreEarned,
            clientSyncedVia: 'service_worker_bg_sync',
          });
          syncedCount++;
        } catch (itemErr: any) {
          console.warn('[BackgroundSync] Error syncing individual trial:', itemErr);
          item.retries += 1;
          // Keep item in queue if under 5 retries
          if (item.retries < 5) {
            remainingQueue.push(item);
          }
          errorCount++;
        }
      }

      // If at least one trial was synced, compute rolling BPI update & save progress summary
      if (syncedCount > 0) {
        try {
          // Fetch latest 10 trials from Firestore to ensure accurate rolling BPI
          const q = query(trialsColRef, orderBy('timestamp', 'desc'), limit(10));
          const querySnapshot = await getDocs(q);
          const recentTrials: any[] = [];
          querySnapshot.forEach((docSnap) => {
            recentTrials.push(docSnap.data());
          });

          if (recentTrials.length > 0) {
            const totalTrials = recentTrials.length;
            const correctCount = recentTrials.filter((t) => t.isCorrect).length;
            const accuracyPct = correctCount / totalTrials;
            const avgLat = recentTrials.reduce((sum, t) => sum + (t.latencyMs || 450), 0) / totalTrials;

            const lastItem = queue[queue.length - 1];
            let nextTier = lastItem.difficultyTier || 5;

            const accuracyScore = accuracyPct * 500;
            const speedScore = Math.max(0, Math.min(1, (2000 - avgLat) / 2000)) * 300;
            const difficultyScore = (nextTier / 10) * 200;
            const nextBpi = Math.round(
              Math.max(100, Math.min(1000, accuracyScore + speedScore + difficultyScore))
            );

            // Update user progress summary
            await updateDoc(progressRef, {
              brainPerformanceIndex: nextBpi,
              currentDifficultyTier: nextTier,
              averageLatencyMs: Math.round(avgLat),
              lastUpdated: new Date().toISOString(),
            });

            // Update top-level user doc for rankings
            await updateDoc(userRef, {
              brainPerformanceIndex: nextBpi,
              currentDifficultyTier: nextTier,
              lastLoginAt: new Date().toISOString(),
            });

            console.log(`[BackgroundSync] Successfully synced ${syncedCount} trials and updated BPI to ${nextBpi}.`);
          }
        } catch (progressErr: any) {
          console.warn('[BackgroundSync] Progress update issue during sync:', progressErr);
        }

        const now = Date.now();
        localStorage.setItem(STORAGE_LAST_SYNC_KEY, String(now));

        // Dispatch completed event
        window.dispatchEvent(
          new CustomEvent('cogfit_sync_completed', {
            detail: { syncedCount, timestamp: now },
          })
        );
      }
    } catch (globalErr: any) {
      console.error('[BackgroundSync] Global sync flush failed:', globalErr);
      this.lastError = globalErr?.message || 'Sync failed';
    } finally {
      this.isSyncing = false;
      this.saveQueue(remainingQueue);
      this.notifyListeners();
    }

    return { syncedCount, errors: errorCount };
  }

  // Clear all pending queue manually (e.g. on user reset)
  public clearQueue() {
    this.saveQueue([]);
  }

  // Get current sync status
  public getStatus(): SyncStatus {
    const queue = this.getQueuedTrials();
    const lastSyncedRaw = localStorage.getItem(STORAGE_LAST_SYNC_KEY);
    return {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      isSyncing: this.isSyncing,
      pendingCount: queue.length,
      lastSyncedAt: lastSyncedRaw ? Number(lastSyncedRaw) : null,
      swRegistered: this.swRegistration !== null,
      swBackgroundSyncSupported: this.swBackgroundSyncSupported,
      lastError: this.lastError,
    };
  }

  // Subscribe to status changes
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
      } catch (err) {
        console.error('[BackgroundSync] Listener error:', err);
      }
    });
  }
}

export const backgroundSyncService = new BackgroundSyncService();

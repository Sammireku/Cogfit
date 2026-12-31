import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProfile, UserProgressData, TrialLog } from '../types/user';
import { ProfileType, CognitiveIndexMatrix } from '../types/godot';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function buildErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildErrorInfo(error, operationType, path);
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Fetch or create user profile on login (1-2 reads, 1 write max)
export async function syncUserProfile(
  uid: string,
  email: string | null,
  displayName: string | null,
  photoURL: string | null
): Promise<UserProfile> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      const existing = docSnap.data() as UserProfile;
      let currentBpi = existing.brainPerformanceIndex || 650;
      let currentTier = existing.currentDifficultyTier || 5;

      const progressRef = doc(db, 'users', uid, 'progress', 'summary');
      const progressSnap = await getDoc(progressRef);
      if (progressSnap.exists()) {
        const progData = progressSnap.data() as UserProgressData;
        currentBpi = progData.brainPerformanceIndex ?? currentBpi;
        currentTier = progData.currentDifficultyTier ?? currentTier;
      } else {
        // Backfill missing summary document safely so later updates never fail
        const defaultProgress: UserProgressData = {
          userId: uid,
          brainPerformanceIndex: currentBpi,
          currentDifficultyTier: currentTier,
          totalScore: 0,
          currentStreak: 0,
          totalGamesPlayed: 0,
          stroopHighScore: 0,
          memoryHighScore: 0,
          averageLatencyMs: 0,
          lastUpdated: new Date().toISOString(),
        };
        await setDoc(progressRef, defaultProgress, { merge: true });
      }

      const updatedProfile: UserProfile = {
        ...existing,
        uid,
        displayName: (displayName || existing.displayName || 'Cognitive Athlete').slice(0, 80),
        email: email || existing.email || null,
        photoURL: photoURL || existing.photoURL || null,
        lastLoginAt: new Date().toISOString(),
        brainPerformanceIndex: currentBpi,
        currentDifficultyTier: currentTier,
      };
      await setDoc(
        userRef,
        {
          uid,
          displayName: updatedProfile.displayName,
          email: updatedProfile.email,
          photoURL: updatedProfile.photoURL,
          lastLoginAt: updatedProfile.lastLoginAt,
          brainPerformanceIndex: currentBpi,
          currentDifficultyTier: currentTier,
        },
        { merge: true }
      );
      return updatedProfile;
    } else {
      const nowIso = new Date().toISOString();
      const newProfile: UserProfile = {
        uid,
        displayName: (displayName || 'Cognitive Athlete').slice(0, 80),
        email: email || null,
        photoURL: photoURL || null,
        profileType: 'ADULTS',
        primaryFocus: 'speed',
        dailyTargetMins: 10,
        themePreference: 'DARK',
        soundEnabled: true,
        onboardingCompleted: false,
        brainPerformanceIndex: 650,
        currentDifficultyTier: 5,
        createdAt: nowIso,
        lastLoginAt: nowIso,
      };
      await setDoc(userRef, newProfile);

      const progressRef = doc(db, 'users', uid, 'progress', 'summary');
      const defaultProgress: UserProgressData = {
        userId: uid,
        brainPerformanceIndex: 650,
        currentDifficultyTier: 5,
        totalScore: 0,
        currentStreak: 0,
        totalGamesPlayed: 0,
        stroopHighScore: 0,
        memoryHighScore: 0,
        averageLatencyMs: 0,
        lastUpdated: nowIso,
      };
      await setDoc(progressRef, defaultProgress);

      return newProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Save complete onboarding options
export async function saveOnboardingPreferences(
  uid: string,
  profileType: ProfileType,
  primaryFocus: 'speed' | 'memory' | 'focus' | 'spatial',
  dailyTargetMins: number,
  themePreference: 'DARK' | 'LIGHT' | 'HIGH_CONTRAST' | 'SUNSET',
  cognitiveIndex?: CognitiveIndexMatrix
): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;

  try {
    const nowIso = new Date().toISOString();
    await setDoc(
      userRef,
      {
        uid,
        profileType,
        primaryFocus,
        dailyTargetMins,
        themePreference,
        onboardingCompleted: true,
        cognitiveIndex: cognitiveIndex || null,
        lastLoginAt: nowIso,
      },
      { merge: true }
    );

    let initialTier = 5;
    if (profileType === 'KIDS') initialTier = 2;
    else if (profileType === 'SENIORS') initialTier = 3;

    const progressRef = doc(db, 'users', uid, 'progress', 'summary');
    await setDoc(
      progressRef,
      {
        userId: uid,
        currentDifficultyTier: initialTier,
        cognitiveIndex: cognitiveIndex || null,
        lastUpdated: nowIso,
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Toggle audio setting in Firestore
export async function saveAudioPreference(uid: string, soundEnabled: boolean): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  try {
    await setDoc(userRef, { uid, soundEnabled }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Subscribe to User Progress Summary safely (no uncaught throws inside snapshot callbacks)
export function subscribeUserProgress(
  uid: string,
  onData: (data: UserProgressData | null) => void
) {
  const progressRef = doc(db, 'users', uid, 'progress', 'summary');
  const path = `users/${uid}/progress/summary`;

  return onSnapshot(
    progressRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as UserProgressData);
      } else {
        onData(null);
      }
    },
    (error) => {
      const errInfo = buildErrorInfo(error, OperationType.GET, path);
      console.warn('Firestore Progress Subscription Error:', JSON.stringify(errInfo));
      onData(null);
    }
  );
}

// --- Cost-effective in-memory rolling buffer & debounced summary writer ---
// Cuts Firestore usage from 13 ops per tap down to ~1 write per 30s / session!
const recentTrialBuffers = new Map<string, Array<{ isCorrect: boolean; latencyMs: number }>>();
const pendingSummaryByUid = new Map<string, Partial<UserProgressData>>();
const flushTimers = new Map<string, number>();
const FLUSH_INTERVAL_MS = 30_000;

export async function flushPendingProgressToFirestore(uid?: string): Promise<void> {
  const targetUid = uid || auth.currentUser?.uid;
  if (!targetUid || !auth.currentUser || auth.currentUser.uid !== targetUid) return;

  const timer = flushTimers.get(targetUid);
  if (timer) {
    window.clearTimeout(timer);
    flushTimers.delete(targetUid);
  }

  const pending = pendingSummaryByUid.get(targetUid);
  if (!pending) return;
  pendingSummaryByUid.delete(targetUid);

  const progressRef = doc(db, 'users', targetUid, 'progress', 'summary');
  const userRef = doc(db, 'users', targetUid);
  const path = `users/${targetUid}/progress/summary`;

  try {
    await setDoc(
      progressRef,
      {
        ...pending,
        userId: targetUid,
        lastUpdated: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await setDoc(
      userRef,
      {
        uid: targetUid,
        brainPerformanceIndex: pending.brainPerformanceIndex,
        currentDifficultyTier: pending.currentDifficultyTier,
      },
      { merge: true }
    );
  } catch (error) {
    // Re-queue once silently so offline edits can flush later
    pendingSummaryByUid.set(targetUid, pending);
    const errInfo = buildErrorInfo(error, OperationType.WRITE, path);
    console.warn('Deferred Firestore progress flush failed:', JSON.stringify(errInfo));
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    void flushPendingProgressToFirestore();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      void flushPendingProgressToFirestore();
    }
  });
}

// Compute BPI locally in O(1) and debounce Firestore write (0 reads, ~1 write / 30s!)
export async function recordGameTrialToFirestore(
  uid: string,
  gameType: string,
  isCorrect: boolean,
  latencyMs: number,
  _profileType: ProfileType,
  currentProgress: UserProgressData,
  scoreEarned: number
): Promise<{ nextBpi: number; nextTier: number }> {
  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    return {
      nextBpi: currentProgress.brainPerformanceIndex,
      nextTier: currentProgress.currentDifficultyTier,
    };
  }

  // Update in-memory sliding window of last 10 trials (0 Firestore reads!)
  const buffer = recentTrialBuffers.get(uid) || [];
  buffer.push({ isCorrect, latencyMs });
  if (buffer.length > 10) buffer.shift();
  recentTrialBuffers.set(uid, buffer);

  const existing = pendingSummaryByUid.get(uid);
  const prevTotalScore = existing?.totalScore ?? currentProgress.totalScore;
  const prevStreak = existing?.currentStreak ?? currentProgress.currentStreak;
  const prevGamesPlayed = existing?.totalGamesPlayed ?? currentProgress.totalGamesPlayed;
  const prevStroop = existing?.stroopHighScore ?? currentProgress.stroopHighScore;
  const prevMemory = existing?.memoryHighScore ?? currentProgress.memoryHighScore;
  const prevTier = existing?.currentDifficultyTier ?? currentProgress.currentDifficultyTier;

  const totalTrials = buffer.length;
  const correctCount = buffer.filter((t) => t.isCorrect).length;
  const accuracyPct = totalTrials > 0 ? correctCount / totalTrials : 1;
  const avgLat =
    totalTrials > 0
      ? buffer.reduce((sum, t) => sum + t.latencyMs, 0) / totalTrials
      : latencyMs;

  const nextStreak = isCorrect ? prevStreak + 1 : 0;
  let nextTier = prevTier;
  if (isCorrect && nextStreak >= 3 && nextTier < 10) nextTier += 1;
  else if (!isCorrect && nextTier > 1) nextTier -= 1;

  const accuracyScore = accuracyPct * 500;
  const speedScore = Math.max(0, Math.min(1, (2000 - avgLat) / 2000)) * 300;
  const difficultyScore = (nextTier / 10) * 200;
  const nextBpi = Math.round(
    Math.max(100, Math.min(1000, accuracyScore + speedScore + difficultyScore))
  );

  const stroopHigh = gameType === 'stroop' ? Math.max(prevStroop, scoreEarned) : prevStroop;
  const memoryHigh = gameType === 'memory' ? Math.max(prevMemory, scoreEarned) : prevMemory;

  pendingSummaryByUid.set(uid, {
    brainPerformanceIndex: nextBpi,
    currentDifficultyTier: nextTier,
    totalScore: prevTotalScore + scoreEarned,
    currentStreak: nextStreak,
    totalGamesPlayed: prevGamesPlayed + 1,
    stroopHighScore: stroopHigh,
    memoryHighScore: memoryHigh,
    averageLatencyMs: Math.round(avgLat),
  });

  if (!flushTimers.has(uid)) {
    const tid = window.setTimeout(() => {
      void flushPendingProgressToFirestore(uid);
    }, FLUSH_INTERVAL_MS);
    flushTimers.set(uid, tid);
  }

  // Keep reference to TrialLog type used elsewhere if needed
  void ({} as TrialLog);

  return { nextBpi, nextTier };
}

// Fetch Top Performers (bounded read, only called explicitly if used)
export async function getGlobalLeaderboard(limitCount: number = 10): Promise<UserProfile[]> {
  try {
    const usersCol = collection(db, 'users');
    const q = query(
      usersCol,
      orderBy('brainPerformanceIndex', 'desc'),
      limit(Math.min(25, Math.max(1, limitCount)))
    );
    const snap = await getDocs(q);
    const rankings: UserProfile[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as UserProfile;
      rankings.push({
        ...data,
        uid: docSnap.id,
      });
    });
    return rankings;
  } catch (err) {
    console.warn('Leaderboard query skipped or unavailable:', err);
    return [];
  }
}

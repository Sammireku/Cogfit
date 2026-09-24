import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProfile, UserProgressData, TrialLog } from '../types/user';
import { ProfileType, CognitiveIndexMatrix } from '../types/godot';

enum OperationType {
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
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Fetch or create user profile on login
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
      }

      // Update last login
      const updatedProfile: UserProfile = {
        ...existing,
        displayName: displayName || existing.displayName,
        email: email || existing.email,
        photoURL: photoURL || existing.photoURL,
        lastLoginAt: new Date().toISOString(),
        brainPerformanceIndex: currentBpi,
        currentDifficultyTier: currentTier,
      };
      await updateDoc(userRef, {
        displayName: updatedProfile.displayName,
        email: updatedProfile.email,
        photoURL: updatedProfile.photoURL,
        lastLoginAt: updatedProfile.lastLoginAt,
        brainPerformanceIndex: currentBpi,
        currentDifficultyTier: currentTier,
      });
      return updatedProfile;
    } else {
      // Create fresh onboarding profile
      const newProfile: UserProfile = {
        uid,
        displayName: displayName || 'Cognitive Athlete',
        email,
        photoURL,
        profileType: 'ADULTS',
        primaryFocus: 'speed',
        dailyTargetMins: 10,
        themePreference: 'DARK',
        soundEnabled: true,
        onboardingCompleted: false, // Will trigger onboarding modal
        brainPerformanceIndex: 650,
        currentDifficultyTier: 5,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      await setDoc(userRef, newProfile);

      // Create default progress summary document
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
        lastUpdated: new Date().toISOString(),
      };
      await setDoc(progressRef, defaultProgress);

      return newProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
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
    await updateDoc(userRef, {
      profileType,
      primaryFocus,
      dailyTargetMins,
      themePreference,
      onboardingCompleted: true,
      cognitiveIndex: cognitiveIndex || null,
      lastLoginAt: new Date().toISOString(),
    });

    // Also update baseline difficulty tier in progress summary based on profile
    let initialTier = 5;
    if (profileType === 'KIDS') initialTier = 2;
    else if (profileType === 'SENIORS') initialTier = 3;

    const progressRef = doc(db, 'users', uid, 'progress', 'summary');
    await updateDoc(progressRef, {
      currentDifficultyTier: initialTier,
      cognitiveIndex: cognitiveIndex || null,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Toggle audio setting in Firestore
export async function saveAudioPreference(uid: string, soundEnabled: boolean): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  try {
    await updateDoc(userRef, { soundEnabled });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Subscribe to User Progress Summary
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
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

// Record trial to Firestore
export async function recordGameTrialToFirestore(
  uid: string,
  gameType: 'stroop' | 'memory' | 'nback' | 'speedmatch' | 'shadowmatch' | 'patternexplorer',
  isCorrect: boolean,
  latencyMs: number,
  profileType: ProfileType,
  currentProgress: UserProgressData,
  scoreEarned: number
): Promise<{ nextBpi: number; nextTier: number }> {
  const trialsColRef = collection(db, 'users', uid, 'trials');
  const progressRef = doc(db, 'users', uid, 'progress', 'summary');
  const path = `users/${uid}/trials`;

  try {
    // 1. Add Trial Record
    const trialLog: TrialLog = {
      userId: uid,
      gameType,
      isCorrect,
      latencyMs,
      profileType,
      difficultyTier: currentProgress.currentDifficultyTier,
      timestamp: new Date().toISOString(),
    };
    await addDoc(trialsColRef, trialLog);

    // 2. Fetch last 10 trials to evaluate rolling BPI and adaptive difficulty
    const q = query(trialsColRef, orderBy('timestamp', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);

    const recentTrials: TrialLog[] = [];
    querySnapshot.forEach((docSnap) => {
      recentTrials.push(docSnap.data() as TrialLog);
    });

    const totalTrials = recentTrials.length;
    const correctCount = recentTrials.filter((t) => t.isCorrect).length;
    const accuracyPct = totalTrials > 0 ? correctCount / totalTrials : 1;
    const avgLat =
      totalTrials > 0
        ? recentTrials.reduce((sum, t) => sum + t.latencyMs, 0) / totalTrials
        : latencyMs;

    // Evaluate streak & consecutive successes
    let nextStreak = isCorrect ? currentProgress.currentStreak + 1 : 0;

    // Difficulty scaling
    let nextTier = currentProgress.currentDifficultyTier;
    if (isCorrect && nextStreak >= 3 && nextTier < 10) {
      nextTier += 1;
    } else if (!isCorrect && nextTier > 1) {
      nextTier -= 1;
    }

    // BPI Formula
    const accuracyScore = accuracyPct * 500;
    const speedScore = Math.max(0, Math.min(1, (2000 - avgLat) / 2000)) * 300;
    const difficultyScore = (nextTier / 10) * 200;
    const nextBpi = Math.round(
      Math.max(100, Math.min(1000, accuracyScore + speedScore + difficultyScore))
    );

    // High Scores
    const stroopHigh =
      gameType === 'stroop'
        ? Math.max(currentProgress.stroopHighScore, scoreEarned)
        : currentProgress.stroopHighScore;

    const memoryHigh =
      gameType === 'memory'
        ? Math.max(currentProgress.memoryHighScore, scoreEarned)
        : currentProgress.memoryHighScore;

    const updatedProgress: Partial<UserProgressData> = {
      brainPerformanceIndex: nextBpi,
      currentDifficultyTier: nextTier,
      totalScore: currentProgress.totalScore + scoreEarned,
      currentStreak: nextStreak,
      totalGamesPlayed: currentProgress.totalGamesPlayed + 1,
      stroopHighScore: stroopHigh,
      memoryHighScore: memoryHigh,
      averageLatencyMs: Math.round(avgLat),
      lastUpdated: new Date().toISOString(),
    };

    await updateDoc(progressRef, updatedProgress);

    // Update parent doc cache for index ranking queries
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      brainPerformanceIndex: nextBpi,
      currentDifficultyTier: nextTier,
    });

    return { nextBpi, nextTier };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

// Fetch Top Performers for the Global Cognitive Rank board
export async function getGlobalLeaderboard(limitCount: number = 10): Promise<UserProfile[]> {
  try {
    const usersCol = collection(db, 'users');
    const q = query(
      usersCol,
      orderBy('brainPerformanceIndex', 'desc'),
      limit(limitCount)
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
    console.error('Failed to load global leaderboard:', err);
    return [];
  }
}

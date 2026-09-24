import { ProfileType, CognitiveIndexMatrix } from './godot';

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  profileType: ProfileType;
  primaryFocus: 'speed' | 'memory' | 'focus' | 'spatial';
  dailyTargetMins: number;
  themePreference: 'DARK' | 'LIGHT' | 'HIGH_CONTRAST' | 'SUNSET';
  soundEnabled?: boolean;
  onboardingCompleted: boolean;
  cognitiveIndex?: CognitiveIndexMatrix; // Persisted diagnostic baseline score matrix
  brainPerformanceIndex?: number; // Cached here for global leaderboard query
  currentDifficultyTier?: number; // Cached here for global leaderboard query
  createdAt: string;
  lastLoginAt: string;
}

export interface UserProgressData {
  userId: string;
  brainPerformanceIndex: number; // 100 - 1000
  currentDifficultyTier: number; // 1 - 10
  totalScore: number;
  currentStreak: number;
  totalGamesPlayed: number;
  stroopHighScore: number;
  memoryHighScore: number;
  cognitiveIndex?: CognitiveIndexMatrix; // Synced diagnostic scores
  averageLatencyMs: number;
  lastUpdated: string;
}

export interface TrialLog {
  id?: string;
  userId: string;
  gameType: 'stroop' | 'memory' | 'nback' | 'speedmatch' | 'shadowmatch' | 'patternexplorer';
  isCorrect: boolean;
  latencyMs: number;
  profileType: ProfileType;
  difficultyTier: number;
  timestamp: string;
}

export type ProfileType = 'KIDS' | 'TEENS' | 'YOUNG_ADULTS' | 'ADULTS' | 'SENIORS';

export type AgeBracketKey =
  | '5-11'
  | '12-17'
  | '18-25'
  | '26-55'
  | '56+';

export type ThemeType = 'BRIGHT_GAMIFIED' | 'DARK_MINIMALIST' | 'HIGH_CONTRAST' | 'SUNSET_PASTEL';

export interface CognitiveIndexMatrix {
  workingMemory: number;
  processingSpeed: number;
  focusAttention: number;
  visuospatial: number;
  cognitiveFlexibility: number;
}

export interface ProfileConfig {
  id: ProfileType;
  ageBracketKey: AgeBracketKey;
  name: string;
  ageRange: string;
  themeType: ThemeType;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  cardColor: string;
  textColor: string;
  gridSize: number; // e.g. 3 for 3x3, 6 for 6x6, 4 for 4x4
  stroopTimeLimit: number; // in seconds
  stroopColorCount: number;
  nBackLevel: number;
  fontSizeMultiplier: number;
  description: string;
  targetFocus: string;
  styleDesc: string;
}

export interface StroopStimulus {
  text: string;
  colorName: string;
  colorHex: string;
  isCongruent: boolean;
}

export interface GameTrialResult {
  isCorrect: boolean;
  reactionTimeMs: number;
  timestamp: number;
}

export interface CognitiveMetrics {
  brainPerformanceIndex: number; // BPI 0-1000
  currentDifficultyTier: number; // 1 to 10
  totalGamesPlayed: number;
  successRate: number; // 0.0 to 1.0
  averageLatencyMs: number;
  streak: number;
  history: GameTrialResult[];
}

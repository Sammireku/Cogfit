import { CognitiveDomain, COHORT_NORMS, zScoreToPercentile, calculateRawScore, calculateCognitiveAge } from '../cognitive_engine/cognitiveTaxonomy';
import { IRTConfig, difficultyToTier } from '../cognitive_engine/irtEngine';

export interface DomainScoreState {
  domain: CognitiveDomain;
  scaledScore: number; // 100 +/- 15
  percentile: number;  // 0.1 to 99.9
  theta: number;       // IRT ability [-3.0 to 3.0]
  beta: number;        // IRT current difficulty [-3.0 to 3.0]
  streakCount: number;
}

export interface SessionRecord {
  id: string;
  timestamp: string;
  domain: CognitiveDomain;
  accuracy: number;
  avgReactionTime: number;
  rawScore: number;
  scaledScore: number;
  difficultyBeta: number;
  isFlaggedBot: boolean;
}

export interface UserCognitiveProfile {
  profileId: string;
  name: string;
  age: number;
  ageBracket: 'junior' | 'adult' | 'senior';
  domainProfiles: Record<CognitiveDomain, DomainScoreState>;
  overallIndex: number; // Mean of domain scaled scores
  cognitiveAge: number;
  sessionCount: number;
  dailyStreak: number;
}

const DEFAULT_DOMAINS: Record<CognitiveDomain, DomainScoreState> = {
  fluid_reasoning: { domain: 'fluid_reasoning', scaledScore: 100, percentile: 50.0, theta: 0.0, beta: 0.0, streakCount: 0 },
  working_memory: { domain: 'working_memory', scaledScore: 100, percentile: 50.0, theta: 0.0, beta: 0.0, streakCount: 0 },
  processing_speed: { domain: 'processing_speed', scaledScore: 100, percentile: 50.0, theta: 0.0, beta: 0.0, streakCount: 0 },
  executive_function: { domain: 'executive_function', scaledScore: 100, percentile: 50.0, theta: 0.0, beta: 0.0, streakCount: 0 },
  visuospatial: { domain: 'visuospatial', scaledScore: 100, percentile: 50.0, theta: 0.0, beta: 0.0, streakCount: 0 },
};

/**
 * Creates an empty default cognitive profile based on user's name, chronological age, and profile ID
 */
export function createInitialCognitiveProfile(
  profileId: string,
  name: string,
  age: number
): UserCognitiveProfile {
  let ageBracket: 'junior' | 'adult' | 'senior' = 'adult';
  if (age <= 12) ageBracket = 'junior';
  else if (age >= 60) ageBracket = 'senior';

  return {
    profileId,
    name,
    age,
    ageBracket,
    domainProfiles: { ...DEFAULT_DOMAINS },
    overallIndex: 100,
    cognitiveAge: age,
    sessionCount: 0,
    dailyStreak: 0,
  };
}

/**
 * Updates a cognitive domain score state with a new session metrics
 */
export function evaluateSessionAndMutateProfile(
  profile: UserCognitiveProfile,
  domain: CognitiveDomain,
  accuracy: number, // 0 to 100
  avgReactionTimeMs: number,
  isFlaggedBot: boolean = false
): { updatedProfile: UserCognitiveProfile; rawScore: number; scaledScore: number; isNewPersonalBest: boolean } {
  if (isFlaggedBot) {
    return { updatedProfile: profile, rawScore: 0, scaledScore: 100, isNewPersonalBest: false };
  }

  const cohort = profile.ageBracket;
  const norms = COHORT_NORMS[cohort][domain];

  // 1. Calculate raw score
  const rawScore = calculateRawScore(accuracy, avgReactionTimeMs, domain);

  // 2. Normalization against cohort (Z-score calculation)
  const zScore = (rawScore - norms.mean) / norms.sd;

  // 3. Scaled score standard cognitive index (100 +/- 15)
  const scaledScore = Math.max(50, Math.min(150, Math.round(100 + zScore * 15)));

  // 4. Update the profile
  const domainProfile = profile.domainProfiles[domain];
  const isNewPersonalBest = scaledScore > domainProfile.scaledScore;

  // Simple theta (ability) correction mapping from scaledScore to [-3.0, 3.0]
  // Standard Normal matches 100 -> theta 0.0. Each 15 pts is 1 SD.
  const updatedTheta = Math.max(-3.0, Math.min(3.0, (scaledScore - 100) / 15));

  // Maintain beta difficulty near ability
  const updatedBeta = Math.max(-3.0, Math.min(3.0, updatedTheta * 0.95));

  const updatedDomain: DomainScoreState = {
    domain,
    scaledScore,
    percentile: zScoreToPercentile(zScore),
    theta: updatedTheta,
    beta: updatedBeta,
    streakCount: accuracy >= 80 ? domainProfile.streakCount + 1 : 0
  };

  const updatedDomains = {
    ...profile.domainProfiles,
    [domain]: updatedDomain
  };

  // Compute aggregate indicators
  const domainsArray = Object.values(updatedDomains);
  const aggregateIndex = Math.round(domainsArray.reduce((acc, curr) => acc + curr.scaledScore, 0) / domainsArray.length);
  const updatedCognitiveAge = calculateCognitiveAge(aggregateIndex, profile.age);

  const updatedProfile: UserCognitiveProfile = {
    ...profile,
    domainProfiles: updatedDomains,
    overallIndex: aggregateIndex,
    cognitiveAge: updatedCognitiveAge,
    sessionCount: profile.sessionCount + 1
  };

  return {
    updatedProfile,
    rawScore,
    scaledScore,
    isNewPersonalBest
  };
}

/**
 * Synchronizes cognitive profiles with localStorage
 */
export function loadCognitiveProfileFromCache(profileId: string): UserCognitiveProfile | null {
  try {
    const data = localStorage.getItem(`cogfit_profile_v2_${profileId}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveCognitiveProfileToCache(profile: UserCognitiveProfile): void {
  try {
    localStorage.setItem(`cogfit_profile_v2_${profile.profileId}`, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to cache cognitive profile', e);
  }
}

/**
 * Manage dynamic session logs
 */
export function getSessionHistoryFromCache(profileId: string): SessionRecord[] {
  try {
    const data = localStorage.getItem(`cogfit_history_v2_${profileId}`);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addSessionHistoryRecord(profileId: string, record: SessionRecord): void {
  try {
    const history = getSessionHistoryFromCache(profileId);
    const updated = [record, ...history].slice(0, 50); // Keep last 50
    localStorage.setItem(`cogfit_history_v2_${profileId}`, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save session record', e);
  }
}

import { GameTrialResult } from '../types/godot';
import { UserProfileAccount } from '../types/multiuser';

export interface DomainPerformanceScore {
  domainKey: 'memory' | 'speed' | 'executive' | 'reasoning' | 'visuospatial';
  domainName: string;
  recommendedGameId: string;
  recommendedGameName: string;
  accuracyPct: number;
  avgLatencyMs: number;
  scoreCount: number;
  color: string;
  badge: string;
}

export interface AiCoachRecommendation {
  weakestDomain: DomainPerformanceScore;
  strongestDomain: DomainPerformanceScore;
  coachingMessage: string;
  suggestedStakeBpi: number;
  suggestedChallengeGameType: string;
  suggestedChallengeGameName: string;
  timestamp: number;
}

const DOMAIN_CONFIGS = [
  {
    key: 'memory' as const,
    name: 'Working Memory (WMC)',
    gameId: 'nback',
    gameName: 'Dual N-Back Sprint',
    color: '#d946ef',
    badge: 'Buffer Updating',
  },
  {
    key: 'speed' as const,
    name: 'Processing Speed (Gs)',
    gameId: 'speedmatch',
    gameName: 'Saccadic Speed Match',
    color: '#f59e0b',
    badge: 'Visual Discrimination',
  },
  {
    key: 'executive' as const,
    name: 'Inhibitory Control (EF)',
    gameId: 'stroop',
    gameName: 'Stroop Color Clash',
    color: '#00f5ff',
    badge: 'Inhibitory Control',
  },
  {
    key: 'reasoning' as const,
    name: 'Fluid Reasoning (Gf)',
    gameId: 'matrixreasoning',
    gameName: 'Logical Gate Matrix',
    color: '#06b6d4',
    badge: 'Deductive Logic',
  },
];

export function analyzeCognitiveDomains(
  profile?: UserProfileAccount | null,
  history: GameTrialResult[] = []
): DomainPerformanceScore[] {
  const levelScores = profile?.levelScores || {};

  return DOMAIN_CONFIGS.map((config) => {
    let accuracyPct = 75; // baseline
    let avgLatencyMs = 450;
    let count = 0;

    // Evaluate levelScores matching config.gameId
    const scoreItem = levelScores[config.gameId] || levelScores[config.key];
    if (scoreItem) {
      accuracyPct = Math.round(scoreItem.accuracy * 100);
      count += 1;
    }

    // Evaluate history trials if available
    if (history.length > 0) {
      const trials = history.filter((h) => h.reactionTimeMs > 0);
      if (trials.length > 0) {
        const correctCount = trials.filter((t) => t.isCorrect).length;
        const calcAcc = Math.round((correctCount / trials.length) * 100);
        // blend
        accuracyPct = Math.round((accuracyPct + calcAcc) / 2);
        avgLatencyMs = Math.round(
          trials.reduce((acc, t) => acc + t.reactionTimeMs, 0) / trials.length
        );
        count += trials.length;
      }
    }

    return {
      domainKey: config.key,
      domainName: config.name,
      recommendedGameId: config.gameId,
      recommendedGameName: config.gameName,
      accuracyPct,
      avgLatencyMs,
      scoreCount: count,
      color: config.color,
      badge: config.badge,
    };
  });
}

export function generateAiCoachRecommendation(
  profile?: UserProfileAccount | null,
  history: GameTrialResult[] = []
): AiCoachRecommendation {
  const domainScores = analyzeCognitiveDomains(profile, history);

  // Sort by accuracy ascending (lowest accuracy = weakest)
  const sorted = [...domainScores].sort((a, b) => a.accuracyPct - b.accuracyPct);
  const weakest = sorted[0];
  const strongest = sorted[sorted.length - 1];

  let coachingMessage = '';
  if (weakest.domainKey === 'memory') {
    coachingMessage = `Your Working Memory accuracy is currently at ${weakest.accuracyPct}%. Multi-item sequence buffer retention is your primary growth lever. Target 2-Back Sprint in Cognitive Challenge mode with a 50 BPI stake!`;
  } else if (weakest.domainKey === 'speed') {
    coachingMessage = `Your Visual Processing Velocity is at ${weakest.accuracyPct}% (${weakest.avgLatencyMs}ms latency). Feature discrimination speed requires stimulus priming. Stake 50 BPI in Velocity Search Challenge!`;
  } else if (weakest.domainKey === 'executive') {
    coachingMessage = `Your Inhibitory Control accuracy is at ${weakest.accuracyPct}%. Interference suppression under time constraints can be sharpened with Incongruent Color Stroop. Stake 50 BPI to earn Gems!`;
  } else {
    coachingMessage = `Your Fluid Reasoning matrix score is at ${weakest.accuracyPct}%. Deductive relational pattern solving will strengthen frontoparietal connectivity. Try Matrix Deduction Challenge now!`;
  }

  return {
    weakestDomain: weakest,
    strongestDomain: strongest,
    coachingMessage,
    suggestedStakeBpi: 50,
    suggestedChallengeGameType: weakest.recommendedGameId,
    suggestedChallengeGameName: weakest.recommendedGameName,
    timestamp: Date.now(),
  };
}

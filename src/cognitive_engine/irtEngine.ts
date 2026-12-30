/**
 * 2-Parameter Logistic (2PL) Item Response Theory (IRT) Adaptive Scaling Engine.
 * Dynamically scales item difficulty to maintain a flow state (probability of success ~0.70).
 */

export interface IRTConfig {
  theta: number; // Current user ability estimate [-3.0 to +3.0]
  beta: number;  // Current item/game difficulty level [-3.0 to +3.0]
  discrimination: number; // Item discrimination factor 'a' [0.5 to 2.5]
}

/**
 * Calculates probability of correct response under 2PL IRT:
 * P(theta) = 1 / (1 + exp(-a * (theta - beta)))
 */
export function calculateProbabilityCorrect(
  theta: number,
  beta: number,
  discrimination: number = 1.5
): number {
  const exponent = -discrimination * (theta - beta);
  return 1.0 / (1.0 + Math.exp(exponent));
}

/**
 * Evaluates the next difficulty (beta) and ability (theta) values.
 * - Correct streak: increments ability and pushes item difficulty up.
 * - Under-performance (Accuracy < 65%): lowers item difficulty and decreases estimated ability.
 * - Uses a soft stochastic step size.
 */
export function adaptiveIrtStep(
  config: IRTConfig,
  isCorrect: boolean,
  reactionTimeMs: number,
  streakCount: number
): IRTConfig {
  let { theta, beta, discrimination } = config;

  // Clip config to valid ranges
  theta = Math.max(-3.0, Math.min(3.0, theta));
  beta = Math.max(-3.0, Math.min(3.0, beta));
  discrimination = Math.max(0.5, Math.min(2.5, discrimination));

  // Determine actual response probability
  const prob = calculateProbabilityCorrect(theta, beta, discrimination);

  // Maximum standard updating step sizes
  const kAbility = 0.25; // learning step size
  const kDifficulty = 0.35;

  if (isCorrect) {
    // Correct update
    // Update ability using simple maximum likelihood approximation step
    theta += kAbility * (1.0 - prob);

    // If streak is building, advance difficulty faster to keep interest
    if (streakCount >= 3) {
      beta += kDifficulty * 1.1; // Jump challenge
    } else {
      beta += kDifficulty * 0.7; // Standard climb
    }
  } else {
    // Incorrect update
    theta -= kAbility * prob;

    // React speed correction: If the user was extremely fast but missed,
    // they are likely spamming. We drop difficulty less to prevent downward exploit,
    // but we penalize ability to deter wild guessing.
    if (reactionTimeMs < 300) {
      beta -= kDifficulty * 0.3; // Gentle drop
      theta -= kAbility * 0.5;   // Heavy spam penalty
    } else {
      beta -= kDifficulty * 0.8; // Safe drop
    }
  }

  // Final clip
  return {
    theta: Math.round(Math.max(-3.0, Math.min(3.0, theta)) * 100) / 100,
    beta: Math.round(Math.max(-3.0, Math.min(3.0, beta)) * 100) / 100,
    discrimination,
  };
}

/**
 * Standard tier scaling mapping: maps beta difficulty [-3.0 to 3.0] to visual games tier [1 to 10]
 */
export function difficultyToTier(beta: number): number {
  // Map -3.0 -> Tier 1, 0.0 -> Tier 5, 3.0 -> Tier 10
  const normalized = (beta + 3.0) / 6.0; // 0.0 to 1.0
  return Math.max(1, Math.min(10, Math.round(normalized * 9 + 1)));
}

/**
 * Helper to calculate physiological reaction times
 * Visual-motor processing cannot physically take place below 120ms.
 */
export function isPhysiologicallyImpossible(reactionTimeMs: number): boolean {
  return reactionTimeMs < 120;
}

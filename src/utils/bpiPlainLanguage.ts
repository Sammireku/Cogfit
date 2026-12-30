/**
 * BPI Plain-Language Translation Utility
 * Translates clinical 0-1000 Brain Performance Index metrics into intuitive human summaries.
 */

export interface BpiTranslation {
  tierName: string;
  oneLiner: string;
  context: string;
  badgeColor: string;
  statusEmoji: string;
  energyLevel: 'optimal' | 'strong' | 'stable' | 'fatigued' | 'depleted';
}

/**
 * Returns a human-friendly plain language translation of a BPI score
 * @param bpi Current Brain Performance Index (0-1000)
 * @param baseline Rolling baseline or age average (default 695)
 * @param avgLatency Optional average millisecond reaction time
 */
export function getBpiPlainLanguage(
  bpi: number,
  baseline: number = 695,
  avgLatency?: number
): BpiTranslation {
  const delta = bpi - baseline;
  const isAbove = delta >= 0;

  if (bpi >= 850) {
    return {
      tierName: 'Apex Flow State',
      oneLiner: '⚡ Lightning-fast and exceptionally steady — peak executive clarity!',
      context: 'Your neural circuits are firing with near-zero hesitation. Perfect window for high-stakes problem solving.',
      badgeColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
      statusEmoji: '🌟',
      energyLevel: 'optimal',
    };
  }

  if (bpi >= 750) {
    return {
      tierName: 'Sharp & Agile',
      oneLiner: isAbove
        ? `🔥 +${delta} above baseline — faster & sharper than yesterday!`
        : '🔥 Strong cognitive momentum with consistent decision speed.',
      context: 'Prefrontal working memory is primed; distractions are filtered out effortlessly.',
      badgeColor: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
      statusEmoji: '⚡',
      energyLevel: 'strong',
    };
  }

  if (bpi >= 670) {
    return {
      tierName: 'Steady Baseline',
      oneLiner: delta === 0
        ? '🎯 Operating right at your calibrated baseline readiness.'
        : isAbove
        ? `📈 +${delta} points over baseline — steady, dependable focus.`
        : `⚖️ Operating ${Math.abs(delta)} pts near baseline — stable mental pace.`,
      context: 'Reliable mental stamina. Great state for structured daily cognitive circuits.',
      badgeColor: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
      statusEmoji: '🎯',
      energyLevel: 'stable',
    };
  }

  if (bpi >= 580) {
    return {
      tierName: 'Mild Fatigue Alert',
      oneLiner: `📉 ${Math.abs(delta)} pts below baseline — slight cognitive lag detected.`,
      context: 'Reaction speed is slightly taxed by mental exertion. A 2-minute breathwork reset is recommended.',
      badgeColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
      statusEmoji: '⚠️',
      energyLevel: 'fatigued',
    };
  }

  return {
    tierName: 'Recovery Needed',
    oneLiner: '💤 Cognitive reserve depleted — attention speed has slowed noticeably.',
    context: 'Prefrontal resources are exhausted. Rest your eyes, hydrate, and take a Focus Reset.',
    badgeColor: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
    statusEmoji: '🛑',
    energyLevel: 'depleted',
  };
}

/**
 * Returns plain explanation of why adaptive difficulty adjusted
 */
export function getDifficultyChangeExplanation(
  tier: number,
  previousTier: number,
  streak: number,
  lastLatencyMs?: number
): string {
  if (tier > previousTier) {
    return `Tier bumped up to ${tier}: +${streak} correct streak with rapid ${lastLatencyMs ? `${lastLatencyMs}ms` : 'sub-400ms'} response!`;
  }
  if (tier < previousTier) {
    return `Tier eased to ${tier}: Pace adjusted to restore working memory precision and prevent frustration.`;
  }
  return `Tier ${tier} maintained: Optimal psychometric challenge zone.`;
}

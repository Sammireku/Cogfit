/**
 * Scientific Cognitive Taxonomy Engine
 * Core cognitive domains, norms, and raw psychometric formulas.
 */

export type CognitiveDomain = 'fluid_reasoning' | 'working_memory' | 'processing_speed' | 'executive_function' | 'visuospatial';

export interface DomainMetadata {
  id: CognitiveDomain;
  name: string;
  clinicalAcronym: string;
  description: string;
  targetMetrics: string;
}

export const COGNITIVE_DOMAINS: Record<CognitiveDomain, DomainMetadata> = {
  fluid_reasoning: {
    id: 'fluid_reasoning',
    name: 'Fluid Reasoning',
    clinicalAcronym: 'Gf',
    description: 'Matrix deduction, logical progression, novel problem-solving.',
    targetMetrics: 'Deductive reasoning and relational abstract thinking.'
  },
  working_memory: {
    id: 'working_memory',
    name: 'Working Memory',
    clinicalAcronym: 'WMC',
    description: 'Active spatial retention, digit manipulation, set tracking.',
    targetMetrics: 'Storage capacity and simultaneous information updating.'
  },
  processing_speed: {
    id: 'processing_speed',
    name: 'Processing Speed',
    clinicalAcronym: 'Gs',
    description: 'Visual search, rapid symbol coding, quick visual motor response.',
    targetMetrics: 'Visual attention speed and basic motor-visual speed.'
  },
  executive_function: {
    id: 'executive_function',
    name: 'Executive Function',
    clinicalAcronym: 'EF',
    description: 'Cognitive flexibility, set-shifting, color-word Stroop interference.',
    targetMetrics: 'Attentional inhibition and dynamic task-switching.'
  },
  visuospatial: {
    id: 'visuospatial',
    name: 'Visuospatial Processing',
    clinicalAcronym: 'Gv',
    description: 'Mental rotation, perspective-taking, grid alignment.',
    targetMetrics: 'Spatial mapping and 3D coordinate transformation.'
  }
};

/**
 * Age-Norm Cohort Mean (mu) and Standard Deviation (sigma) for each domain
 * Norms vary by cohort to provide scientific, age-appropriate calibration:
 * - Juniors (6-12): developing myelination, slower speed, high plasticity.
 * - Adults (13-59): peak processing speeds and cognitive flexibility.
 * - Seniors (60+): stabilized wisdom, slower motor speeds, relaxed timers.
 */
export interface AgeCohortNorms {
  mean: number;
  sd: number;
}

export const COHORT_NORMS: Record<'junior' | 'adult' | 'senior', Record<CognitiveDomain, AgeCohortNorms>> = {
  junior: {
    fluid_reasoning: { mean: 450, sd: 80 },
    working_memory: { mean: 420, sd: 90 },
    processing_speed: { mean: 400, sd: 85 },
    executive_function: { mean: 380, sd: 95 },
    visuospatial: { mean: 410, sd: 90 }
  },
  adult: {
    fluid_reasoning: { mean: 650, sd: 100 },
    working_memory: { mean: 620, sd: 95 },
    processing_speed: { mean: 680, sd: 110 },
    executive_function: { mean: 640, sd: 105 },
    visuospatial: { mean: 600, sd: 100 }
  },
  senior: {
    fluid_reasoning: { mean: 480, sd: 90 },
    working_memory: { mean: 500, sd: 85 },
    processing_speed: { mean: 390, sd: 95 },
    executive_function: { mean: 460, sd: 90 },
    visuospatial: { mean: 440, sd: 85 }
  }
};

/**
 * Calculate raw cognitive performance metric:
 * S = w1 * AccuracyRate (0-100) + w2 * (10000 / ln(reactionTimeMs))
 * Weight defaults: accuracy weight (0.6), response speed weight (0.4)
 */
export function calculateRawScore(
  accuracyRate: number, // 0 to 100
  reactionTimeMs: number, // positive milliseconds
  domain: CognitiveDomain
): number {
  const safeAcc = Math.max(0, Math.min(100, accuracyRate));
  const safeRt = Math.max(120, reactionTimeMs); // 120ms physiological limit

  // Logarithmic reaction speed conversion so speed reward doesn't decay linearly or explode
  const speedComponent = 12000 / Math.log(safeRt);

  // Align domain weights: Processing Speed emphasizes response speed, Fluid Reasoning emphasizes Accuracy
  let wAcc = 0.5;
  let wSpeed = 0.5;

  if (domain === 'fluid_reasoning' || domain === 'visuospatial') {
    wAcc = 0.7;
    wSpeed = 0.3;
  } else if (domain === 'processing_speed') {
    wAcc = 0.3;
    wSpeed = 0.7;
  } else if (domain === 'executive_function' || domain === 'working_memory') {
    wAcc = 0.6;
    wSpeed = 0.4;
  }

  const score = (safeAcc * 6.5 * wAcc) + (speedComponent * wSpeed);
  return Math.round(Math.max(100, Math.min(1000, score)));
}

/**
 * Standard Normal CDF approximation to convert Z-Score to Percentile Rank
 */
export function zScoreToPercentile(z: number): number {
  // Abromowitz and Stegun formula approximation
  const t = 1.0 / (1.0 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804;
  const p = d * Math.exp(-0.5 * z * z) * t * (
    0.319381530 + t * (
      -0.356563782 + t * (
        1.781477937 + t * (
          -1.821255978 + t * 1.330274429
        )
      )
    )
  );
  let pct = z > 0 ? 1.0 - p : p;
  pct = Math.max(0.001, Math.min(0.999, pct));
  return Math.round(pct * 1000) / 10; // e.g. 98.6
}

/**
 * Dynamic Brain Age computation:
 * Brain Age mapping relative to standardized norm curves.
 */
export function calculateCognitiveAge(
  averageIndex: number,
  chronologicalAge: number
): number {
  const diff = averageIndex - 100;
  // Index of 100 matches active chronological age.
  // Higher index = younger/faster brain. Lower index = older brain.
  const modifier = diff * 0.15; // 15 points above 100 subtracts ~2.2 years
  const computedAge = Math.round(chronologicalAge - modifier);
  return Math.max(Math.round(chronologicalAge * 0.5), Math.min(Math.round(chronologicalAge * 1.5), computedAge));
}

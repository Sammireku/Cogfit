import React from 'react';
import { CognitiveDomain } from '../cognitive_engine/cognitiveTaxonomy';
import { DomainScoreState } from '../store/cognitiveProfile';

interface BrainRadarChartProps {
  domainProfiles: Record<CognitiveDomain, DomainScoreState>;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

const DOMAIN_KEYS: CognitiveDomain[] = [
  'fluid_reasoning',
  'working_memory',
  'processing_speed',
  'executive_function',
  'visuospatial'
];

const DOMAIN_LABELS: Record<CognitiveDomain, string> = {
  fluid_reasoning: 'Reasoning (Gf)',
  working_memory: 'Memory (WMC)',
  processing_speed: 'Speed (Gs)',
  executive_function: 'Executive (EF)',
  visuospatial: 'Spatial (Gv)'
};

export const BrainRadarChart: React.FC<BrainRadarChartProps> = ({
  domainProfiles,
  theme = 'neumorphic'
}) => {
  // Center of the 240x240 SVG grid
  const cx = 120;
  const cy = 120;
  const rMax = 80; // Maximum polygon radius

  // Map 5 angles for 5 domains (360 / 5 = 72 deg spacing)
  const getCoordinatesForValue = (index: number, scaledScore: number) => {
    // Map scaled score (from 50 to 150) into a percentage scale (0 to 1)
    const normValue = Math.max(0.1, Math.min(1.0, (scaledScore - 50) / 100));
    const angle = (index * 72 - 90) * (Math.PI / 180); // Start pointing up
    const r = rMax * normValue;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  // Coordinates for grid rings
  const ringSteps = [0.25, 0.5, 0.75, 1.0];

  // User coordinate string
  const points = DOMAIN_KEYS.map((key, idx) => {
    const score = domainProfiles[key]?.scaledScore ?? 100;
    const { x, y } = getCoordinatesForValue(idx, score);
    return `${x},${y}`;
  }).join(' ');

  // Cohort average reference (Standard Mean = 100)
  const normPoints = DOMAIN_KEYS.map((_, idx) => {
    const { x, y } = getCoordinatesForValue(idx, 100);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full max-w-sm mx-auto p-4 bg-slate-950/70 border border-slate-900 rounded-2xl flex flex-col items-center">
      <div className="relative w-full aspect-square max-w-[280px]">
        <svg viewBox="0 0 240 240" className="w-full h-full">
          {/* Concentric grid rings */}
          {ringSteps.map((step, rIdx) => {
            const polygonPoints = DOMAIN_KEYS.map((_, idx) => {
              const angle = (idx * 72 - 90) * (Math.PI / 180);
              const r = rMax * step;
              return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
            }).join(' ');

            return (
              <polygon
                key={rIdx}
                points={polygonPoints}
                fill="none"
                stroke={theme === 'highcontrast' ? '#000000' : 'rgba(148, 163, 184, 0.15)'}
                strokeWidth={1}
                strokeDasharray={rIdx < 3 ? '2,2' : 'none'}
              />
            );
          })}

          {/* Radial axis spokes */}
          {DOMAIN_KEYS.map((_, idx) => {
            const angle = (idx * 72 - 90) * (Math.PI / 180);
            return (
              <line
                key={idx}
                x1={cx}
                y1={cy}
                x2={cx + rMax * Math.cos(angle)}
                y2={cy + rMax * Math.sin(angle)}
                stroke="rgba(148, 163, 184, 0.18)"
                strokeWidth={1}
              />
            );
          })}

          {/* Average Cohort Reference Polygon */}
          <polygon
            points={normPoints}
            fill="none"
            stroke="rgba(245, 158, 11, 0.5)"
            strokeWidth={1.5}
            strokeDasharray="4,2"
          />

          {/* User Score Area Polygon */}
          <polygon
            points={points}
            fill={theme === 'playful' ? 'rgba(99, 102, 241, 0.22)' : 'rgba(6, 182, 212, 0.25)'}
            stroke={theme === 'playful' ? '#6366f1' : '#06b6d4'}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />

          {/* Highlight markers and labels */}
          {DOMAIN_KEYS.map((key, idx) => {
            const score = domainProfiles[key]?.scaledScore ?? 100;
            const coord = getCoordinatesForValue(idx, score);
            const labelCoord = getCoordinatesForValue(idx, 118); // Push slightly further out for labels

            // Text adjustment
            let textAnchor: 'middle' | 'start' | 'end' = 'middle';
            if (labelCoord.x > cx + 10) textAnchor = 'start';
            if (labelCoord.x < cx - 10) textAnchor = 'end';

            return (
              <g key={key}>
                {/* Score Dot */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={4.5}
                  fill={theme === 'playful' ? '#6366f1' : '#06b6d4'}
                  stroke="#ffffff"
                  strokeWidth={1}
                />

                {/* Score Text Label */}
                <text
                  x={labelCoord.x}
                  y={labelCoord.y + 4}
                  fill={theme === 'highcontrast' ? '#000000' : '#f8fafc'}
                  fontSize="8.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                  textAnchor={textAnchor}
                >
                  {DOMAIN_LABELS[key]} ({score})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex gap-4 justify-center text-[10px] font-mono mt-2">
        <span className="flex items-center gap-1.5 text-cyan-400">
          <span className="w-2.5 h-2.5 bg-cyan-400/30 border border-cyan-400 rounded" />
          <span>Active BVI Score</span>
        </span>
        <span className="flex items-center gap-1.5 text-amber-500">
          <span className="w-2.5 h-0.5 border-t-2 border-dashed border-amber-500" />
          <span>Age Cohort Mean</span>
        </span>
      </div>
    </div>
  );
};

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
  'visuospatial',
];

const DOMAIN_LABELS: Record<CognitiveDomain, string> = {
  fluid_reasoning: 'Reasoning (Gf)',
  working_memory: 'Memory (WMC)',
  processing_speed: 'Speed (Gs)',
  executive_function: 'Executive (EF)',
  visuospatial: 'Spatial (Gv)',
};

export const BrainRadarChart: React.FC<BrainRadarChartProps> = ({
  domainProfiles,
  theme = 'neumorphic',
}) => {
  const cx = 120;
  const cy = 120;
  const rMax = 76;

  const getCoordinatesForValue = (index: number, scaledScore: number) => {
    const normValue = Math.max(0.1, Math.min(1.0, (scaledScore - 50) / 100));
    const angle = (index * 72 - 90) * (Math.PI / 180);
    const r = rMax * normValue;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const ringSteps = [0.25, 0.5, 0.75, 1.0];

  const points = DOMAIN_KEYS.map((key, idx) => {
    const score = domainProfiles[key]?.scaledScore ?? 100;
    const { x, y } = getCoordinatesForValue(idx, score);
    return `${x},${y}`;
  }).join(' ');

  const normPoints = DOMAIN_KEYS.map((_, idx) => {
    const { x, y } = getCoordinatesForValue(idx, 100);
    return `${x},${y}`;
  }).join(' ');

  const primaryStroke = theme === 'highcontrast' ? '#065F46' : '#635BFF';
  const primaryFill =
    theme === 'highcontrast' ? 'rgba(6, 95, 70, 0.16)' : 'rgba(99, 91, 255, 0.18)';

  return (
    <div className="w-full max-w-sm mx-auto p-4 bg-[#FAF9F5] border border-[#E8E8F0] rounded-2xl flex flex-col items-center">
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
                stroke="#D8D6E8"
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
                stroke="#D8D6E8"
                strokeWidth={1}
              />
            );
          })}

          {/* Average Cohort Reference Polygon */}
          <polygon
            points={normPoints}
            fill="none"
            stroke="#D97706"
            strokeWidth={1.5}
            strokeDasharray="4,2"
          />

          {/* User Score Area Polygon */}
          <polygon
            points={points}
            fill={primaryFill}
            stroke={primaryStroke}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />

          {/* Highlight markers and high-contrast readable labels */}
          {DOMAIN_KEYS.map((key, idx) => {
            const score = domainProfiles[key]?.scaledScore ?? 100;
            const coord = getCoordinatesForValue(idx, score);
            const labelCoord = getCoordinatesForValue(idx, 126);

            let textAnchor: 'middle' | 'start' | 'end' = 'middle';
            if (labelCoord.x > cx + 10) textAnchor = 'start';
            if (labelCoord.x < cx - 10) textAnchor = 'end';

            return (
              <g key={key}>
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={4.5}
                  fill={primaryStroke}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />

                <text
                  x={labelCoord.x}
                  y={labelCoord.y + 3}
                  fill="#1E1B4B"
                  fontSize="8"
                  fontWeight="700"
                  textAnchor={textAnchor}
                >
                  {DOMAIN_LABELS[key]}
                </text>
                <text
                  x={labelCoord.x}
                  y={labelCoord.y + 13}
                  fill={primaryStroke}
                  fontSize="8"
                  fontWeight="800"
                  textAnchor={textAnchor}
                >
                  ({score})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex gap-4 justify-center text-[11px] font-bold mt-2">
        <span className="flex items-center gap-1.5 text-[#4C1D95]">
          <span
            className="w-2.5 h-2.5 rounded-sm border"
            style={{ backgroundColor: primaryFill, borderColor: primaryStroke }}
          />
          <span>Active Score</span>
        </span>
        <span className="flex items-center gap-1.5 text-[#92400E]">
          <span className="w-3 h-0.5 border-t-2 border-dashed border-[#D97706]" />
          <span>Cohort Mean</span>
        </span>
      </div>
    </div>
  );
};

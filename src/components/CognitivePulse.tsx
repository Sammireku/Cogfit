import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  Sparkles,
  Info,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { GameTrialResult } from '../types/godot';

export interface CognitivePulseProps {
  history?: GameTrialResult[];
  targetLatencyMs?: number;
  currentTheme?: 'dark' | 'playful' | 'highcontrast' | 'sunset' | 'neumorphic' | string;
  themeMode?: 'light' | 'dark';
  cohortTheme?: 'kids' | 'seniors' | 'adults';
  compact?: boolean;
  onSimulateTrial?: (isCorrect: boolean, latencyMs: number) => void;
}

export const CognitivePulse: React.FC<CognitivePulseProps> = ({
  history = [],
  targetLatencyMs = 400,
  currentTheme = 'dark',
  themeMode,
  cohortTheme,
  compact = false,
  onSimulateTrial,
}) => {
  const isLightMode = themeMode === 'light' || currentTheme === 'playful';
  const effectiveCohort: 'kids' | 'seniors' | 'adults' =
    cohortTheme || (currentTheme === 'playful' ? 'kids' : currentTheme === 'highcontrast' ? 'seniors' : 'adults');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [internalTrials, setInternalTrials] = useState<
    { reactionTimeMs: number; isCorrect: boolean; timestamp: number }[]
  >([]);

  // Trigger subtle Framer Motion pulse animation whenever new trial data is recorded
  useEffect(() => {
    if (internalTrials.length > 0) {
      setPulseKey((prev) => prev + 1);
    }
  }, [internalTrials]);

  // Default baseline trials if history is empty or short
  const defaultBaselineTrials = useMemo(
    () => [
      { reactionTimeMs: 420, isCorrect: true, timestamp: Date.now() - 9000 },
      { reactionTimeMs: 385, isCorrect: true, timestamp: Date.now() - 8000 },
      { reactionTimeMs: 395, isCorrect: true, timestamp: Date.now() - 7000 },
      { reactionTimeMs: 440, isCorrect: true, timestamp: Date.now() - 6000 },
      { reactionTimeMs: 360, isCorrect: true, timestamp: Date.now() - 5000 },
      { reactionTimeMs: 375, isCorrect: true, timestamp: Date.now() - 4000 },
      { reactionTimeMs: 410, isCorrect: true, timestamp: Date.now() - 3000 },
      { reactionTimeMs: 390, isCorrect: true, timestamp: Date.now() - 2000 },
      { reactionTimeMs: 370, isCorrect: true, timestamp: Date.now() - 1000 },
      { reactionTimeMs: 365, isCorrect: true, timestamp: Date.now() },
    ],
    []
  );

  // Synchronize with external history or custom events
  useEffect(() => {
    if (history.length > 0) {
      const last10 = history.slice(-10);
      setInternalTrials(last10);
    } else {
      setInternalTrials(defaultBaselineTrials);
    }
  }, [history, defaultBaselineTrials]);

  // Listen for global trial events from backgroundSyncService
  useEffect(() => {
    const handleGlobalTrial = (e: any) => {
      if (e.detail) {
        const item = e.detail;
        setInternalTrials((prev) => {
          const next = [
            ...prev,
            {
              reactionTimeMs: item.latencyMs || 400,
              isCorrect: item.isCorrect ?? true,
              timestamp: item.timestamp || Date.now(),
            },
          ];
          return next.slice(-10);
        });
      }
    };

    window.addEventListener('cogfit_trial_recorded', handleGlobalTrial);
    return () => window.removeEventListener('cogfit_trial_recorded', handleGlobalTrial);
  }, []);

  // Compute stats on the 10 trials
  const trials = internalTrials.length > 0 ? internalTrials.slice(-10) : defaultBaselineTrials;
  const count = trials.length;

  const latencies = trials.map((t) => t.reactionTimeMs);
  const meanLatency = Math.round(latencies.reduce((a, b) => a + b, 0) / count);
  const minLatency = Math.min(...latencies);
  const maxLatency = Math.max(...latencies);

  // Standard deviation (Neural Jitter / IIV)
  const variance =
    latencies.reduce((acc, curr) => acc + Math.pow(curr - meanLatency, 2), 0) / count;
  const standardDeviation = Math.round(Math.sqrt(variance));

  // Coefficient of Variation: (SD / Mean) * 100
  const cvPct = Math.round((standardDeviation / (meanLatency || 1)) * 100);

  // Processing Consistency Score: 0 - 100%
  // Lower CV = higher consistency
  const consistencyScore = Math.max(25, Math.min(99, Math.round(100 - cvPct * 1.5)));

  // Accuracy in current 10-trial window
  const correctCount = trials.filter((t) => t.isCorrect).length;
  const accuracyPct = Math.round((correctCount / count) * 100);

  // Trend (comparing first 5 vs last 5 in window)
  const firstHalf = latencies.slice(0, Math.floor(count / 2));
  const secondHalf = latencies.slice(Math.floor(count / 2));
  const firstAvg = firstHalf.length ? firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length : meanLatency;
  const secondAvg = secondHalf.length ? secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length : meanLatency;
  const latencyDiff = Math.round(secondAvg - firstAvg);

  // Classification
  const consistencyTier = useMemo(() => {
    if (consistencyScore >= 90) {
      return {
        label: 'Ultra-Stable Cadence',
        desc: 'Monolithic neural processing with minimal intra-individual jitter.',
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-500/10 border-emerald-500/30',
        glow: '#10b981',
      };
    } else if (consistencyScore >= 80) {
      return {
        label: 'High Consistency',
        desc: 'Sustained attentional control and consistent prefrontal gating.',
        color: 'text-cyan-400',
        bgColor: 'bg-cyan-500/10 border-cyan-500/30',
        glow: '#06b6d4',
      };
    } else if (consistencyScore >= 68) {
      return {
        label: 'Moderate Fluctuations',
        desc: 'Expected biological reaction variance across stimuli.',
        color: 'text-amber-400',
        bgColor: 'bg-amber-500/10 border-amber-500/30',
        glow: '#f59e0b',
      };
    } else {
      return {
        label: 'Elevated Neural Jitter',
        desc: 'Signs of cognitive interference, momentary lapses, or fatigue.',
        color: 'text-rose-400',
        bgColor: 'bg-rose-500/10 border-rose-500/30',
        glow: '#f43f5e',
      };
    }
  }, [consistencyScore]);

  // Graph SVG Dimensions
  const svgWidth = 420;
  const svgHeight = compact ? 120 : 160;
  const paddingX = 36;
  const paddingTop = 24;
  const paddingBottom = 28;

  const yMin = Math.max(100, Math.min(minLatency - 50, 200));
  const yMax = Math.max(maxLatency + 60, targetLatencyMs + 100, 650);

  const getX = (index: number) => {
    if (count <= 1) return svgWidth / 2;
    return paddingX + (index / (count - 1)) * (svgWidth - paddingX * 2);
  };

  const getY = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    const ratio = (clamped - yMin) / (yMax - yMin);
    // Inverted Y: lower latency is higher on the chart (better)
    return svgHeight - paddingBottom - ratio * (svgHeight - paddingTop - paddingBottom);
  };

  // Generate SVG Path
  const points = trials.map((t, idx) => ({
    x: getX(idx),
    y: getY(t.reactionTimeMs),
    latency: t.reactionTimeMs,
    isCorrect: t.isCorrect,
    index: idx,
  }));

  const pathD = points.reduce((acc, p, idx, arr) => {
    if (idx === 0) return `M ${p.x} ${p.y}`;
    // Smooth Bézier curve interpolation
    const prev = arr[idx - 1];
    const cp1x = prev.x + (p.x - prev.x) * 0.45;
    const cp1y = prev.y;
    const cp2x = prev.x + (p.x - prev.x) * 0.55;
    const cp2y = p.y;
    return `${acc} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p.x} ${p.y}`;
  }, '');

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${svgHeight - paddingBottom} L ${points[0].x} ${svgHeight - paddingBottom} Z`
    : '';

  const targetLineY = getY(targetLatencyMs);

  const handleSimulate = (fast: boolean) => {
    const latency = fast ? Math.floor(280 + Math.random() * 80) : Math.floor(520 + Math.random() * 140);
    const correct = Math.random() > 0.1;

    setInternalTrials((prev) => {
      const next = [
        ...prev,
        {
          reactionTimeMs: latency,
          isCorrect: correct,
          timestamp: Date.now(),
        },
      ];
      return next.slice(-10);
    });

    if (onSimulateTrial) {
      onSimulateTrial(correct, latency);
    }
  };

  const containerBgClass = isLightMode
    ? effectiveCohort === 'kids'
      ? 'bg-white/95 border-amber-200 shadow-xl shadow-amber-100/50 text-slate-800'
      : effectiveCohort === 'seniors'
      ? 'bg-[#FAF7F2] border-2 border-stone-300 shadow-lg text-[#1C1917]'
      : 'bg-white border-slate-200 shadow-md text-slate-900'
    : effectiveCohort === 'kids'
    ? 'bg-[#13203C]/95 border-cyan-800/60 shadow-2xl text-slate-100'
    : effectiveCohort === 'seniors'
    ? 'bg-[#111C33]/95 border-slate-700 shadow-2xl text-slate-100'
    : 'bg-slate-900/90 border-slate-800/80 shadow-2xl backdrop-blur-xl text-slate-100';

  const statCardClass = isLightMode
    ? effectiveCohort === 'kids'
      ? 'bg-amber-50/80 border-amber-200/80 text-slate-800'
      : effectiveCohort === 'seniors'
      ? 'bg-stone-100/90 border-stone-300 text-[#1C1917]'
      : 'bg-slate-50 border-slate-200 text-slate-900'
    : 'bg-slate-950/60 border-slate-800/80 text-slate-100';

  const svgBgClass = isLightMode
    ? effectiveCohort === 'kids'
      ? 'bg-amber-50/40 border-amber-200/80'
      : effectiveCohort === 'seniors'
      ? 'bg-[#F3EFE6] border-stone-300'
      : 'bg-slate-50/80 border-slate-200'
    : 'bg-slate-950/80 border-slate-800/80';

  const gridLineColor = isLightMode ? '#cbd5e1' : '#1e293b';
  const gridTextColor = isLightMode ? '#475569' : '#64748b';

  return (
    <motion.div
      key={pulseKey}
      initial={false}
      animate={{
        scale: [1, 1.012, 1],
        boxShadow: [
          '0 0 0px rgba(6,182,212,0)',
          '0 0 20px rgba(6,182,212,0.25)',
          '0 0 0px rgba(6,182,212,0)',
        ],
      }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`rounded-3xl border transition-all duration-300 relative overflow-hidden ${containerBgClass} ${compact ? 'p-4' : 'p-5 md:p-6'}`}
    >
      {/* Background Subtle Wave Grid Glow */}
      <div className={`absolute -top-24 -right-24 w-64 h-64 ${isLightMode ? 'bg-amber-400/10' : 'bg-cyan-500/10'} rounded-full blur-3xl pointer-events-none`} />
      <div className={`absolute -bottom-24 -left-24 w-64 h-64 ${isLightMode ? 'bg-teal-500/10' : 'bg-blue-600/10'} rounded-full blur-3xl pointer-events-none`} />

      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <motion.div
            animate={{ scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 0.5 }}
            className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20 text-white"
          >
            <Activity className="w-5 h-5 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
            </span>
          </motion.div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base font-bold tracking-tight ${isLightMode ? 'text-slate-900' : 'text-white'} flex items-center gap-1.5`}>
                Cognitive Pulse
                <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${isLightMode ? 'bg-cyan-100 text-cyan-800 border border-cyan-300' : 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'}`}>
                  Last 10 Trials
                </span>
              </h3>
            </div>
            <p className={`text-xs ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
              Real-time reaction velocity & processing cadence consistency
            </p>
          </div>
        </div>

        {/* Action Controls & Info Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInfoModal(!showInfoModal)}
            title="What is Cognitive Pulse consistency?"
            className={`p-1.5 rounded-lg ${isLightMode ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800/80'} transition-colors`}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Explanatory Clinical Note Drawer (collapsible) */}
      <AnimatePresence>
        {showInfoModal && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`mb-4 p-3.5 rounded-2xl text-xs space-y-1.5 relative z-10 ${isLightMode ? 'bg-cyan-50 border border-cyan-200 text-cyan-950' : 'bg-cyan-950/30 border border-cyan-800/40 text-cyan-200/90'}`}
          >
            <div className={`flex items-center gap-1.5 font-bold ${isLightMode ? 'text-cyan-900' : 'text-cyan-300'}`}>
              <Info className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>Neuroscience of Intra-Individual Variability (IIV):</span>
            </div>
            <p className={`leading-relaxed text-[11px] ${isLightMode ? 'text-slate-700' : 'text-slate-300'}`}>
              Reaction time consistency across sequential trials reflects the stability of frontal-striatal
              dopaminergic gating. Lower reaction latency jitter ($±\sigma$) demonstrates a state of optimal flow
              and sustained vigilance, while high variability indicates attention lapses or executive fatigue.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick KPI Stat Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 relative z-10">
        <div className={`p-2.5 rounded-2xl border ${statCardClass}`}>
          <span className={`text-[10px] font-mono ${isLightMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-wider block`}>
            Mean Velocity
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`text-lg font-black font-mono ${isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`}>{meanLatency}</span>
            <span className={`text-[10px] ${isLightMode ? 'text-slate-500' : 'text-slate-400'} font-mono`}>ms</span>
          </div>
          <span className={`text-[9px] ${isLightMode ? 'text-slate-500' : 'text-slate-500'} font-mono`}>
            Range: {minLatency} - {maxLatency}ms
          </span>
        </div>

        <div className={`p-2.5 rounded-2xl border ${statCardClass}`}>
          <span className={`text-[10px] font-mono ${isLightMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-wider block`}>
            Neural Jitter (IIV)
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`text-lg font-black font-mono ${isLightMode ? 'text-purple-700' : 'text-purple-400'}`}>±{standardDeviation}</span>
            <span className={`text-[10px] ${isLightMode ? 'text-slate-500' : 'text-slate-400'} font-mono`}>ms</span>
          </div>
          <span className={`text-[9px] ${isLightMode ? 'text-slate-500' : 'text-slate-500'} font-mono`}>
            CV: {cvPct}% variance
          </span>
        </div>

        <div className={`p-2.5 rounded-2xl border ${statCardClass}`}>
          <span className={`text-[10px] font-mono ${isLightMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-wider block`}>
            Consistency Index
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`text-lg font-black font-mono ${isLightMode ? 'text-emerald-700' : 'text-emerald-400'}`}>{consistencyScore}%</span>
          </div>
          <span className={`text-[9px] ${isLightMode ? 'text-slate-500' : 'text-slate-500'} font-mono`}>
            {accuracyPct}% correct trials
          </span>
        </div>

        <div className={`p-2.5 rounded-2xl border ${statCardClass}`}>
          <span className={`text-[10px] font-mono ${isLightMode ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-wider block`}>
            Pulse Trajectory
          </span>
          <div className="flex items-center gap-1 mt-0.5">
            {latencyDiff < -15 ? (
              <>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-emerald-600 font-mono">Accelerating</span>
              </>
            ) : latencyDiff > 15 ? (
              <>
                <TrendingDown className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold text-amber-600 font-mono">Fatiguing</span>
              </>
            ) : (
              <>
                <Minus className="w-4 h-4 text-cyan-600" />
                <span className="text-xs font-bold text-cyan-600 font-mono">Steady Flow</span>
              </>
            )}
          </div>
          <span className={`text-[9px] ${isLightMode ? 'text-slate-500' : 'text-slate-500'} font-mono`}>
            {Math.abs(latencyDiff)}ms {latencyDiff <= 0 ? 'faster' : 'slower'}
          </span>
        </div>
      </div>

      {/* Main SVG Graph */}
      <div className={`relative rounded-2xl border p-2 overflow-hidden ${svgBgClass}`}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="pulseAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={isLightMode ? 0.25 : 0.35} />
              <stop offset="60%" stopColor="#3b82f6" stopOpacity={isLightMode ? 0.08 : 0.1} />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="pulseLineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal Grid lines */}
          <line
            x1={paddingX}
            y1={getY(300)}
            x2={svgWidth - paddingX}
            y2={getY(300)}
            stroke={gridLineColor}
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <text
            x={paddingX - 6}
            y={getY(300) + 3}
            fill={gridTextColor}
            fontSize="8"
            fontFamily="monospace"
            textAnchor="end"
          >
            300ms
          </text>

          <line
            x1={paddingX}
            y1={getY(500)}
            x2={svgWidth - paddingX}
            y2={getY(500)}
            stroke={gridLineColor}
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <text
            x={paddingX - 6}
            y={getY(500) + 3}
            fill={gridTextColor}
            fontSize="8"
            fontFamily="monospace"
            textAnchor="end"
          >
            500ms
          </text>

          {/* Target Baseline (Executive 400ms Line) */}
          <line
            x1={paddingX}
            y1={targetLineY}
            x2={svgWidth - paddingX}
            y2={targetLineY}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            strokeWidth="1.2"
            opacity="0.85"
          />
          <text
            x={svgWidth - paddingX + 4}
            y={targetLineY + 3}
            fill="#d97706"
            fontSize="8"
            fontFamily="monospace"
            fontWeight="bold"
          >
            Target ({targetLatencyMs}ms)
          </text>

          {/* Area Fill */}
          {areaD && (
            <path d={areaD} fill="url(#pulseAreaGradient)" />
          )}

          {/* Spline Path */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="url(#pulseLineGradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              filter="url(#glow)"
            />
          )}

          {/* Data Points */}
          {points.map((pt, idx) => {
            const isLatest = idx === points.length - 1;
            const isHovered = hoveredIndex === idx;

            // Color selection based on reaction velocity and accuracy
            let nodeColor = '#06b6d4'; // fast default
            if (!pt.isCorrect) {
              nodeColor = '#f43f5e'; // miss
            } else if (pt.latency > 520) {
              nodeColor = '#fb923c'; // slower
            } else if (pt.latency <= 380) {
              nodeColor = '#10b981'; // fast peak
            }

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {/* Ping animation on the latest trial node */}
                {isLatest && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="8"
                    fill="none"
                    stroke={nodeColor}
                    strokeWidth="1.5"
                    className="animate-ping opacity-75"
                  />
                )}

                {/* Node Outer Ring */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : isLatest ? 4.5 : 3.5}
                  fill="#090d16"
                  stroke={nodeColor}
                  strokeWidth={isHovered ? 2.5 : 2}
                  className="transition-all duration-150"
                />

                {/* Node Center Dot */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 2.5 : 1.5}
                  fill={nodeColor}
                />

                {/* Trial Index labels below */}
                <text
                  x={pt.x}
                  y={svgHeight - 10}
                  fill={isLatest ? '#38bdf8' : isHovered ? '#f1f5f9' : '#64748b'}
                  fontSize="8"
                  fontFamily="monospace"
                  textAnchor="middle"
                  fontWeight={isLatest || isHovered ? 'bold' : 'normal'}
                >
                  T{idx + 1}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip when hovering over a trial */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <div
            className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 bg-slate-900 border border-cyan-500/40 px-3 py-2 rounded-xl shadow-2xl backdrop-blur-md text-xs font-mono"
            style={{
              left: `${(points[hoveredIndex].x / svgWidth) * 100}%`,
              top: `${(points[hoveredIndex].y / svgHeight) * 100}%`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-1 font-bold">
              <span className="text-cyan-400">Trial #{hoveredIndex + 1}</span>
              {points[hoveredIndex].isCorrect ? (
                <span className="flex items-center text-emerald-400 text-[10px] gap-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Correct
                </span>
              ) : (
                <span className="flex items-center text-rose-400 text-[10px] gap-0.5">
                  <XCircle className="w-3 h-3" /> Missed
                </span>
              )}
            </div>
            <div className="text-white text-sm font-black">
              {points[hoveredIndex].latency} ms
            </div>
            <div className="text-[10px] text-slate-400">
              {points[hoveredIndex].latency <= meanLatency
                ? `${meanLatency - points[hoveredIndex].latency}ms faster than mean`
                : `${points[hoveredIndex].latency - meanLatency}ms slower than mean`}
            </div>
          </div>
        )}
      </div>

      {/* Consistency Rhythm Status & Interactive Live Stimulator */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 font-bold ${consistencyTier.bgColor} ${consistencyTier.color}`}>
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{consistencyTier.label}</span>
          </div>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            {consistencyTier.desc}
          </span>
        </div>

        {/* Live Simulator Buttons for User Interaction */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <span className="text-[10px] text-slate-500 font-mono mr-1">Simulate Pulse:</span>
          <button
            onClick={() => handleSimulate(true)}
            className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold transition-all flex items-center gap-1 active:scale-95"
            title="Inject simulated rapid trial (280-360ms)"
          >
            <Zap className="w-3 h-3" /> Fast (&lt;360ms)
          </button>
          <button
            onClick={() => handleSimulate(false)}
            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold transition-all flex items-center gap-1 active:scale-95"
            title="Inject simulated delayed trial (520-660ms)"
          >
            <Activity className="w-3 h-3" /> Delay (550ms)
          </button>
        </div>
      </div>
    </motion.div>
  );
};

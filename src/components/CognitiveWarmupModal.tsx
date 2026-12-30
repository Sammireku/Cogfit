import React, { useState, useEffect } from 'react';
import {
  Zap,
  Activity,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  X,
  Dribbble,
  Timer
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface CognitiveWarmupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteWarmup: () => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

interface WarmupNode {
  id: number;
  x: number; // percentage width
  y: number; // percentage height
  size: number; // px size
}

export const CognitiveWarmupModal: React.FC<CognitiveWarmupModalProps> = ({
  isOpen,
  onClose,
  onCompleteWarmup,
  theme = 'neumorphic',
}) => {
  const [stage, setStage] = useState<'intro' | 'active' | 'complete'>('intro');
  const [nodeIndex, setNodeIndex] = useState<number>(0);
  const [currentNode, setCurrentNode] = useState<WarmupNode>({ id: 0, x: 50, y: 50, size: 50 });
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [latencies, setLatencies] = useState<number[]>([]);
  const [misses, setMisses] = useState<number>(0);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(120); // 2-min limit visual indicator
  const [countdownIntervalId, setCountdownIntervalId] = useState<any>(null);

  // Generate a random position Node within limits
  const generateNode = (index: number) => {
    // Avoid extreme edges (stay within 10% to 90%)
    const x = Math.floor(Math.random() * 70) + 15;
    const y = Math.floor(Math.random() * 65) + 15;
    // Speed increases as we go
    const size = Math.max(34, 55 - index * 2);

    setCurrentNode({
      id: Date.now(),
      x,
      y,
      size,
    });
    setStartTime(Date.now());
  };

  const handleStartWarmup = () => {
    triggerHaptic('correct');
    setNodeIndex(0);
    setLatencies([]);
    setMisses(0);
    setCountdownSeconds(120);
    generateNode(0);
    setStage('active');

    // Start 2-min countdown
    const id = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          // Handle timeout gracefully - complete anyway
          setStage('complete');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setCountdownIntervalId(id);
  };

  const handleTapNode = (e: React.MouseEvent) => {
    e.stopPropagation();
    const latency = Math.max(120, Date.now() - startTime);
    triggerHaptic('tap');

    const nextLatencies = [...latencies, latency];
    setLatencies(nextLatencies);

    if (nodeIndex + 1 < 10) {
      setNodeIndex(nodeIndex + 1);
      generateNode(nodeIndex + 1);
    } else {
      // Completed 10 targets successfully
      if (countdownIntervalId) clearInterval(countdownIntervalId);
      triggerHaptic('correct');
      setStage('complete');
    }
  };

  const handleStageMiss = () => {
    if (stage !== 'active') return;
    triggerHaptic('error');
    setMisses((prev) => prev + 1);
  };

  const avgLatency =
    latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (countdownIntervalId) clearInterval(countdownIntervalId);
    };
  }, [countdownIntervalId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg rounded-3xl border p-5 sm:p-6 shadow-2xl relative overflow-hidden transition-all ${
          theme === 'highcontrast'
            ? 'bg-black border-4 border-yellow-400 text-white'
            : theme === 'playful'
            ? 'bg-gradient-to-br from-indigo-50 via-white to-pink-50 border-2 border-indigo-200 text-slate-800'
            : 'bg-slate-900 border-slate-800 text-white'
        }`}
      >
        {/* Glow Element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* INTRO STAGE */}
        {stage === 'intro' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                  <Activity className="w-5 h-5 animate-pulse" />
                </span>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-400 block font-bold">
                    Oculomotor Optokinetic Priming
                  </span>
                  <h3 className="text-lg font-black text-white">2-Minute Cognitive Warmup</h3>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Before jumping into Today's sequential challenges, do this brief <strong>visual-motor tracking task</strong>. 
              This primes your prefrontal neural networks, increases visual saccade response speeds, and boosts Acetylcholine for maximum task precision.
            </p>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-1.5 text-xs text-slate-300">
              <span className="font-bold text-indigo-300 flex items-center gap-1.5 font-mono text-[10px] uppercase">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>How to warm up:</span>
              </span>
              <p>
                A glowing green node will flash at random coordinates. Tap it as fast as possible! Keep tapping the moving nodes to finish.
              </p>
            </div>

            <button
              onClick={handleStartWarmup}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-cyan-600 hover:from-indigo-400 hover:to-cyan-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95"
            >
              <span>Begin Saccadic Warmup</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ACTIVE STAGE */}
        {stage === 'active' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pb-2 border-b border-slate-850">
              <span>Warmup Progress: <strong className="text-indigo-400">{nodeIndex} / 10</strong></span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <Timer className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Timer: {countdownSeconds}s</span>
              </span>
            </div>

            {/* Tracking Stage (Min 300px tap frame) */}
            <div
              onClick={handleStageMiss}
              className="relative w-full h-72 bg-slate-950 rounded-2xl border border-slate-800 cursor-crosshair overflow-hidden shadow-inner flex items-center justify-center"
            >
              {/* Target Node */}
              <button
                key={currentNode.id}
                onClick={handleTapNode}
                style={{
                  left: `${currentNode.x}%`,
                  top: `${currentNode.y}%`,
                  width: `${currentNode.size}px`,
                  height: `${currentNode.size}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute rounded-full bg-gradient-to-r from-emerald-400 to-green-500 hover:from-emerald-300 hover:to-green-400 shadow-[0_0_24px_rgba(16,185,129,0.7)] animate-in zoom-in-75 duration-100 flex items-center justify-center cursor-pointer border-2 border-white select-none active:scale-90"
                aria-label="Tap sensory node"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              </button>

              {/* Grid guide watermark */}
              <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

              <span className="absolute bottom-2 left-2 text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                Optokinetic pursuit grid
              </span>
            </div>

            <p className="text-[10px] font-mono text-slate-400 text-center italic">
              Tap the glowing node instantly. Tap errors: <span className="text-rose-400">{misses}</span>
            </p>
          </div>
        )}

        {/* COMPLETE STAGE */}
        {stage === 'complete' && (
          <div className="space-y-4 text-center">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 inline-block">
              <Award className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">Visual-Motor Pathways Primed! 🧠</h3>
              <p className="text-xs text-slate-300 max-w-sm mx-auto">
                Excellent visual saccades! Your oculomotor reflexes are awake, and task response speed is pre-calibrated.
              </p>
            </div>

            {/* Micro Stats Card */}
            <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto text-left font-mono text-xs pt-1.5">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Response Velocity</span>
                <strong className="text-emerald-400">{avgLatency} ms</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Tracking Precision</span>
                <strong className="text-cyan-400">{Math.max(40, Math.round((10 / (10 + misses)) * 100))}%</strong>
              </div>
            </div>

            <button
              onClick={() => {
                triggerHaptic('correct');
                onCompleteWarmup();
              }}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-900 animate-pulse" />
              <span>Unlock Sequential Tasks</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

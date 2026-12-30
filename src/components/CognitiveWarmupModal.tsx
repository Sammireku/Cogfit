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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1E1B4B]/55 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-[#E8E8F0] bg-white p-5 sm:p-6 shadow-2xl shadow-[#1E1B4B]/20 relative overflow-hidden text-[#1E1B4B]">
        {/* Soft Accent Glow */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-[#635BFF]/10 rounded-full blur-3xl pointer-events-none" />

        {/* INTRO STAGE */}
        {stage === 'intro' && (
          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between border-b border-[#E8E8F0] pb-3.5">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-[#EFEBFF] text-[#635BFF]">
                  <Activity className="w-5 h-5" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#635BFF] block">
                    Visual Focus Priming
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1E1B4B]">2-Minute Cognitive Warmup</h3>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-[#FAF9F5] text-[#5C5B7A] hover:text-[#1E1B4B] hover:bg-[#EFEBFF] transition-colors cursor-pointer"
                aria-label="Close warmup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#5C5B7A] leading-relaxed">
              Before starting today&rsquo;s circuit, complete this quick <strong className="text-[#1E1B4B]">visual-motor tap warmup</strong>.
              It wakes up eye-tracking speed and primes your prefrontal focus pathways.
            </p>

            <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0] space-y-1 text-xs text-[#5C5B7A]">
              <span className="font-extrabold text-[#1E1B4B] flex items-center gap-1.5 text-[11px] uppercase tracking-wide">
                <Zap className="w-3.5 h-3.5 text-[#F97360]" />
                <span>How to warm up</span>
              </span>
              <p>
                Tap each glowing node as quickly as it appears. Finish 10 quick targets to unlock your active stage.
              </p>
            </div>

            <button
              onClick={handleStartWarmup}
              className="w-full py-3 bg-[#635BFF] hover:bg-[#5249F5] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-colors shadow-md shadow-[#635BFF]/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99]"
            >
              <span>Begin Warmup</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ACTIVE STAGE */}
        {stage === 'active' && (
          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between text-xs font-bold text-[#5C5B7A] pb-2.5 border-b border-[#E8E8F0]">
              <span className="tabular-nums">
                Progress: <strong className="text-[#635BFF]">{nodeIndex} / 10</strong>
              </span>
              <span className="flex items-center gap-1.5 text-[#9A3412] bg-[#FFF2F0] px-2.5 py-1 rounded-lg tabular-nums">
                <Timer className="w-3.5 h-3.5 text-[#F97360]" />
                <span>{countdownSeconds}s</span>
              </span>
            </div>

            {/* Tracking Stage */}
            <div
              onClick={handleStageMiss}
              className="relative w-full h-72 bg-[#FAF9F5] rounded-2xl border-2 border-[#E8E8F0] cursor-crosshair overflow-hidden shadow-inner flex items-center justify-center"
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
                className="absolute rounded-full bg-[#10B981] hover:bg-[#059669] shadow-lg shadow-[#10B981]/35 flex items-center justify-center cursor-pointer border-2 border-white select-none active:scale-90 transition-transform"
                aria-label="Tap sensory node"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
              </button>

              {/* Soft Dot Grid */}
              <div className="absolute inset-0 bg-[radial-gradient(#1E1B4B12_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

              <span className="absolute bottom-2.5 left-3 text-[10px] font-bold text-[#7C7B99] uppercase tracking-wider">
                Optokinetic Pursuit Grid
              </span>
            </div>

            <p className="text-[11px] font-semibold text-[#5C5B7A] text-center tabular-nums">
              Tap each node fast · Misses: <span className="text-[#E11D48] font-bold">{misses}</span>
            </p>
          </div>
        )}

        {/* COMPLETE STAGE */}
        {stage === 'complete' && (
          <div className="space-y-4 text-center relative z-10">
            <div className="p-3.5 rounded-2xl bg-[#D1FAE5] text-[#059669] inline-flex">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-[#1E1B4B]">Focus Pathways Primed</h3>
              <p className="text-xs sm:text-sm text-[#5C5B7A] max-w-sm mx-auto">
                Great eye-hand speed. Your attention networks are warmed up and ready for today&rsquo;s stage.
              </p>
            </div>

            {/* Micro Stats Card */}
            <div className="grid grid-cols-2 gap-2.5 max-w-xs mx-auto text-left text-xs pt-1">
              <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0]">
                <span className="text-[10px] font-bold text-[#7C7B99] block uppercase">Response Speed</span>
                <strong className="text-base font-extrabold text-[#059669] tabular-nums">{avgLatency} ms</strong>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F5] border border-[#E8E8F0]">
                <span className="text-[10px] font-bold text-[#7C7B99] block uppercase">Precision</span>
                <strong className="text-base font-extrabold text-[#635BFF] tabular-nums">
                  {Math.max(40, Math.round((10 / (10 + misses)) * 100))}%
                </strong>
              </div>
            </div>

            <button
              onClick={() => {
                triggerHaptic('correct');
                onCompleteWarmup();
              }}
              className="w-full py-3 bg-[#1E1B4B] hover:bg-[#635BFF] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-colors shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#FDE68A]" />
              <span>Start Active Stage</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

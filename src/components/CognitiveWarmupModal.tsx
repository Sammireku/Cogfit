import React, { useState, useEffect } from 'react';
import {
  Zap,
  Activity,
  Award,
  Sparkles,
  ArrowRight,
  Timer
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface CognitiveWarmupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteWarmup: () => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

interface WarmupNode {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const CognitiveWarmupModal: React.FC<CognitiveWarmupModalProps> = ({
  isOpen,
  onClose,
  onCompleteWarmup,
}) => {
  const [stage, setStage] = useState<'intro' | 'active' | 'complete'>('intro');
  const [nodeIndex, setNodeIndex] = useState<number>(0);
  const [currentNode, setCurrentNode] = useState<WarmupNode>({ id: 0, x: 50, y: 50, size: 50 });
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [latencies, setLatencies] = useState<number[]>([]);
  const [misses, setMisses] = useState<number>(0);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(120);
  const [countdownIntervalId, setCountdownIntervalId] = useState<ReturnType<typeof setInterval> | null>(null);

  const clearWarmupTimer = () => {
    if (countdownIntervalId) {
      clearInterval(countdownIntervalId);
      setCountdownIntervalId(null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setStage('intro');
      setNodeIndex(0);
      setLatencies([]);
      setMisses(0);
      setCountdownSeconds(120);
    } else {
      clearWarmupTimer();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (countdownIntervalId) clearInterval(countdownIntervalId);
    };
  }, [countdownIntervalId]);

  const generateNode = (index: number) => {
    const x = Math.floor(Math.random() * 70) + 15;
    const y = Math.floor(Math.random() * 65) + 15;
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
    clearWarmupTimer();
    setNodeIndex(0);
    setLatencies([]);
    setMisses(0);
    setCountdownSeconds(120);
    generateNode(0);
    setStage('active');

    const id = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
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
      clearWarmupTimer();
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

  const handleBack = () => {
    triggerHaptic('tap');
    if (stage === 'active' || stage === 'complete') {
      clearWarmupTimer();
      setStage('intro');
    } else {
      onClose();
    }
  };

  const handleCancel = () => {
    triggerHaptic('tap');
    clearWarmupTimer();
    onClose();
  };

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={handleCancel}
      onBack={handleBack}
      onCancel={handleCancel}
      variant="light"
      maxWidthClass="max-w-lg"
      title="2-Minute Cognitive Warmup"
      subtitle={
        stage === 'intro'
          ? 'Visual Focus Priming'
          : stage === 'active'
          ? `Target ${nodeIndex} / 10`
          : 'Warmup Complete'
      }
      icon={
        <span className="p-2 rounded-xl bg-[#EFEBFF] text-[#635BFF] flex items-center justify-center">
          <Activity className="w-5 h-5" />
        </span>
      }
      footer={
        stage === 'intro' ? (
          <button
            type="button"
            onClick={handleStartWarmup}
            className="w-full py-3 bg-[#635BFF] hover:bg-[#5249F5] text-white font-extrabold text-xs sm:text-sm rounded-xl transition-colors shadow-md shadow-[#635BFF]/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99]"
          >
            <span>Begin Warmup</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : stage === 'complete' ? (
          <button
            type="button"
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
        ) : undefined
      }
    >
      {stage === 'intro' && (
        <div className="space-y-4">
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
        </div>
      )}

      {stage === 'active' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#5C5B7A] pb-2 border-b border-[#E8E8F0]">
            <span className="tabular-nums">
              Progress: <strong className="text-[#635BFF]">{nodeIndex} / 10</strong>
            </span>
            <span className="flex items-center gap-1.5 text-[#9A3412] bg-[#FFF2F0] px-2.5 py-1 rounded-lg tabular-nums">
              <Timer className="w-3.5 h-3.5 text-[#F97360]" />
              <span>{countdownSeconds}s</span>
            </span>
          </div>

          <div
            onClick={handleStageMiss}
            className="relative w-full h-60 sm:h-72 bg-[#FAF9F5] rounded-2xl border-2 border-[#E8E8F0] cursor-crosshair overflow-hidden shadow-inner flex items-center justify-center"
          >
            <button
              type="button"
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

      {stage === 'complete' && (
        <div className="space-y-4 text-center py-2">
          <div className="p-3.5 rounded-2xl bg-[#D1FAE5] text-[#059669] inline-flex">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-[#1E1B4B]">Focus Pathways Primed</h3>
            <p className="text-xs sm:text-sm text-[#5C5B7A] max-w-sm mx-auto">
              Great eye-hand speed. Your attention networks are warmed up and ready for today&rsquo;s stage.
            </p>
          </div>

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
        </div>
      )}
    </ResponsiveModalShell>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import {
  Wind,
  Sparkles,
  Volume2,
  VolumeX,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { binauralAudioEngine } from '../utils/audioEngine';
import { triggerHaptic } from '../utils/haptics';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface FocusResetMeditationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteReset?: () => void;
  currentBPI?: number;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'rest';

const BREATH_CYCLE = [
  { phase: 'inhale' as BreathPhase, duration: 4, instruction: 'Inhale deeply through your nose...', color: '#38bdf8' },
  { phase: 'hold' as BreathPhase, duration: 4, instruction: 'Hold breath gently & steady your focus...', color: '#818cf8' },
  { phase: 'exhale' as BreathPhase, duration: 4, instruction: 'Exhale slowly through relaxed mouth...', color: '#a855f7' },
  { phase: 'rest' as BreathPhase, duration: 4, instruction: 'Rest & observe alpha wave tranquility...', color: '#34d399' },
];

export const FocusResetMeditationModal: React.FC<FocusResetMeditationModalProps> = ({
  isOpen,
  onClose,
  onCompleteReset,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [secondsRemainingInStep, setSecondsRemainingInStep] = useState<number>(4);
  const [cyclesCompleted, setCyclesCompleted] = useState<number>(0);
  const targetCycles = 3;
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(true);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAudioAndTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    try {
      binauralAudioEngine.stop();
    } catch {
      // ignore audio stop errors
    }
  };

  useEffect(() => {
    if (isOpen && isAudioPlaying && !isFinished) {
      try {
        binauralAudioEngine.start('alpha');
      } catch {
        // ignore audio errors
      }
    } else {
      try {
        binauralAudioEngine.stop();
      } catch {
        // ignore audio errors
      }
    }

    return () => {
      try {
        binauralAudioEngine.stop();
      } catch {
        // ignore audio errors
      }
    };
  }, [isOpen, isAudioPlaying, isFinished]);

  useEffect(() => {
    if (!isOpen || isFinished) return;

    timerRef.current = setInterval(() => {
      setSecondsRemainingInStep((prev) => {
        if (prev <= 1) {
          triggerHaptic('tap');
          const nextIdx = (currentStepIdx + 1) % BREATH_CYCLE.length;
          setCurrentStepIdx(nextIdx);

          if (nextIdx === 0) {
            const nextCycleCount = cyclesCompleted + 1;
            setCyclesCompleted(nextCycleCount);

            if (nextCycleCount >= targetCycles) {
              setIsFinished(true);
              triggerHaptic('levelUp');
              confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
              if (onCompleteReset) onCompleteReset();
              return 4;
            }
          }

          return BREATH_CYCLE[nextIdx].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, currentStepIdx, cyclesCompleted, targetCycles, isFinished, onCompleteReset]);

  if (!isOpen) return null;

  const currentPhase = BREATH_CYCLE[currentStepIdx];

  const getOrbScale = () => {
    if (currentPhase.phase === 'inhale') return 'scale-110 sm:scale-125 opacity-90';
    if (currentPhase.phase === 'hold') return 'scale-110 sm:scale-125 opacity-100 animate-pulse';
    if (currentPhase.phase === 'exhale') return 'scale-90 opacity-60';
    return 'scale-100 opacity-75';
  };

  const handleRestart = () => {
    triggerHaptic('tap');
    setCurrentStepIdx(0);
    setSecondsRemainingInStep(4);
    setCyclesCompleted(0);
    setIsFinished(false);
  };

  const handleCloseClean = () => {
    triggerHaptic('tap');
    stopAudioAndTimers();
    onClose();
  };

  const handleBack = () => {
    if (isFinished || cyclesCompleted > 0 || currentStepIdx > 0) {
      handleRestart();
    } else {
      handleCloseClean();
    }
  };

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={handleCloseClean}
      onBack={handleBack}
      onCancel={handleCloseClean}
      variant="dark"
      maxWidthClass="max-w-lg"
      title="Focus Reset Meditation"
      subtitle="Vagus nerve relaxation & 10Hz alpha wave recalibration"
      icon={
        <span className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
          <Wind className="w-5 h-5" />
        </span>
      }
      headerExtra={
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            const nextAudio = !isAudioPlaying;
            setIsAudioPlaying(nextAudio);
            if (nextAudio) {
              binauralAudioEngine.start('alpha');
            } else {
              binauralAudioEngine.stop();
            }
          }}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer transition-all"
          title={isAudioPlaying ? 'Mute Alpha Tone' : 'Play 10Hz Alpha Tone'}
          aria-label={isAudioPlaying ? 'Mute Alpha Tone' : 'Play 10Hz Alpha Tone'}
        >
          {isAudioPlaying ? <Volume2 className="w-4 h-4 text-sky-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
        </button>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Recommended after 15+ rapid trials</span>
          </span>
          <span>10Hz Binaural Hum</span>
        </div>
      }
    >
      {!isFinished ? (
        <div className="space-y-5 text-center py-2">
          <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
            <span>Cycle {cyclesCompleted + 1} of {targetCycles}</span>
            <span className="text-slate-600">·</span>
            <span className="text-sky-400 font-bold uppercase">{currentPhase.phase}</span>
          </div>

          <div className="h-44 sm:h-52 flex items-center justify-center relative">
            <div
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full transition-all duration-1000 flex items-center justify-center shadow-2xl relative ${getOrbScale()}`}
              style={{
                background: `radial-gradient(circle, ${currentPhase.color} 0%, rgba(15, 23, 42, 0.4) 75%)`,
                boxShadow: `0 0 50px ${currentPhase.color}55`,
              }}
            >
              <div className="text-center text-white space-y-0.5">
                <span className="text-3xl font-mono font-black">{secondsRemainingInStep}</span>
                <span className="text-[10px] font-mono uppercase tracking-wider block opacity-80">
                  seconds
                </span>
              </div>
            </div>

            <div
              className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-dashed transition-all duration-700 opacity-40 pointer-events-none"
              style={{ borderColor: currentPhase.color }}
            />
          </div>

          <div className="space-y-1">
            <h4 className="text-sm sm:text-base font-bold text-white tracking-wide">
              {currentPhase.instruction}
            </h4>
            <p className="text-xs text-slate-400">
              Relieve prefrontal cognitive fatigue and re-establish cortical synchrony.
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-4 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h4 className="text-lg font-black text-white">Focus Equilibrium Restored!</h4>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Your prefrontal attention reserves have been replenished. Alpha-wave coherence stimulated.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-center justify-around text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">BPI Recovery Boost</span>
              <span className="text-emerald-400 font-bold text-sm">+15 Focus PTS</span>
            </div>
            <div className="h-6 w-px bg-slate-800" />
            <div>
              <span className="text-slate-500 block text-[10px] uppercase">Neural State</span>
              <span className="text-sky-400 font-bold text-sm">Balanced</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center pt-1">
            <button
              type="button"
              onClick={handleRestart}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Repeat Reset</span>
            </button>

            <button
              type="button"
              onClick={handleCloseClean}
              className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-black rounded-xl transition-all shadow-md cursor-pointer uppercase"
            >
              Resume Training
            </button>
          </div>
        </div>
      )}
    </ResponsiveModalShell>
  );
};

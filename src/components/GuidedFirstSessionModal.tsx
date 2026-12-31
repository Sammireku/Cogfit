import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  Play,
  Clock,
  Swords,
  BatteryCharging
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { getBpiPlainLanguage } from '../utils/bpiPlainLanguage';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface GuidedFirstSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteSession: (baselineBpi: number) => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

interface StroopTrial {
  text: string;
  colorName: string;
  colorHex: string;
  isCongruent: boolean;
}

const STROOP_PALETTE = [
  { name: 'RED', hex: '#ef4444' },
  { name: 'BLUE', hex: '#3b82f6' },
  { name: 'GREEN', hex: '#10b981' },
  { name: 'YELLOW', hex: '#eab308' },
];

export const GuidedFirstSessionModal: React.FC<GuidedFirstSessionModalProps> = ({
  isOpen,
  onClose,
  onCompleteSession,
}) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'game' | 'results' | 'reveal'>('intro');
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [currentStimulus, setCurrentStimulus] = useState<StroopTrial>({
    text: 'BLUE',
    colorName: 'RED',
    colorHex: '#ef4444',
    isCongruent: false,
  });
  const [stimulusStartTime, setStimulusStartTime] = useState<number>(Date.now());
  const [trialResults, setTrialResults] = useState<Array<{ isCorrect: boolean; latencyMs: number }>>([]);

  useEffect(() => {
    if (isOpen) {
      setCurrentStep('intro');
      setTrialIndex(0);
      setTrialResults([]);
    }
  }, [isOpen]);

  const generateTrial = (index: number) => {
    const textItem = STROOP_PALETTE[Math.floor(Math.random() * STROOP_PALETTE.length)];
    const shouldBeCongruent = index % 2 === 0;
    let colorItem = textItem;
    if (!shouldBeCongruent) {
      const remaining = STROOP_PALETTE.filter((p) => p.name !== textItem.name);
      colorItem = remaining[Math.floor(Math.random() * remaining.length)];
    }

    setCurrentStimulus({
      text: textItem.name,
      colorName: colorItem.name,
      colorHex: colorItem.hex,
      isCongruent: textItem.name === colorItem.name,
    });
    setStimulusStartTime(Date.now());
  };

  const handleStartGame = () => {
    triggerHaptic('correct');
    setTrialIndex(0);
    setTrialResults([]);
    generateTrial(0);
    setCurrentStep('game');
  };

  const handleAnswer = (selectedColorName: string) => {
    const latency = Math.max(120, Date.now() - stimulusStartTime);
    const isCorrect = selectedColorName === currentStimulus.colorName;

    triggerHaptic(isCorrect ? 'tap' : 'error');

    const newResults = [...trialResults, { isCorrect, latencyMs: latency }];
    setTrialResults(newResults);

    if (trialIndex + 1 < 5) {
      setTrialIndex(trialIndex + 1);
      generateTrial(trialIndex + 1);
    } else {
      setCurrentStep('results');
    }
  };

  const correctCount = trialResults.filter((r) => r.isCorrect).length;
  const avgLatency =
    trialResults.length > 0
      ? Math.round(trialResults.reduce((acc, r) => acc + r.latencyMs, 0) / trialResults.length)
      : 420;

  const computedBPI = Math.min(
    890,
    Math.max(
      550,
      Math.round(620 + (correctCount / 5) * 80 + Math.max(-50, (500 - avgLatency) * 0.4))
    )
  );

  const plainLanguage = getBpiPlainLanguage(computedBPI, 695, avgLatency);

  const handleBack = () => {
    triggerHaptic('tap');
    if (currentStep === 'reveal') {
      setCurrentStep('results');
    } else if (currentStep === 'results' || currentStep === 'game') {
      setCurrentStep('intro');
    } else {
      onClose();
    }
  };

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={onClose}
      onBack={handleBack}
      onCancel={onClose}
      variant="dark"
      maxWidthClass="max-w-xl"
      title="Welcome to CogFit"
      subtitle="Guided First Session · 60 Seconds"
      icon={
        <span className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
          <Brain className="w-5 h-5" />
        </span>
      }
      footer={
        currentStep === 'intro' ? (
          <button
            type="button"
            onClick={handleStartGame}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start 60s Calibration Game</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : currentStep === 'results' ? (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('correct');
              setCurrentStep('reveal');
            }}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>Explore Unlocked App Features</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : currentStep === 'reveal' ? (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('correct');
              onCompleteSession(computedBPI);
              onClose();
            }}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-cyan-200" />
            <span>Enter CogFit Training Hub</span>
          </button>
        ) : undefined
      }
    >
      {currentStep === 'intro' && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Instead of throwing complex modules at you right away, let&apos;s start with a quick{' '}
            <strong>5-trial calibration challenge</strong> to measure your baseline reaction speed
            and executive focus.
          </p>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
            <span className="text-xs font-mono text-amber-400 font-bold uppercase flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>The Challenge: Stroop Color Clash</span>
            </span>
            <p className="text-xs text-slate-300">
              A word will flash on screen. Tap the button for the <strong>FONT INK COLOR</strong>,
              ignoring what the word actually reads!
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-red-500 font-black font-mono">
                BLUE
              </span>
              <span className="text-slate-400">→ Correct answer is</span>
              <span className="px-2 py-0.5 rounded bg-red-500 text-white font-black font-mono">
                RED
              </span>
            </div>
          </div>
        </div>
      )}

      {currentStep === 'game' && (
        <div className="space-y-5 text-center">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs font-mono text-slate-400">
            <span>Trial {trialIndex + 1} of 5</span>
            <span className="text-cyan-400 font-bold">Target: MATCH INK COLOR</span>
          </div>

          <div className="py-8 sm:py-12 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-center justify-center shadow-inner">
            <span
              className="text-4xl sm:text-5xl font-black tracking-wider animate-in zoom-in-95 duration-150"
              style={{ color: currentStimulus.colorHex }}
            >
              {currentStimulus.text}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {STROOP_PALETTE.map((c) => (
              <button
                type="button"
                key={c.name}
                onClick={() => handleAnswer(c.name)}
                className="py-3.5 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800 text-white font-black text-sm uppercase font-mono tracking-wider transition-all cursor-pointer active:scale-95 hover:border-cyan-400 shadow"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {currentStep === 'results' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <h3 className="text-base sm:text-lg font-black text-white">Calibration Complete</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {correctCount} / 5 Correct
            </span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-xs font-mono uppercase text-slate-400">
                Your Baseline BPI
              </span>
              <span className="text-2xl sm:text-3xl font-black font-mono text-cyan-400">
                {computedBPI} <span className="text-xs text-slate-500 font-normal">/ 1000</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg">{plainLanguage.statusEmoji}</span>
                <span className="text-sm font-bold text-cyan-300">
                  {plainLanguage.oneLiner}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {plainLanguage.context}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase">Reaction Speed</span>
                <strong className="text-white font-bold text-sm">{avgLatency} ms</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block text-[10px] uppercase">Age Average</span>
                <strong className="text-slate-300 font-bold text-sm">695 BPI</strong>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            <strong>What is BPI?</strong> The Brain Performance Index (BPI) is your cognitive
            speedometer from 0 to 1000 tracking response speed and accuracy across roadmap quests.
          </p>
        </div>
      )}

      {currentStep === 'reveal' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              Progressive Ecosystem Unlocked
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white">Your Brain Training Suite Is Ready</h3>
            <p className="text-xs text-slate-300">
              Here is how your daily CogFit routine progresses along your roadmap:
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              {
                icon: BatteryCharging,
                title: '15-Stage Brain Roadmap & Daily Circuit',
                desc: 'Clear stages sequentially from Focus Meadow to Master Mind Summit with balanced daily cognitive budgets.',
                color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
              },
              {
                icon: Brain,
                title: 'Interactive 3D Synaptic Brain',
                desc: 'Tap lobes in the 3D model to inspect regional density, neurotransmitters, and launch unlocked stages.',
                color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
              },
              {
                icon: Clock,
                title: 'Circadian Peak AI & Proactive Alerts',
                desc: 'Predicts your golden focus window and helps pace cognitive energy.',
                color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
              },
              {
                icon: Swords,
                title: 'Library & Household Side Quests',
                desc: 'Browse all cognitive drills by domain or team up in Parent-Child Duo Sync.',
                color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3"
              >
                <span className={`p-2 rounded-lg border shrink-0 ${item.color}`}>
                  <item.icon className="w-4 h-4" />
                </span>
                <div className="space-y-0.5 min-w-0">
                  <h5 className="text-xs font-bold text-white">{item.title}</h5>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ResponsiveModalShell>
  );
};

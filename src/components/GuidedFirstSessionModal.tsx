import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  Timer,
  Award,
  Play,
  Layers,
  Clock,
  Swords,
  ChevronRight,
  BatteryCharging
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { getBpiPlainLanguage } from '../utils/bpiPlainLanguage';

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
  theme = 'neumorphic',
}) => {
  const [currentStep, setCurrentStep] = useState<'intro' | 'game' | 'results' | 'reveal'>('intro');

  // Mini-Game Trial State (5 trials)
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [currentStimulus, setCurrentStimulus] = useState<StroopTrial>({
    text: 'BLUE',
    colorName: 'RED',
    colorHex: '#ef4444',
    isCongruent: false,
  });
  const [stimulusStartTime, setStimulusStartTime] = useState<number>(Date.now());
  const [trialResults, setTrialResults] = useState<Array<{ isCorrect: boolean; latencyMs: number }>>([]);
  const [revealedStepIndex, setRevealedStepIndex] = useState<number>(0);

  // Generate next stimulus
  const generateTrial = (index: number) => {
    const textItem = STROOP_PALETTE[Math.floor(Math.random() * STROOP_PALETTE.length)];
    // Make 2 congruent, 3 incongruent for a balanced test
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
      // Completed 5 trials -> calculate score
      setCurrentStep('results');
    }
  };

  // Compute baseline BPI from the 5 trials
  const correctCount = trialResults.filter((r) => r.isCorrect).length;
  const avgLatency =
    trialResults.length > 0
      ? Math.round(trialResults.reduce((acc, r) => acc + r.latencyMs, 0) / trialResults.length)
      : 420;
  
  // Baseline BPI formula: baseline 680 + accuracy bonus + speed bonus
  const computedBPI = Math.min(
    890,
    Math.max(
      550,
      Math.round(620 + (correctCount / 5) * 80 + Math.max(-50, (500 - avgLatency) * 0.4))
    )
  );

  const plainLanguage = getBpiPlainLanguage(computedBPI, 695, avgLatency);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`w-full max-w-xl rounded-3xl border p-5 sm:p-7 shadow-2xl relative overflow-hidden transition-all ${
          theme === 'highcontrast'
            ? 'bg-black border-4 border-yellow-400 text-white'
            : theme === 'playful'
            ? 'bg-gradient-to-br from-amber-50 via-white to-sky-50 border-2 border-sky-200 text-slate-800'
            : 'bg-slate-900 border-slate-800 text-white'
        }`}
      >
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* STEP 1: WELCOME & MISSION BRIEF */}
        {currentStep === 'intro' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                <Brain className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                  Guided First Session • 60 Seconds
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Welcome to CogFit! 🧠
                </h3>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Instead of throwing 10 complex modules at you right away, let's start with a quick
              <strong> 5-trial calibration challenge</strong> to measure your baseline reaction speed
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
              <div className="flex items-center gap-2 pt-1 text-xs">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-red-500 font-black font-mono">
                  BLUE
                </span>
                <span className="text-slate-400">➔ Correct answer is</span>
                <span className="px-2 py-0.5 rounded bg-red-500 text-white font-black font-mono">
                  RED
                </span>
              </div>
            </div>

            <button
              onClick={handleStartGame}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer transform active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start 60s Calibration Game</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: 5-TRIAL QUICK STROOP GAME */}
        {currentStep === 'game' && (
          <div className="space-y-6 text-center">
            {/* Header / Trial Counter */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs font-mono text-slate-400">
              <span>Trial {trialIndex + 1} of 5</span>
              <span className="text-cyan-400 font-bold">Target: MATCH INK COLOR</span>
            </div>

            {/* Stimulus Word Card */}
            <div className="py-10 sm:py-14 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-center justify-center shadow-inner">
              <span
                className="text-4xl sm:text-5xl font-black tracking-wider animate-in zoom-in-95 duration-150"
                style={{ color: currentStimulus.colorHex }}
              >
                {currentStimulus.text}
              </span>
            </div>

            {/* Color Choice Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              {STROOP_PALETTE.map((c) => (
                <button
                  key={c.name}
                  onClick={() => handleAnswer(c.name)}
                  className="py-3.5 rounded-xl border border-slate-700 bg-slate-850 hover:bg-slate-800 text-white font-black text-sm uppercase font-mono tracking-wider transition-all cursor-pointer transform active:scale-95 hover:border-cyan-400 shadow"
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: SIMPLE PLAIN-LANGUAGE SCORE EXPLANATION */}
        {currentStep === 'results' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-black text-white">Calibration Complete!</h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {correctCount} / 5 Correct
              </span>
            </div>

            {/* Big BPI Card with Plain English Translation */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-mono uppercase text-slate-400">
                  Your Baseline BPI
                </span>
                <span className="text-3xl font-black font-mono text-cyan-400">
                  {computedBPI} <span className="text-xs text-slate-500 font-normal">/ 1000</span>
                </span>
              </div>

              {/* Plain Language Layer */}
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{plainLanguage.statusEmoji}</span>
                  <span className="text-sm font-bold text-cyan-300 font-sans">
                    {plainLanguage.oneLiner}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {plainLanguage.context}
                </p>
              </div>

              {/* Simple Explanation of what BPI is */}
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
              💡 <strong>What is BPI?</strong> The Brain Performance Index (BPI) is your cognitive
              speedometer from 0 to 1000. It tracks how fast and accurately your brain responds across
              daily challenges.
            </p>

            <button
              onClick={() => {
                triggerHaptic('correct');
                setCurrentStep('reveal');
              }}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer transform active:scale-95"
            >
              <span>Explore Unlocked App Features</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 4: PROGRESSIVE REVEAL OF THE APP */}
        {currentStep === 'reveal' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                Progressive Ecosystem Unlocked
              </span>
              <h3 className="text-xl font-black text-white">Your Brain Training Suite Is Ready!</h3>
              <p className="text-xs text-slate-300">
                Here is how your daily CogFit routine fits together:
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  icon: BatteryCharging,
                  title: "Today's Circuit & Cognitive Budget",
                  desc: 'A curated 4-level progression with an 18-minute cognitive budget to prevent mental burnout.',
                  color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
                },
                {
                  icon: Brain,
                  title: 'Interactive 3D Synaptic Brain',
                  desc: 'Tap lobes in the 3D model to inspect regional density, neurotransmitters, and launch targeted games.',
                  color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
                },
                {
                  icon: Clock,
                  title: 'Circadian Peak AI & Proactive Alerts',
                  desc: 'Predicts your golden morning focus window and reminds you when mental fatigue is detected.',
                  color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                },
                {
                  icon: Swords,
                  title: 'Arcade Hub & Household Duels',
                  desc: 'Free-play all 10 modules anytime or challenge family members to beat your single-round high score.',
                  color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
                },
              ].map((item, idx) => (
                <div
                  key={item.title}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3 transition-all"
                >
                  <span className={`p-2 rounded-lg border shrink-0 ${item.color}`}>
                    <item.icon className="w-4 h-4" />
                  </span>
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-bold text-white">{item.title}</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                triggerHaptic('correct');
                onCompleteSession(computedBPI);
                onClose();
              }}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-sm uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-cyan-200 animate-pulse" />
              <span>Enter CogFit Training Hub</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

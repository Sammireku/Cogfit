import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Zap,
  Target,
  Compass,
  Award,
  Layers,
  ChevronRight,
  TrendingUp,
  Clock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { UserProfileAccount } from '../types/multiuser';
import { triggerHaptic } from '../utils/haptics';

export interface OnboardingAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfileAccount;
  onCompleteAssessment: (
    updatedProfile: UserProfileAccount,
    score: number,
    baselineBpi: number
  ) => void;
}

interface MiniTrial {
  domain: string;
  question: string;
  stimulus: string;
  stimulusColor?: string;
  options: string[];
  correctAnswer: string;
  hint: string;
}

const ASSESSMENT_TRIALS: MiniTrial[] = [
  {
    domain: 'Executive Function (EF) • Stroop Inhibition',
    question: 'Identify the INK COLOR of the word (ignore what the text says):',
    stimulus: 'GREEN',
    stimulusColor: '#3b82f6', // blue
    options: ['GREEN', 'BLUE', 'RED', 'YELLOW'],
    correctAnswer: 'BLUE',
    hint: 'Suppress reading the text; name the font color!',
  },
  {
    domain: 'Processing Speed (Gs) • Saccadic Match',
    question: 'Rapid Feature Extraction: Which symbol matches the target shape?',
    stimulus: '⚡ TARGET: ⬡ (HEXAGON)',
    options: ['⬡ Hexagon', '▲ Triangle', '■ Square', '● Circle'],
    correctAnswer: '⬡ Hexagon',
    hint: 'Respond as rapidly as possible to calibrate reaction velocity.',
  },
  {
    domain: 'Working Memory (WMC) • Buffer Span',
    question: 'Working Memory Retention: What was the 2nd digit in this 4-digit sequence?',
    stimulus: '7 — 4 — 9 — 2',
    options: ['7', '4', '9', '2'],
    correctAnswer: '4',
    hint: 'Recall the second element from your working memory buffer.',
  },
  {
    domain: 'Fluid Reasoning (Gf) • Logic Matrix',
    question: 'Deductive Logic: [Circle → Square] as [Small Circle → ?]',
    stimulus: '● → ■  as  ○ → ?',
    options: ['□ Small Square', '■ Large Square', '▲ Triangle', '● Circle'],
    correctAnswer: '□ Small Square',
    hint: 'Apply size and shape relational transformation rules.',
  },
];

export const OnboardingAssessmentModal: React.FC<OnboardingAssessmentModalProps> = ({
  isOpen,
  onClose,
  profile,
  onCompleteAssessment,
}) => {
  const [step, setStep] = useState<'intro' | 'test' | 'results'>('intro');
  const [currentTrialIdx, setCurrentTrialIdx] = useState<number>(0);
  const [trialStartTime, setTrialStartTime] = useState<number>(Date.now());
  const [recordedResults, setRecordedResults] = useState<
    Array<{ isCorrect: boolean; latencyMs: number }>
  >([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('intro');
      setCurrentTrialIdx(0);
      setRecordedResults([]);
      setFeedback(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentTrial = ASSESSMENT_TRIALS[currentTrialIdx];

  const handleStartTrials = () => {
    triggerHaptic('tap');
    setStep('test');
    setCurrentTrialIdx(0);
    setRecordedResults([]);
    setTrialStartTime(Date.now());
  };

  const handleAnswer = (selected: string) => {
    const latency = Date.now() - trialStartTime;
    const isCorrect = selected === currentTrial.correctAnswer;

    if (isCorrect) {
      triggerHaptic('correct');
      setFeedback('correct');
    } else {
      triggerHaptic('tap');
      setFeedback('wrong');
    }

    const newResults = [...recordedResults, { isCorrect, latencyMs: latency }];
    setRecordedResults(newResults);

    setTimeout(() => {
      setFeedback(null);
      if (currentTrialIdx < ASSESSMENT_TRIALS.length - 1) {
        setCurrentTrialIdx((prev) => prev + 1);
        setTrialStartTime(Date.now());
      } else {
        setStep('results');
      }
    }, 450);
  };

  // Compute final IQ and baseline BPI
  const correctCount = recordedResults.filter((r) => r.isCorrect).length;
  const avgLatency =
    recordedResults.length > 0
      ? Math.round(
          recordedResults.reduce((acc, curr) => acc + curr.latencyMs, 0) / recordedResults.length
        )
      : 400;

  // Standardized IQ formula based on accuracy and speed
  const baseIq = 100;
  const accuracyBonus = correctCount * 6; // up to +24
  const speedBonus = Math.max(0, Math.min(12, Math.round((700 - avgLatency) / 25))); // up to +12
  const computedIq = baseIq + accuracyBonus + speedBonus; // e.g. 118 - 132

  // Calibrated Baseline BPI (scale 600 - 1000)
  const computedBpi = Math.min(
    950,
    Math.max(680, Math.round(computedIq * 6.5 + (correctCount >= 3 ? 60 : 0)))
  );

  const primaryFocus =
    correctCount < 4
      ? 'Inhibitory Control & Executive Set-Shifting'
      : 'Working Memory Multi-Item Expansion';

  const handleFinalizeRoadmap = () => {
    triggerHaptic('correct');

    const updatedProfile: UserProfileAccount = {
      ...profile,
      bpi: computedBpi,
      tier: computedBpi >= 850 ? 2 : 1,
      unlockedBadges: [...new Set([...(profile.unlockedBadges || []), 'roadmap-pioneer'])],
      claimedBadgeRewards: [...new Set([...(profile.claimedBadgeRewards || []), 'roadmap-pioneer'])],
      neuroCurrency: (profile.neuroCurrency || 150) + 100,
      iqAssessment: {
        score: computedIq,
        bpi: computedBpi,
        completedAt: Date.now(),
        roadmapPhase: 1,
        primaryFocus,
        strengths: ['Rapid Visual Feature Extraction', 'Pattern Logic Deduction'],
        growthAreas: ['Interference Filtering Under Time Pressure'],
      },
    };

    onCompleteAssessment(updatedProfile, computedIq, computedBpi);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 14 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-7 text-white shadow-2xl relative space-y-5 max-h-[92vh] overflow-y-auto"
      >
        {/* STEP 1: INTRO */}
        {step === 'intro' && (
          <div className="space-y-5 text-center py-2">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center mx-auto text-3xl shadow-xl shadow-cyan-500/25">
              🧠
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-bold tracking-wider">
                Clinical Calibration • Diagnostic Intake
              </span>
              <h2 className="text-2xl font-black text-white">
                Cognitive Assessment & Growth Roadmap
              </h2>
              <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                Welcome, <strong className="text-white">{profile.name}</strong>! We will run 4 quick
                randomized cross-domain cognitive trials to compute your initial Standardized IQ score,
                calibrate your baseline BPI, and generate a customized Brain Development Roadmap.
              </p>
            </div>

            {/* Trial previews */}
            <div className="grid grid-cols-2 gap-2 text-left text-xs font-mono">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-cyan-400 font-bold text-[10px] block">1. Executive Control</span>
                <span className="text-slate-300 text-[11px] block">Stroop Ink Interference</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-amber-400 font-bold text-[10px] block">2. Processing Speed</span>
                <span className="text-slate-300 text-[11px] block">Saccadic Target Match</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-purple-400 font-bold text-[10px] block">3. Working Memory</span>
                <span className="text-slate-300 text-[11px] block">Sequence Span Updating</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-emerald-400 font-bold text-[10px] block">4. Fluid Reasoning</span>
                <span className="text-slate-300 text-[11px] block">Logic Gate Induction</span>
              </div>
            </div>

            <button
              onClick={handleStartTrials}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <span>Begin 4-Trial Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: INTERACTIVE RANDOM TRIAL */}
        {step === 'test' && currentTrial && (
          <div className="space-y-5">
            {/* Header / Progress */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 font-mono text-xs">
              <span className="text-cyan-400 font-bold">
                Trial {currentTrialIdx + 1} of {ASSESSMENT_TRIALS.length}
              </span>
              <span className="text-slate-400 text-[11px] truncate max-w-[200px]">
                {currentTrial.domain}
              </span>
            </div>

            {/* Stimulus Card */}
            <div className="text-center space-y-3">
              <span className="text-xs text-slate-300 block">{currentTrial.question}</span>

              <div className="p-8 sm:p-10 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center min-h-[120px] shadow-inner relative overflow-hidden">
                <span
                  className="text-3xl sm:text-4xl font-black font-mono tracking-wider animate-in zoom-in-95 duration-150"
                  style={{ color: currentTrial.stimulusColor || '#ffffff' }}
                >
                  {currentTrial.stimulus}
                </span>

                {/* Instant visual feedback pulse */}
                {feedback && (
                  <div
                    className={`absolute inset-0 flex items-center justify-center font-black text-lg font-mono ${
                      feedback === 'correct'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {feedback === 'correct' ? '✓ OPTIMAL SYNAPSE' : '✗ DISCREPANCY'}
                  </div>
                )}
              </div>

              <span className="text-[10px] font-mono text-slate-500 block italic">
                💡 {currentTrial.hint}
              </span>
            </div>

            {/* Option Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              {currentTrial.options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  disabled={feedback !== null}
                  className="py-3.5 px-3 rounded-2xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-white font-mono font-bold text-xs uppercase tracking-wider transition-all cursor-pointer transform active:scale-95 hover:border-cyan-400 shadow disabled:opacity-50"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: RESULTS & PERSONALIZED ROADMAP PATH */}
        {step === 'results' && (
          <div className="space-y-5 py-1">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
                <h3 className="text-base font-black text-white">Diagnostic Calibration Complete</h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                {correctCount} / 4 Correct • {avgLatency}ms
              </span>
            </div>

            {/* Key Score Dashboard */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Standardized IQ Index
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono text-cyan-400">{computedIq}</span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    {computedIq >= 125 ? 'Superior' : computedIq >= 115 ? 'High Average' : 'Standard'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Baseline BPI Calibration
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-mono text-amber-400">{computedBpi}</span>
                  <span className="text-[10px] font-mono text-slate-500">/ 1000 pts</span>
                </div>
              </div>
            </div>

            {/* Personalized Brain Development Roadmap & Path */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/70 via-slate-950 to-cyan-950/70 border border-indigo-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Personalized Brain Development Path</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                  Phase 1 Active
                </span>
              </div>

              <div>
                <span className="text-[11px] text-slate-400 block font-mono">Target Growth Lever:</span>
                <h4 className="text-sm font-bold text-emerald-300">{primaryFocus}</h4>
              </div>

              <div className="space-y-1.5 pt-1 text-[11px] font-mono">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Phase 1: Prefrontal Synaptic Priming</span>
                  <span className="text-cyan-400 font-bold">Lvl 1–3 Open</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Phase 2: Distractor Shielding</span>
                  <span className="text-slate-500">Unlocks at 850 BPI</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Phase 3: Dual-Stream Buffer Updating</span>
                  <span className="text-slate-500">Unlocks at 950 BPI</span>
                </div>
              </div>
            </div>

            {/* Badge & Bounty Unlocked */}
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🧭</span>
                <div>
                  <span className="text-white font-bold block">Milestone Badge Unlocked: Cognitive Pioneer</span>
                  <span className="text-emerald-300 text-[10px] font-mono">+100 Synaptic Gems Claimed</span>
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>

            <button
              onClick={handleFinalizeRoadmap}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <span>Initialize My Cognitive Roadmap & Enter Cogfit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

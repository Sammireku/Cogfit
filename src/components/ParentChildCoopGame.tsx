import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Users, Award, Flame, RefreshCw, Heart, CheckCircle2, XCircle, ArrowRight, HelpCircle } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { LevelScoreModal } from './LevelScoreModal';
import confetti from 'canvas-confetti';

interface ParentChildCoopGameProps {
  soundEnabled: boolean;
  onRecordTrial?: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI?: number;
  isPaused?: boolean;
}

interface CoopRoundItem {
  id: number;
  childPrompt: string;
  childOptions: { label: string; isCorrect: boolean; icon: string }[];
  parentPrompt: string;
  parentOptions: { label: string; isCorrect: boolean }[];
  synergyHint: string;
}

export const ParentChildCoopGame: React.FC<ParentChildCoopGameProps> = ({
  soundEnabled,
  onRecordTrial,
  currentBPI = 650,
  isPaused = false,
}) => {
  const [level, setLevel] = useState(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [synergyStreak, setSynergyStreak] = useState(0);
  const [childSelected, setChildSelected] = useState<number | null>(null);
  const [parentSelected, setParentSelected] = useState<number | null>(null);
  const [roundFeedback, setRoundFeedback] = useState<'success' | 'miss' | null>(null);
  const [roundLatencies, setRoundLatencies] = useState<number[]>([]);
  const [correctRounds, setCorrectRounds] = useState(0);
  const [showLevelScore, setShowLevelScore] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Time remaining per question
  const levelTimeLimits = [12, 9, 6];
  const timeLimit = levelTimeLimits[level - 1] || 8;
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const startTimeRef = useRef(performance.now());
  const pausedAtRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const pendingAdvanceRef = useRef<{ lastCorrect: boolean; latency: number } | null>(null);

  // Sound generator
  const playSound = (freq: number, type: OscillatorType = 'sine', duration = 0.15) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  };

  // 15 Collaborative Questions per Level
  const getQuestionsForLevel = (lvl: number): CoopRoundItem[] => {
    const baseItems: CoopRoundItem[] = [
      {
        id: 1,
        childPrompt: 'Find the Warm Sunshine! ☀️',
        childOptions: [
          { label: 'Sun', isCorrect: true, icon: '☀️' },
          { label: 'Cloud', isCorrect: false, icon: '🌧️' },
          { label: 'Snowflake', isCorrect: false, icon: '❄️' },
        ],
        parentPrompt: 'Identify the Daytime Energy Source:',
        parentOptions: [
          { label: 'Solar Fusion', isCorrect: true },
          { label: 'Lunar Gravity', isCorrect: false },
          { label: 'Tectonic Shift', isCorrect: false },
        ],
        synergyHint: 'Both pick the Daytime Sun element together!',
      },
      {
        id: 2,
        childPrompt: 'Catch the Friendly Dolphin! 🐬',
        childOptions: [
          { label: 'Lion', isCorrect: false, icon: '🦁' },
          { label: 'Dolphin', isCorrect: true, icon: '🐬' },
          { label: 'Bear', isCorrect: false, icon: '🐻' },
        ],
        parentPrompt: 'Select Marine Mammal Classification:',
        parentOptions: [
          { label: 'Cetacean (Breath Air)', isCorrect: true },
          { label: 'Crustacean (Exoskeleton)', isCorrect: false },
          { label: 'Pisces (Gills Only)', isCorrect: false },
        ],
        synergyHint: 'Coordinate ocean animal life!',
      },
      {
        id: 3,
        childPrompt: 'Spot the Red Apple! 🍎',
        childOptions: [
          { label: 'Banana', isCorrect: false, icon: '🍌' },
          { label: 'Apple', isCorrect: true, icon: '🍎' },
          { label: 'Broccoli', isCorrect: false, icon: '🥦' },
        ],
        parentPrompt: 'Match Nutritional Group:',
        parentOptions: [
          { label: 'Fructose / Dietary Fiber', isCorrect: true },
          { label: 'Complex Dairy Lipids', isCorrect: false },
          { label: 'Saturated Animal Protein', isCorrect: false },
        ],
        synergyHint: 'Synchronize on the Apple orchard fruit!',
      },
      {
        id: 4,
        childPrompt: 'Find 3 Flying Stars! ⭐⭐⭐',
        childOptions: [
          { label: '2 Stars', isCorrect: false, icon: '⭐⭐' },
          { label: '3 Stars', isCorrect: true, icon: '⭐⭐⭐' },
          { label: '4 Stars', isCorrect: false, icon: '⭐⭐⭐⭐' },
        ],
        parentPrompt: 'Select the Prime Number Divisor:',
        parentOptions: [
          { label: '3 (Odd Prime)', isCorrect: true },
          { label: '4 (Composite)', isCorrect: false },
          { label: '6 (Even Multiple)', isCorrect: false },
        ],
        synergyHint: 'Child counts the count of 3 stars, Parent clicks 3!',
      },
      {
        id: 5,
        childPrompt: 'Find the Fastest Rocket! 🚀',
        childOptions: [
          { label: 'Rocket', isCorrect: true, icon: '🚀' },
          { label: 'Turtle', isCorrect: false, icon: '🐢' },
          { label: 'Bicycle', isCorrect: false, icon: '🚲' },
        ],
        parentPrompt: 'Principle of Rapid Propulsion:',
        parentOptions: [
          { label: 'Newton’s 3rd Law (Action-Reaction)', isCorrect: true },
          { label: 'Bernoulli Friction Dampening', isCorrect: false },
          { label: 'Centripetal Deceleration', isCorrect: false },
        ],
        synergyHint: 'Target: Rocket & Aerospace velocity!',
      },
      {
        id: 6,
        childPrompt: 'Which one blooms in the Garden? 🌸',
        childOptions: [
          { label: 'Flower', isCorrect: true, icon: '🌸' },
          { label: 'Stone', isCorrect: false, icon: '🪨' },
          { label: 'Car', isCorrect: false, icon: '🚗' },
        ],
        parentPrompt: 'Botanical Growth Mechanism:',
        parentOptions: [
          { label: 'Photosynthesis & Pollination', isCorrect: true },
          { label: 'Anaerobic Fermentation', isCorrect: false },
          { label: 'Sedimentary Compression', isCorrect: false },
        ],
        synergyHint: 'Flora & blooming garden life!',
      },
      {
        id: 7,
        childPrompt: 'Count the playful puppies: 🐶🐶',
        childOptions: [
          { label: '1 Puppy', isCorrect: false, icon: '🐶' },
          { label: '2 Puppies', isCorrect: true, icon: '🐶🐶' },
          { label: '5 Puppies', isCorrect: false, icon: '🐶🐶🐶🐶🐶' },
        ],
        parentPrompt: 'Even Smallest Positive Prime:',
        parentOptions: [
          { label: '2', isCorrect: true },
          { label: '1', isCorrect: false },
          { label: '0', isCorrect: false },
        ],
        synergyHint: 'Child sees 2 puppies; Parent picks the number 2!',
      },
      {
        id: 8,
        childPrompt: 'Pick the Happy Rainbow! 🌈',
        childOptions: [
          { label: 'Rainbow', isCorrect: true, icon: '🌈' },
          { label: 'Tornado', isCorrect: false, icon: '🌪️' },
          { label: 'Thunder', isCorrect: false, icon: '⚡' },
        ],
        parentPrompt: 'Optical Phenomenon in Raindrops:',
        parentOptions: [
          { label: 'Light Refraction & Dispersion', isCorrect: true },
          { label: 'Thermal Convection Current', isCorrect: false },
          { label: 'Sonic Shockwave Diffraction', isCorrect: false },
        ],
        synergyHint: 'Rainbow prismatic spectrum match!',
      },
      {
        id: 9,
        childPrompt: 'Spot the Musical Instrument! 🎸',
        childOptions: [
          { label: 'Guitar', isCorrect: true, icon: '🎸' },
          { label: 'Spoon', isCorrect: false, icon: '🥄' },
          { label: 'Shoe', isCorrect: false, icon: '👟' },
        ],
        parentPrompt: 'Sound Synthesis Principle:',
        parentOptions: [
          { label: 'Acoustic String Resonance', isCorrect: true },
          { label: 'Magnetic Flux Induction', isCorrect: false },
          { label: 'Hydraulic Pressure Pulse', isCorrect: false },
        ],
        synergyHint: 'Music and harmonic resonance!',
      },
      {
        id: 10,
        childPrompt: 'Find the Busy Honeybee! 🐝',
        childOptions: [
          { label: 'Bee', isCorrect: true, icon: '🐝' },
          { label: 'Frog', isCorrect: false, icon: '🐸' },
          { label: 'Owl', isCorrect: false, icon: '🦉' },
        ],
        parentPrompt: 'Key Ecological Role in Ecosystem:',
        parentOptions: [
          { label: 'Keystone Cross-Pollinator', isCorrect: true },
          { label: 'Apex Carnivore Predator', isCorrect: false },
          { label: 'Deep Abyssal Scavenger', isCorrect: false },
        ],
        synergyHint: 'Bees & cross-pollination coordination!',
      },
      {
        id: 11,
        childPrompt: 'Count 4 Delicious Cupcakes: 🧁🧁🧁🧁',
        childOptions: [
          { label: '4 Cupcakes', isCorrect: true, icon: '🧁🧁🧁🧁' },
          { label: '2 Cupcakes', isCorrect: false, icon: '🧁🧁' },
          { label: '1 Cupcake', isCorrect: false, icon: '🧁' },
        ],
        parentPrompt: 'Mathematical Squared Value of 2:',
        parentOptions: [
          { label: '2² = 4', isCorrect: true },
          { label: '2³ = 8', isCorrect: false },
          { label: '2 + 1 = 3', isCorrect: false },
        ],
        synergyHint: 'Both match on the number 4!',
      },
      {
        id: 12,
        childPrompt: 'Which animal hops high? 🦘',
        childOptions: [
          { label: 'Kangaroo', isCorrect: true, icon: '🦘' },
          { label: 'Elephant', isCorrect: false, icon: '🐘' },
          { label: 'Hippo', isCorrect: false, icon: '🦛' },
        ],
        parentPrompt: 'Marsupial Native Biome:',
        parentOptions: [
          { label: 'Australian Outback / Savanna', isCorrect: true },
          { label: 'Arctic Tundra Ice Shelf', isCorrect: false },
          { label: 'Amazon River Canopy', isCorrect: false },
        ],
        synergyHint: 'Kangaroo marsupials Down Under!',
      },
      {
        id: 13,
        childPrompt: 'Find the Clean Water Drop! 💧',
        childOptions: [
          { label: 'Water Drop', isCorrect: true, icon: '💧' },
          { label: 'Fire', isCorrect: false, icon: '🔥' },
          { label: 'Smoke', isCorrect: false, icon: '💨' },
        ],
        parentPrompt: 'Chemical Molecular Formula:',
        parentOptions: [
          { label: 'H₂O (Hydrogen-Oxygen)', isCorrect: true },
          { label: 'NaCl (Sodium Chloride)', isCorrect: false },
          { label: 'CO₂ (Carbon Dioxide)', isCorrect: false },
        ],
        synergyHint: 'Pure hydration: Water / H2O!',
      },
      {
        id: 14,
        childPrompt: 'Which fruit grows yellow? 🍌',
        childOptions: [
          { label: 'Banana', isCorrect: true, icon: '🍌' },
          { label: 'Grape', isCorrect: false, icon: '🍇' },
          { label: 'Strawberry', isCorrect: false, icon: '🍓' },
        ],
        parentPrompt: 'Key Micronutrient Found in Bananas:',
        parentOptions: [
          { label: 'Potassium (K+ Electrolyte)', isCorrect: true },
          { label: 'Heavy Iron Ore', isCorrect: false },
          { label: 'Calcium Carbonate Shell', isCorrect: false },
        ],
        synergyHint: 'Bananas and vital potassium!',
      },
      {
        id: 15,
        childPrompt: 'Find the Wise Golden Brain! 🧠',
        childOptions: [
          { label: 'Golden Brain', isCorrect: true, icon: '🧠' },
          { label: 'Shoe', isCorrect: false, icon: '👟' },
          { label: 'Key', isCorrect: false, icon: '🔑' },
        ],
        parentPrompt: 'Ultimate Goal of Co-Op Neuro-Training:',
        parentOptions: [
          { label: 'Synaptic Plasticity & Family Bonding', isCorrect: true },
          { label: 'Passive Screen Consumption', isCorrect: false },
          { label: 'Isolated Memorization', isCorrect: false },
        ],
        synergyHint: 'Final synergy: Synaptic bonding together!',
      },
    ];

    // For levels 2 and 3, randomize question order and slightly shuffle options
    return baseItems.slice(0, 15);
  };

  const questions = getQuestionsForLevel(level);
  const currentQuestion = questions[currentQuestionIndex] || questions[0];

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setSynergyStreak(0);
    setCurrentQuestionIndex(0);
    setChildSelected(null);
    setParentSelected(null);
    setRoundFeedback(null);
    setRoundLatencies([]);
    setCorrectRounds(0);
    setShowLevelScore(false);
    setTimeLeft(timeLimit);
    startTimeRef.current = performance.now();
    triggerHaptic('tap');
  };

  // Adjust reaction clock and pending advance on pause/resume
  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      return;
    }
    if (pausedAtRef.current !== null) {
      startTimeRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
    if (pendingAdvanceRef.current) {
      const { lastCorrect, latency } = pendingAdvanceRef.current;
      pendingAdvanceRef.current = null;
      advanceNextQuestion(lastCorrect, latency);
    }
  }, [isPaused, isPlaying]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  // Timer countdown hook
  useEffect(() => {
    if (!isPlaying || showLevelScore || roundFeedback || isPaused) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentQuestionIndex, showLevelScore, roundFeedback, isPaused]);

  // Timeout handler
  const handleTimeout = () => {
    triggerHaptic('timeout');
    setRoundFeedback('miss');
    playSound(220, 'triangle', 0.3);
    setSynergyStreak(0);
    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    advanceTimeoutRef.current = setTimeout(() => {
      if (isPausedRef.current) {
        pendingAdvanceRef.current = { lastCorrect: false, latency: timeLimit * 1000 };
        return;
      }
      advanceNextQuestion(false, timeLimit * 1000);
    }, 1200);
  };

  // Handle Child tap
  const handleChildSelect = (index: number) => {
    if (!isPlaying || isPausedRef.current || childSelected !== null || roundFeedback) return;
    triggerHaptic('selection');
    setChildSelected(index);
    checkRoundCompletion(index, parentSelected);
  };

  // Handle Parent tap
  const handleParentSelect = (index: number) => {
    if (!isPlaying || isPausedRef.current || parentSelected !== null || roundFeedback) return;
    triggerHaptic('selection');
    setParentSelected(index);
    checkRoundCompletion(childSelected, index);
  };

  // Check if both have answered
  const checkRoundCompletion = (cIdx: number | null, pIdx: number | null) => {
    if (cIdx === null || pIdx === null) return;

    if (timerRef.current) clearInterval(timerRef.current);
    const latency = Math.round(performance.now() - startTimeRef.current);

    const childCorrect = currentQuestion.childOptions[cIdx]?.isCorrect;
    const parentCorrect = currentQuestion.parentOptions[pIdx]?.isCorrect;
    const isBothCorrect = childCorrect && parentCorrect;

    if (isBothCorrect) {
      triggerHaptic('coopSync');
      setRoundFeedback('success');
      const earned = 150 + synergyStreak * 25;
      setScore((prev) => prev + earned);
      setSynergyStreak((prev) => prev + 1);
      setCorrectRounds((prev) => prev + 1);
      playSound(880, 'sine', 0.15);

      if (synergyStreak + 1 >= 3) {
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
      }
    } else {
      triggerHaptic('error');
      setRoundFeedback('miss');
      setSynergyStreak(0);
      playSound(250, 'sawtooth', 0.25);
    }

    setRoundLatencies((prev) => [...prev, latency]);
    if (onRecordTrial) {
      onRecordTrial(isBothCorrect, latency);
    }

    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    advanceTimeoutRef.current = setTimeout(() => {
      if (isPausedRef.current) {
        pendingAdvanceRef.current = { lastCorrect: isBothCorrect, latency };
        return;
      }
      advanceNextQuestion(isBothCorrect, latency);
    }, 1100);
  };

  // Move to next question or complete level
  const advanceNextQuestion = (lastCorrect: boolean, latency: number) => {
    if (currentQuestionIndex + 1 >= 15) {
      // Completed 15 questions level!
      setShowLevelScore(true);
      setIsPlaying(false);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setChildSelected(null);
      setParentSelected(null);
      setRoundFeedback(null);
      setTimeLeft(timeLimit);
      startTimeRef.current = performance.now();
    }
  };

  const avgLatency = roundLatencies.length > 0 
    ? Math.round(roundLatencies.reduce((a, b) => a + b, 0) / roundLatencies.length) 
    : 450;

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-4xl mx-auto p-4 sm:p-6 bg-slate-900/95 border-2 border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(236,72,153,0.06),transparent_100%)] pointer-events-none" />

      {/* Top HUD */}
      <div className="flex items-center justify-between bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Users className="w-4 h-4 text-pink-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Level:</span>
            <span className="font-bold text-white text-sm">{level} of 3</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono border-l border-slate-800 pl-3">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Duo Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border transition-all ${
            synergyStreak >= 2
              ? 'bg-pink-500/15 border-pink-500/50 text-pink-300 font-bold animate-pulse'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            <Flame className="w-3.5 h-3.5 fill-current shrink-0 text-pink-400" />
            <span className="text-[10px] font-mono">Synergy Streak: {synergyStreak}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Timer countdown badge */}
          {isPlaying && (
            <div className={`px-2.5 py-1 rounded-xl font-mono text-xs font-black border transition-all ${
              timeLeft <= 3 
                ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-ping duration-300' 
                : 'bg-slate-900 border-slate-800 text-cyan-400'
            }`}>
              ⏱️ {timeLeft}s
            </div>
          )}

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Co-Op Rules</span>
          </button>
        </div>
      </div>

      {/* Guide Banner */}
      {showHelp && (
        <div className="p-3.5 my-2 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl text-xs text-indigo-200 space-y-1 animate-in fade-in relative z-20">
          <div className="flex items-center justify-between font-bold">
            <span>🤝 How to Play Together:</span>
            <button onClick={() => setShowHelp(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300">
            One screen, two players! <strong>Left Station</strong> is for the Child (visual pattern finding); <strong>Right Station</strong> is for the Parent (logical classification).
            Both players must tap their matching target within the time limit. When both get it right, you build a shared Synergy Streak!
          </p>
        </div>
      )}

      {/* Main Game Stage */}
      {!isPlaying ? (
        <div className="my-auto text-center space-y-5 py-8 relative z-10 max-w-lg mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-pink-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-pink-500/20 animate-bounce">
            <Users className="w-10 h-10" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-2xl font-black text-white">Parent &amp; Child Duo Sync 🤝</h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
              Neuro-developmental co-op challenge! Boost joint attention, intergenerational bonding, and cooperative cognitive flexibility.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 text-[11px] text-slate-400 text-left font-mono space-y-1">
            <div className="flex justify-between text-slate-300 font-bold">
              <span>🎯 Level {level}:</span>
              <span>15 Collaborative Challenges</span>
            </div>
            <div className="text-pink-400">👧 Child Station: Visual icons &amp; counting</div>
            <div className="text-indigo-400">🧑 Parent Station: Logic &amp; scientific matching</div>
          </div>

          <button
            onClick={startGame}
            className="w-full py-4 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-black rounded-2xl transition-all shadow-xl hover:scale-[1.02] text-sm uppercase tracking-wider cursor-pointer"
          >
            Start Co-Op Challenge 🚀
          </button>
        </div>
      ) : (
        <div className="my-auto space-y-4 py-2 relative z-10">
          {/* Progress Indicator */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
            <span>Challenge {currentQuestionIndex + 1} of 15</span>
            <span className="text-pink-400 font-bold">{currentQuestion.synergyHint}</span>
          </div>

          {/* Dual Split Screen Stations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* STATION 1: Child Station */}
            <div className={`p-4 sm:p-5 rounded-3xl border-2 transition-all ${
              roundFeedback === 'success' 
                ? 'bg-pink-950/30 border-pink-500 ring-2 ring-pink-500/30' 
                : 'bg-slate-950/70 border-pink-500/30 shadow-lg shadow-pink-500/5'
            }`}>
              <div className="flex items-center justify-between mb-3 border-b border-pink-500/20 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
                  <span>👧 Child Station</span>
                </span>
                {childSelected !== null && (
                  <span className="text-[10px] font-mono bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded-full font-bold">
                    Answered ✓
                  </span>
                )}
              </div>

              <h4 className="text-sm font-bold text-white mb-3 min-h-[36px] flex items-center">
                {currentQuestion.childPrompt}
              </h4>

              <div className="grid grid-cols-1 gap-2.5">
                {currentQuestion.childOptions.map((opt, idx) => {
                  const isSelected = childSelected === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleChildSelect(idx)}
                      disabled={childSelected !== null}
                      className={`p-3.5 rounded-2xl border text-left font-bold text-xs flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? opt.isCorrect
                            ? 'bg-pink-600 text-white border-pink-400 shadow-md scale-[1.02]'
                            : 'bg-rose-600 text-white border-rose-400'
                          : 'bg-slate-900 hover:bg-slate-850 text-slate-200 border-slate-800 hover:border-pink-500/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{opt.icon}</span>
                        <span>{opt.label}</span>
                      </div>
                      {isSelected && (
                        opt.isCorrect ? <CheckCircle2 className="w-5 h-5 text-white" /> : <XCircle className="w-5 h-5 text-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STATION 2: Parent Station */}
            <div className={`p-4 sm:p-5 rounded-3xl border-2 transition-all ${
              roundFeedback === 'success' 
                ? 'bg-indigo-950/30 border-indigo-500 ring-2 ring-indigo-500/30' 
                : 'bg-slate-950/70 border-indigo-500/30 shadow-lg shadow-indigo-500/5'
            }`}>
              <div className="flex items-center justify-between mb-3 border-b border-indigo-500/20 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <span>🧑 Parent Station</span>
                </span>
                {parentSelected !== null && (
                  <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-bold">
                    Answered ✓
                  </span>
                )}
              </div>

              <h4 className="text-sm font-bold text-white mb-3 min-h-[36px] flex items-center">
                {currentQuestion.parentPrompt}
              </h4>

              <div className="grid grid-cols-1 gap-2.5">
                {currentQuestion.parentOptions.map((opt, idx) => {
                  const isSelected = parentSelected === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleParentSelect(idx)}
                      disabled={parentSelected !== null}
                      className={`p-3.5 rounded-2xl border text-left font-bold text-xs flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? opt.isCorrect
                            ? 'bg-indigo-600 text-white border-indigo-400 shadow-md scale-[1.02]'
                            : 'bg-rose-600 text-white border-rose-400'
                          : 'bg-slate-900 hover:bg-slate-850 text-slate-200 border-slate-800 hover:border-indigo-500/50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isSelected && (
                        opt.isCorrect ? <CheckCircle2 className="w-5 h-5 text-white" /> : <XCircle className="w-5 h-5 text-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Feedback Banner */}
          {roundFeedback && (
            <div className={`p-3 rounded-2xl text-center font-bold text-xs uppercase tracking-wider transition-all animate-in zoom-in-95 ${
              roundFeedback === 'success' 
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300' 
                : 'bg-rose-500/20 border border-rose-500/50 text-rose-300'
            }`}>
              {roundFeedback === 'success' 
                ? '✨ DUO SYNERGY MATCH! Perfect collaboration!' 
                : '⚠️ Sync Miss! Talk through the question and try the next one together!'}
            </div>
          )}
        </div>
      )}

      {/* Post-Level Score Modal */}
      <LevelScoreModal
        isOpen={showLevelScore}
        gameTitle="Parent & Child Duo Sync"
        currentLevel={level}
        maxLevels={3}
        score={score}
        correctAnswers={correctRounds}
        totalQuestions={15}
        averageLatencyMs={avgLatency}
        onRetry={() => {
          startGame();
        }}
        onNextLevel={() => {
          if (level < 3) {
            setLevel((prev) => prev + 1);
            startGame();
          }
        }}
        onClose={() => {
          setShowLevelScore(false);
          setIsPlaying(false);
        }}
      />
    </div>
  );
};

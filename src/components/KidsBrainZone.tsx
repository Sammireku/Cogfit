import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Award,
  ArrowRight,
  Smile,
  Volume2,
  Check,
  ChevronRight,
  Heart,
  Star,
  Play,
  RotateCcw,
  Target,
  Trophy,
  Brain,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';

interface KidsBrainZoneProps {
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  soundEnabled: boolean;
  currentBPI: number;
}

interface KidProfile {
  ageRange: '4-6' | '7-9' | '10-12';
  avatar: string;
  theme: 'space' | 'jungle' | 'candy';
}

const SHADOW_SHAPES = [
  { name: 'Rocket', emoji: '🚀', id: 'rocket' },
  { name: 'Dinosaur', emoji: '🦕', id: 'dino' },
  { name: 'Unicorn', emoji: '🦄', id: 'unicorn' },
  { name: 'Star', emoji: '⭐', id: 'star' },
  { name: 'Dolphin', emoji: '🐬', id: 'dolphin' },
  { name: 'Lion', emoji: '🦁', id: 'lion' },
  { name: 'Alien', emoji: '👽', id: 'alien' },
  { name: 'Ice Cream', emoji: '🍦', id: 'icecream' },
];

const PATTERNS_LIST = [
  { sequence: ['🍎', '🍌', '🍎', '🍌'], answer: '🍎', choices: ['🍎', '🍇', '🍌'] },
  { sequence: ['⭐', '🎈', '⭐', '🎈'], answer: '⭐', choices: ['⭐', '🎁', '🎈'] },
  { sequence: ['🚗', '🚲', '🚗', '🚲'], answer: '🚗', choices: ['🚗', '✈️', '🚲'] },
  { sequence: ['🐶', '🐱', '🐱', '🐶', '🐱'], answer: '🐱', choices: ['🐶', '🐱', '🐭'] },
  { sequence: ['🚀', '🚀', '🛸', '🚀', '🚀'], answer: '🛸', choices: ['🚀', '🛸', '⭐'] },
];

export const KidsBrainZone: React.FC<KidsBrainZoneProps> = ({
  onRecordTrial,
  soundEnabled,
  currentBPI,
}) => {
  const { user, progress } = useAuth();

  // Mode state: 'onboarding' | 'iq_test' | 'iq_result' | 'arena'
  const [kidsMode, setKidsMode] = useState<'onboarding' | 'iq_test' | 'iq_result' | 'arena'>('onboarding');

  // Kid's custom setup profile
  const [profile, setProfile] = useState<KidProfile>({
    ageRange: '7-9',
    avatar: '🐼',
    theme: 'space',
  });

  // IQ Test Step & Answers State
  const [iqStep, setIqStep] = useState(0);
  const [iqAnswers, setIqAnswers] = useState<boolean[]>([]);

  // Infinite Arena Game State
  const [activeGame, setActiveGame] = useState<'shadow' | 'pattern'>('shadow');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  // Active Game Item State (Shadow Match)
  const [currentShadowItem, setCurrentShadowItem] = useState(SHADOW_SHAPES[0]);
  const [shadowChoices, setShadowChoices] = useState<typeof SHADOW_SHAPES>([]);

  // Active Game Item State (Pattern completion)
  const [currentPatternIndex, setCurrentPatternIndex] = useState(0);

  // Time reference for scoring latency
  const gameStartRef = useRef<number>(Date.now());

  // Bubble tap chime audio synthesiser
  const playPopSound = (type: 'success' | 'failure' | 'level') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      if (type === 'success') {
        // High playful bubble pop chime
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'failure') {
        // Soft low bouncy drop slide
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
        osc.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.2); // A3
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else {
        // Playful level up arpeggio
        const notes = [440.00, 554.37, 659.25, 880.00]; // A4, C#5, E5, A5
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + i * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.08);
          osc.stop(ctx.currentTime + i * 0.08 + 0.25);
        });
      }
    } catch (e) {
      console.warn('Kids sound error:', e);
    }
  };

  // Shadow game setup
  const initShadowGame = () => {
    const correct = SHADOW_SHAPES[Math.floor(Math.random() * SHADOW_SHAPES.length)];
    setCurrentShadowItem(correct);

    // Pick 2 random incorrect shapes
    const filtered = SHADOW_SHAPES.filter((s) => s.id !== correct.id);
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const choices = [correct, shuffled[0], shuffled[1]].sort(() => 0.5 - Math.random());

    setShadowChoices(choices);
    setFeedback(null);
    gameStartRef.current = performance.now();
  };

  // Pattern game setup
  const initPatternGame = () => {
    const idx = Math.floor(Math.random() * PATTERNS_LIST.length);
    setCurrentPatternIndex(idx);
    setFeedback(null);
    gameStartRef.current = performance.now();
  };

  // Reset & load active infinite training mode
  useEffect(() => {
    if (kidsMode === 'arena') {
      if (activeGame === 'shadow') {
        initShadowGame();
      } else {
        initPatternGame();
      }
    }
  }, [kidsMode, activeGame]);

  // Handle shadow matching choice
  const handleShadowSelection = (selectedId: string) => {
    const isCorrect = selectedId === currentShadowItem.id;
    const latency = Math.round(performance.now() - gameStartRef.current);

    if (isCorrect) {
      setScore((s) => s + 100);
      setFeedback({ isCorrect: true, text: '🎉 Super Match! You found it!' });
      playPopSound('success');
      confetti({ particleCount: 15, spread: 35, origin: { y: 0.8 } });
    } else {
      setFeedback({ isCorrect: false, text: '🌟 Keep trying! Try another shadow shape!' });
      playPopSound('failure');
    }

    onRecordTrial(isCorrect, latency);

    // Save logs to Firestore in the background
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'shadowmatch',
        isCorrect,
        latency,
        'KIDS',
        progress,
        isCorrect ? 100 : 0
      ).catch((err) => console.error('Error registering kids match:', err));
    }

    setTimeout(() => {
      initShadowGame();
    }, 1800);
  };

  // Handle pattern sequence completion selection
  const handlePatternChoice = (choice: string) => {
    const pattern = PATTERNS_LIST[currentPatternIndex];
    const isCorrect = choice === pattern.answer;
    const latency = Math.round(performance.now() - gameStartRef.current);

    if (isCorrect) {
      setScore((s) => s + 100);
      setFeedback({ isCorrect: true, text: '🐼 Bravo! You completed the pattern sequence!' });
      playPopSound('success');
      confetti({ particleCount: 15, spread: 35, origin: { y: 0.8 } });
    } else {
      setFeedback({ isCorrect: false, text: '🌈 Look closely! Look at the sequence order!' });
      playPopSound('failure');
    }

    onRecordTrial(isCorrect, latency);

    // Save logs to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'patternexplorer',
        isCorrect,
        latency,
        'KIDS',
        progress,
        isCorrect ? 100 : 0
      ).catch((err) => console.error('Error logging kids pattern:', err));
    }

    setTimeout(() => {
      initPatternGame();
    }, 1800);
  };

  // Submit age & launch IQ test assessment
  const startIqTest = () => {
    setIqStep(0);
    setIqAnswers([]);
    setKidsMode('iq_test');
    playPopSound('success');
  };

  // Kids Onboarding IQ Assessment items
  const kidsIqQuestions = [
    {
      title: '🍎 Sequence pattern logic:',
      subtitle: 'What animal comes next in the line?',
      elements: ['🐼', '🦁', '🐼', '🦁', '?'],
      choices: ['🐼', '🦒', '🍒'],
      answer: '🐼',
    },
    {
      title: '🔵 Shape Logic Matrix:',
      subtitle: 'Which cute icon completes the row?',
      elements: ['⭐', '⭐', '🎈', '🎈', '?'],
      choices: ['⭐', '🍕', '🚗'],
      answer: '⭐',
    },
    {
      title: '🍕 Food Matching Fun:',
      subtitle: 'What does a clever panda 🐼 love to eat?',
      elements: ['🐼 ➔ 🎋', '🐶 ➔ 🍖', '🐼 ➔ ?'],
      choices: ['🎋', '🧀', '🚗'],
      answer: '🎋',
    },
  ];

  const handleIqAnswer = (choice: string) => {
    const currentQ = kidsIqQuestions[iqStep];
    const isCorrect = choice === currentQ.answer;
    const nextAnswers = [...iqAnswers, isCorrect];
    setIqAnswers(nextAnswers);

    if (isCorrect) {
      playPopSound('success');
      confetti({ particleCount: 20, spread: 45, origin: { y: 0.75 } });
    } else {
      playPopSound('failure');
    }

    if (iqStep < kidsIqQuestions.length - 1) {
      setIqStep((step) => step + 1);
    } else {
      // Calculate overall Kids IQ estimate & transition
      setKidsMode('iq_result');
      playPopSound('level');
      confetti({ particleCount: 60, spread: 75, origin: { y: 0.6 } });
    }
  };

  const getJuniorIqScore = () => {
    const correctCount = iqAnswers.filter(Boolean).length;
    if (correctCount === 3) return 135;
    if (correctCount === 2) return 118;
    if (correctCount === 1) return 105;
    return 95;
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 sm:p-6 bg-gradient-to-b from-blue-900/60 via-indigo-950/90 to-slate-950 border border-indigo-500/30 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      
      {/* Playful Floating Background Sparkles and Stars */}
      <div className="absolute top-10 left-10 text-yellow-400/20 text-3xl animate-pulse pointer-events-none">⭐</div>
      <div className="absolute top-1/2 right-12 text-pink-400/20 text-4xl animate-bounce pointer-events-none">🦄</div>
      <div className="absolute bottom-16 left-16 text-blue-400/20 text-3xl animate-pulse pointer-events-none">🚀</div>

      {/* STAGE A: ONBOARDING SETUP VIEW */}
      {kidsMode === 'onboarding' && (
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 py-6 z-10 animate-in fade-in duration-300">
          <div className="w-20 h-20 bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 rounded-3xl flex items-center justify-center text-white text-4xl shadow-lg border-2 border-purple-400/40 animate-bounce">
            🐼
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-black text-[10px] tracking-wider uppercase rounded-full shadow-md">
              Kids Brain Gym 🌈
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Junior IQ &amp; Adventure Arena!
            </h1>
            <p className="text-xs text-indigo-200/90 max-w-sm mx-auto leading-relaxed">
              Explore funny logic riddles, visual puzzles, and complete your Junior IQ explorer check! Play with Koko the Panda!
            </p>
          </div>

          {/* Age selection group */}
          <div className="w-full max-w-sm bg-slate-950/80 p-5 rounded-2xl border border-indigo-500/20 space-y-4">
            <div className="space-y-1">
              <span className="block text-[11px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                1. Select Explorer Age Range:
              </span>
              <div className="grid grid-cols-3 gap-2 pt-1.5">
                {(['4-6', '7-9', '10-12'] as const).map((r) => {
                  const isActive = profile.ageRange === r;
                  return (
                    <button
                      key={r}
                      onClick={() => {
                        setProfile((p) => ({ ...p, ageRange: r }));
                        playPopSound('success');
                      }}
                      className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-pink-500 to-indigo-500 text-white shadow-md shadow-pink-500/20 border-2 border-pink-400'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {r} Yrs
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Avatar Select Group */}
            <div className="space-y-1 pt-1">
              <span className="block text-[11px] font-mono text-indigo-400 font-bold uppercase tracking-wider">
                2. Select Your Buddy Avatar:
              </span>
              <div className="grid grid-cols-4 gap-2 pt-1.5">
                {['🐼', '🦁', '🦄', '🚀'].map((avatar) => {
                  const isActive = profile.avatar === avatar;
                  return (
                    <button
                      key={avatar}
                      onClick={() => {
                        setProfile((p) => ({ ...p, avatar }));
                        playPopSound('success');
                      }}
                      className={`text-2xl p-2 rounded-xl transition-all hover:scale-110 cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-indigo-300 shadow-md'
                          : 'bg-slate-900 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {avatar}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 w-full max-w-xs pt-2">
            <button
              onClick={startIqTest}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:from-pink-400 hover:to-indigo-400 text-white font-black rounded-2xl transition-all shadow-xl hover:scale-105 cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <span>Launch Junior IQ Check!</span>
              <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
            </button>

            <button
              onClick={() => setKidsMode('arena')}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-indigo-300 hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-800/80 cursor-pointer"
            >
              Skip Directly to Adventure Games 🚀
            </button>
          </div>
        </div>
      )}

      {/* STAGE B: KIDS INTERACTIVE ASSESSMENT QUIZ */}
      {kidsMode === 'iq_test' && (
        <div className="flex-1 flex flex-col justify-between space-y-6 z-10 animate-in fade-in duration-300">
          
          {/* Progress bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono font-bold text-indigo-300">
              <span>EXPLORER PROGRESS</span>
              <span>QUEST {iqStep + 1} / 3</span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 transition-all duration-300"
                style={{ width: `${((iqStep + 1) / 3) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Box */}
          <div className="bg-slate-950/80 p-6 rounded-3xl border border-indigo-500/20 text-center space-y-6 max-w-md mx-auto w-full my-auto shadow-inner">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-yellow-400 uppercase tracking-wider block">
                {kidsIqQuestions[iqStep].title}
              </span>
              <h3 className="text-lg font-black text-white leading-tight">
                {kidsIqQuestions[iqStep].subtitle}
              </h3>
            </div>

            {/* Display Question Elements */}
            <div className="flex items-center justify-center gap-2 py-4 bg-indigo-950/30 rounded-2xl border border-indigo-500/10">
              {kidsIqQuestions[iqStep].elements.map((el, i) => (
                <div
                  key={i}
                  className={`text-3xl sm:text-4xl p-2 rounded-xl flex items-center justify-center ${
                    el === '?' ? 'bg-indigo-500/20 text-indigo-400 font-black border-2 border-dashed border-indigo-400 animate-pulse' : ''
                  }`}
                >
                  {el}
                </div>
              ))}
            </div>

            {/* Answer Options Buttons */}
            <div className="grid grid-cols-3 gap-3">
              {kidsIqQuestions[iqStep].choices.map((choice) => (
                <button
                  key={choice}
                  onClick={() => handleIqAnswer(choice)}
                  className="py-4 px-2 bg-slate-900 hover:bg-indigo-900 border border-slate-800 hover:border-indigo-400/40 rounded-2xl text-2xl font-bold transition-all shadow-md hover:scale-105 active:scale-95 cursor-pointer flex flex-col items-center justify-center space-y-1"
                >
                  <span>{choice}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-[10px] text-slate-500 text-center font-mono italic">
            Tip: There is no time limit! Think carefully and choose the shape that fits the logic sequence!
          </p>
        </div>
      )}

      {/* STAGE C: ESTIMATED IQ RESULT & CERTIFICATE DISPLAY */}
      {kidsMode === 'iq_result' && (
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 py-4 z-10 animate-in zoom-in duration-300">
          
          {/* Certificate Badge Card Container */}
          <div className="bg-slate-950 border-2 border-yellow-500/40 rounded-3xl p-6 sm:p-8 max-w-sm w-full space-y-4 shadow-[0_0_35px_rgba(234,179,8,0.15)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-12 h-12 bg-yellow-500/10 rounded-br-3xl flex items-center justify-center font-black text-yellow-400">★</div>
            <div className="absolute top-0 right-0 w-12 h-12 bg-yellow-500/10 rounded-bl-3xl flex items-center justify-center font-black text-yellow-400">★</div>

            {/* Award Medallion */}
            <div className="mx-auto w-16 h-16 bg-yellow-500/10 rounded-full border border-yellow-500/30 flex items-center justify-center shadow-lg animate-bounce">
              <Trophy className="w-8 h-8 text-yellow-400" />
            </div>

            <div className="space-y-1">
              <span className="block text-[9px] font-mono text-yellow-500 font-bold uppercase tracking-wider">
                Junior Cognitive Certification
              </span>
              <h2 className="text-xl font-black text-white">
                Explorer Certificate
              </h2>
              <div className="h-px bg-slate-800 w-24 mx-auto my-2" />
              <p className="text-xs text-slate-300">
                Congratulations to our clever explorer buddy <strong className="text-white text-sm">{profile.avatar} Panda</strong>!
              </p>
            </div>

            {/* Calculated Estimate Junior IQ Box */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl">
              <span className="block text-[9px] text-slate-500 font-mono uppercase font-semibold">
                Estimated Junior IQ Quotient
              </span>
              <span className="text-3xl font-black text-yellow-400 font-mono">
                {getJuniorIqScore()}
              </span>
              <span className="block text-[10px] text-emerald-400 font-mono font-bold mt-1">
                ✓ Above average logic patterns!
              </span>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal italic">
              "Outstanding patterns recognition, shape rotation metrics, and deductive operations! Perfect score potential!"
            </p>
          </div>

          <button
            onClick={() => setKidsMode('arena')}
            className="px-8 py-3.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all text-sm cursor-pointer flex items-center gap-2"
          >
            <span>Enter the Adventure Arena Games!</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
        </div>
      )}

      {/* STAGE D: INFINITE CHILDREN COGNITIVE ARENA PLAY AREA */}
      {kidsMode === 'arena' && (
        <div className="flex-1 flex flex-col justify-between space-y-4 z-10 animate-in fade-in duration-200">
          
          {/* Top HUD stats */}
          <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-2xl border border-slate-800 text-xs shadow-inner">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="text-lg">{profile.avatar}</span>
                <span className="text-[10px] text-indigo-300 font-black">Explorer score:</span>
                <span className="text-xs font-mono font-black text-white">{score} pts</span>
              </div>
            </div>

            {/* Selector between Game 1 and Game 2 */}
            <div className="flex bg-slate-900 p-0.5 rounded-xl border border-slate-800 text-[10px] font-bold">
              <button
                onClick={() => {
                  setActiveGame('shadow');
                  playPopSound('success');
                }}
                className={`py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                  activeGame === 'shadow'
                    ? 'bg-pink-500 text-white font-black shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Silhouettes 🚀
              </button>
              <button
                onClick={() => {
                  setActiveGame('pattern');
                  playPopSound('success');
                }}
                className={`py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                  activeGame === 'pattern'
                    ? 'bg-pink-500 text-white font-black shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sequences 🍎
              </button>
            </div>
          </div>

          {/* GAME 1: SHADOW MATCH QUEST */}
          {activeGame === 'shadow' && (
            <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 my-auto">
              <div className="space-y-1">
                <span className="text-xs text-pink-400 font-black uppercase tracking-wider block">
                  🕵️ Shadow Silhouette Quest
                </span>
                <h3 className="text-sm font-bold text-slate-300">
                  Tap the shadow silhouette outline that matches Koko’s item!
                </h3>
              </div>

              {/* Main item presentation */}
              <div className="flex items-center justify-center gap-8 py-4 w-full">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-3xl flex items-center justify-center text-5xl shadow-xl border-2 border-indigo-400 animate-pulse relative">
                  <span>{currentShadowItem.emoji}</span>
                  <div className="absolute -top-2 -right-2 bg-yellow-400 text-[10px] px-1.5 py-0.5 rounded-full font-black text-slate-950">
                    Find Me!
                  </div>
                </div>

                <div className="text-2xl text-slate-500 animate-pulse">➔</div>

                <div className="w-24 h-24 bg-slate-950 rounded-3xl flex items-center justify-center border-2 border-dashed border-slate-800 relative">
                  <span className="text-5xl opacity-20 filter brightness-0">
                    {currentShadowItem.emoji}
                  </span>
                  <HelpCircle className="w-6 h-6 text-indigo-400/50 absolute" />
                </div>
              </div>

              {/* Match choice buttons */}
              <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
                {shadowChoices.map((choice) => (
                  <button
                    key={choice.id}
                    onClick={() => handleShadowSelection(choice.id)}
                    className="py-4 px-2 bg-slate-900 hover:bg-slate-800 border-2 border-slate-800 hover:border-pink-500/50 rounded-2xl flex flex-col items-center justify-center space-y-1 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md"
                  >
                    <span className="text-4xl filter brightness-0 select-none pointer-events-none opacity-80 hover:opacity-100">
                      {choice.emoji}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 font-bold uppercase block tracking-tighter">
                      Silhouette
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* GAME 2: PATTERN SEQUENCER */}
          {activeGame === 'pattern' && (
            <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 my-auto">
              <div className="space-y-1">
                <span className="text-xs text-pink-400 font-black uppercase tracking-wider block">
                  🍎 Kids Pattern Explorer
                </span>
                <h3 className="text-sm font-bold text-slate-300">
                  Which funny icon completes the sequence logic?
                </h3>
              </div>

              {/* Repeating Pattern View */}
              <div className="flex items-center justify-center gap-2.5 py-5 px-6 bg-slate-950 rounded-3xl border border-indigo-500/20 max-w-sm w-full mx-auto">
                {PATTERNS_LIST[currentPatternIndex].sequence.map((el, i) => (
                  <div
                    key={i}
                    className="text-3xl p-1.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center"
                  >
                    {el}
                  </div>
                ))}
                <div className="text-3xl p-1.5 bg-pink-500/20 text-pink-400 font-black rounded-xl border-2 border-dashed border-pink-400 animate-bounce flex items-center justify-center">
                  ?
                </div>
              </div>

              {/* Complete choice selection bubbles */}
              <div className="flex items-center justify-center gap-4 w-full pt-2">
                {PATTERNS_LIST[currentPatternIndex].choices.map((choice) => (
                  <button
                    key={choice}
                    onClick={() => handlePatternChoice(choice)}
                    className="w-16 h-16 bg-slate-900 hover:bg-slate-800 border-2 border-slate-800 hover:border-pink-500/50 rounded-2xl text-3xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-lg"
                  >
                    {choice}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic pop-up feedback display */}
          <div className="h-14 flex items-center justify-center max-w-sm mx-auto">
            {feedback ? (
              <div
                className={`w-full p-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 animate-bounce ${
                  feedback.isCorrect
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 animate-pulse'
                    : 'bg-indigo-500/15 border-indigo-500 text-indigo-300'
                }`}
              >
                <span>{feedback.text}</span>
              </div>
            ) : (
              <span className="text-[10px] text-slate-500 font-mono italic animate-pulse">
                Keep going! Tap your answer below Koko the buddy!
              </span>
            )}
          </div>

          <div className="pt-2 border-t border-slate-900 text-center">
            <button
              onClick={() => {
                setKidsMode('onboarding');
                playPopSound('success');
              }}
              className="text-[10px] text-slate-500 hover:text-slate-300 underline underline-offset-2 transition-colors font-mono uppercase font-bold"
            >
              ⚙️ Reset Buddy Setup &amp; IQ Test
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

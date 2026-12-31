import React, { useState, useEffect, useRef } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import confetti from 'canvas-confetti';
import { Layers, Flame, Award, HelpCircle, CheckCircle, XCircle } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { LevelScoreModal } from './LevelScoreModal';

interface TaskSwitcherProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

export const TaskSwitcherSimulator: React.FC<TaskSwitcherProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
  isPaused = false,
}) => {
  const { user, progress } = useAuth();
  const profile = AGE_BRACKETS[activeAgeBracket];
  const isKids = profile.id === 'KIDS';
  const isSeniors = profile.id === 'SENIORS';

  // Game configuration & status
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(0); // 0 to 14 (15 questions per level)
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [latencies, setLatencies] = useState<number[]>([]);
  const [showLevelScoreModal, setShowLevelScoreModal] = useState(false);

  // Switcher Active States
  const [activeRule, setActiveRule] = useState<'PARITY' | 'MAGNITUDE' | 'ANIMAL' | 'SOUND' | 'SHAPE' | 'COLOR'>('PARITY');
  const [stimulus, setStimulus] = useState<any>(null);
  const startTimeRef = useRef(performance.now());
  const pausedAtRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const advanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const pendingAdvanceRef = useRef<boolean | null>(null);

  // Dynamic Time Limit per Level: increases difficulty on next level!
  const getLevelTimeLimit = (lvl: number) => {
    const base = difficultyLevel === 'easy' ? 4.2 : difficultyLevel === 'intermediate' ? 3.0 : 2.0;
    // Each level reduces time limit by 0.3s
    return Math.max(1.1, base - (lvl - 1) * 0.35);
  };

  const timeLimitSeconds = getLevelTimeLimit(currentLevel);
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);

  // Synth Beep Generator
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

  // Generate appropriate stimulus based on age bracket
  const generateStimulus = () => {
    if (isKids) {
      const animals = [
        { name: 'Lion 🦁', sound: 'Roar 🔊', isLion: true, isRoar: true },
        { name: 'Monkey 🐵', sound: 'Chatter 🔊', isLion: false, isRoar: false },
        { name: 'Lion Cub 🦁', sound: 'Chatter 🔊', isLion: true, isRoar: false },
        { name: 'Chimp 🐵', sound: 'Roar 🔊', isLion: false, isRoar: true },
      ];
      const selected = animals[Math.floor(Math.random() * animals.length)];
      setStimulus(selected);
      setActiveRule(Math.random() < 0.5 ? 'ANIMAL' : 'SOUND');
    } else if (isSeniors) {
      const items = [
        { shape: 'Triangle ▲', color: 'Red 🔴', isTriangle: true, isRed: true },
        { shape: 'Square ■', color: 'Blue 🔵', isTriangle: false, isRed: false },
        { shape: 'Triangle ▲', color: 'Blue 🔵', isTriangle: true, isRed: false },
        { shape: 'Square ■', color: 'Red 🔴', isTriangle: false, isRed: true },
      ];
      setStimulus(items[Math.floor(Math.random() * items.length)]);
      setActiveRule(Math.random() < 0.5 ? 'SHAPE' : 'COLOR');
    } else {
      const num = Math.floor(Math.random() * 9) + 1; // 1 to 9
      const evenOdd = num % 2 === 0;
      const magnitude = num > 5;
      setStimulus({ number: num, isEven: evenOdd, isGreater: magnitude });
      setActiveRule(Math.random() < 0.5 ? 'PARITY' : 'MAGNITUDE');
    }
  };

  const startNewGame = (resetLevel = true) => {
    if (resetLevel) {
      setCurrentLevel(1);
    }
    setIsPlaying(true);
    setScore(0);
    setStreak(0);
    setCurrentQuestion(0);
    setCorrectAnswersCount(0);
    setLatencies([]);
    setFeedback(null);
    setIsCorrectFeedback(null);
    setShowLevelScoreModal(false);
    generateStimulus();
    const limit = getLevelTimeLimit(resetLevel ? 1 : currentLevel);
    setTimeLeft(limit);
    startTimeRef.current = performance.now();
    triggerHaptic('tap');
  };

  // Adjust latency clock and pending advance on pause/resume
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
    if (pendingAdvanceRef.current !== null) {
      const lastOk = pendingAdvanceRef.current;
      pendingAdvanceRef.current = null;
      advanceQuestion(lastOk);
    }
  }, [isPaused, isPlaying]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  // Live Timer Countdown Hook
  useEffect(() => {
    if (!isPlaying || showLevelScoreModal || isPaused) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timerRef.current!);
          handleTimeout();
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentQuestion, showLevelScoreModal, isPaused]);

  // Handle Timeout when user doesn't respond in time
  const handleTimeout = () => {
    triggerHaptic('timeout');
    setStreak(0);
    setFeedback('TIME’S UP! Focus on fast set-shifting.');
    setIsCorrectFeedback(false);
    playSound(200, 'triangle', 0.25);

    const latencyMs = Math.round(timeLimitSeconds * 1000);
    onRecordTrial(false, latencyMs);
    setLatencies((prev) => [...prev, latencyMs]);

    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    advanceTimeoutRef.current = setTimeout(() => {
      if (isPausedRef.current) {
        pendingAdvanceRef.current = false;
        return;
      }
      advanceQuestion(false);
    }, 800);
  };

  const handleResponse = (userOption: boolean) => {
    if (!isPlaying || isPausedRef.current || !stimulus || showLevelScoreModal) return;

    if (timerRef.current) clearInterval(timerRef.current);
    const latencyMs = Math.round(performance.now() - startTimeRef.current);
    let correct = false;

    // Check correctness against the active rule
    if (isKids) {
      if (activeRule === 'ANIMAL') {
        correct = userOption === stimulus.isLion;
      } else {
        correct = userOption === stimulus.isRoar;
      }
    } else if (isSeniors) {
      if (activeRule === 'SHAPE') {
        correct = userOption === stimulus.isTriangle;
      } else {
        correct = userOption === stimulus.isRed;
      }
    } else {
      if (activeRule === 'PARITY') {
        correct = userOption === stimulus.isEven;
      } else {
        correct = userOption === stimulus.isGreater;
      }
    }

    if (correct) {
      triggerHaptic('correct');
      const points = 100 + streak * 10;
      setScore((prev) => prev + points);
      setStreak((prev) => prev + 1);
      setCorrectAnswersCount((prev) => prev + 1);
      setFeedback(`FLEXIBLE SUCCESS! +${points} PTS`);
      setIsCorrectFeedback(true);
      playSound(880, 'sine', 0.1);

      if (streak + 1 >= 5) {
        confetti({ particleCount: 20, spread: 45, origin: { y: 0.8 } });
      }
    } else {
      triggerHaptic('error');
      setStreak(0);
      setFeedback('PERSEVERATION ERROR! Rule flipped.');
      setIsCorrectFeedback(false);
      playSound(200, 'triangle', 0.25);
    }

    setLatencies((prev) => [...prev, latencyMs]);
    onRecordTrial(correct, latencyMs);

    // Sync telemetries to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'patternexplorer',
        correct,
        latencyMs,
        profile.id,
        progress,
        correct ? 100 + streak * 10 : 0
      ).catch(() => {});
    }

    if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current);
    advanceTimeoutRef.current = setTimeout(() => {
      if (isPausedRef.current) {
        pendingAdvanceRef.current = correct;
        return;
      }
      advanceQuestion(correct);
    }, 400);
  };

  // Advance question or trigger level score summary
  const advanceQuestion = (lastCorrect: boolean) => {
    if (currentQuestion + 1 >= 15) {
      // Finished 15 questions for this level!
      if (timerRef.current) clearInterval(timerRef.current);
      setShowLevelScoreModal(true);
      setIsPlaying(false);
    } else {
      setCurrentQuestion((prev) => prev + 1);
      setFeedback(null);
      setIsCorrectFeedback(null);
      generateStimulus();
      setTimeLeft(getLevelTimeLimit(currentLevel));
      startTimeRef.current = performance.now();
    }
  };

  const avgLatency = latencies.length > 0 
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) 
    : 450;

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(59,130,246,0.08),transparent_100%)] pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Layers className="w-4 h-4 text-blue-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Level:</span>
            <span className="font-bold text-white text-sm">{currentLevel} of 4</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono border-l border-slate-800 pl-3">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${
              streak >= 3
                ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 font-bold animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="text-[10px] font-mono">Streak: {streak}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTutorialOpen(!isTutorialOpen)}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rules</span>
          </button>

          <div className="bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800 text-right font-mono">
            <span className="text-[10px] text-slate-400 block">BPI</span>
            <span className="text-xs font-bold text-indigo-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Rules Explainer */}
      {isTutorialOpen && (
        <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-xs text-blue-200 animate-in fade-in my-2">
          <strong>Task Switcher Rules:</strong> Watch the active rule above the stimulus! When the rule changes between properties, flexibly adapt your response. 15 questions per level!
        </div>
      )}

      {/* Main Sandbox Stage */}
      <div className="my-auto text-center space-y-4 py-4 relative z-10">
        {!isPlaying ? (
          <div className="space-y-4 py-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30">
              <Layers className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Task Switcher (Level {currentLevel})</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                15 fast set-shifting questions. Timer counts down! Score at least 50% to unlock the next level.
              </p>
            </div>
            <button
              onClick={() => startNewGame(true)}
              className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Start Level {currentLevel} ➔
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Visual Progress & Countdown Bar */}
            <div className="space-y-1.5 max-w-sm mx-auto">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Question {currentQuestion + 1} of 15</span>
                <span className={`font-black ${timeLeft <= 1.0 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`}>
                  ⏱️ {timeLeft.toFixed(1)}s
                </span>
              </div>
              
              {/* Animated Progress Bar */}
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-100 ${
                    timeLeft <= 1.0 ? 'bg-rose-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, (timeLeft / timeLimitSeconds) * 100))}%` }}
                />
              </div>
            </div>

            {/* Glowing Rule Indicator Card */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/40 max-w-sm mx-auto space-y-1 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
              <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-widest block">Active Rule</span>
              <h4 className="text-base sm:text-lg font-black text-white uppercase tracking-tight">
                {activeRule === 'PARITY' && 'Is it Even or Odd?'}
                {activeRule === 'MAGNITUDE' && 'Is it Greater than 5?'}
                {activeRule === 'ANIMAL' && 'Is it a Lion 🦁?'}
                {activeRule === 'SOUND' && 'Is it a Roar 🔊?'}
                {activeRule === 'SHAPE' && 'Is it a Triangle ▲?'}
                {activeRule === 'COLOR' && 'Is it Red 🔴?'}
              </h4>
            </div>

            {/* Main Stimulus Display */}
            <div className="flex justify-center items-center h-40 w-40 mx-auto rounded-3xl bg-slate-950 border border-slate-800 shadow-inner relative overflow-hidden group">
              {isKids ? (
                <div className="text-center space-y-1 select-none animate-in zoom-in-95 duration-150">
                  <span className="text-5xl block">{stimulus.name.split(' ')[1]}</span>
                  <span className="text-xs font-bold text-slate-300 block">{stimulus.name.split(' ')[0]}</span>
                  <span className="text-[11px] text-slate-500 font-mono block">{stimulus.sound}</span>
                </div>
              ) : isSeniors ? (
                <div className="text-center space-y-1 select-none animate-in zoom-in-95 duration-150">
                  <span className="text-5xl block">{stimulus.shape.split(' ')[1]}</span>
                  <span className="text-xs font-bold text-slate-300 block">{stimulus.shape.split(' ')[0]}</span>
                  <span className="text-[11px] text-slate-500 font-mono block">{stimulus.color}</span>
                </div>
              ) : (
                <div className="text-center select-none animate-in zoom-in-95 duration-150">
                  <span className="text-6xl font-black text-indigo-400 font-mono">{stimulus.number}</span>
                </div>
              )}
            </div>

            {/* Immediate Inline Feedback */}
            {feedback && (
              <div
                className={`text-xs font-mono font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  isCorrectFeedback ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isCorrectFeedback ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                <span>{feedback}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Bottom Control Buttons */}
      {isPlaying && (
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto w-full pt-2 relative z-10">
          {isKids ? (
            activeRule === 'ANIMAL' ? (
              <>
                <button
                  onClick={() => handleResponse(true)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Lion 🦁</span>
                </button>
                <button
                  onClick={() => handleResponse(false)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Monkey 🐵</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleResponse(true)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Roar 🔊</span>
                </button>
                <button
                  onClick={() => handleResponse(false)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Chatter 🔊</span>
                </button>
              </>
            )
          ) : isSeniors ? (
            activeRule === 'SHAPE' ? (
              <>
                <button
                  onClick={() => handleResponse(true)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Triangle ▲</span>
                </button>
                <button
                  onClick={() => handleResponse(false)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Square ■</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleResponse(true)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Red 🔴</span>
                </button>
                <button
                  onClick={() => handleResponse(false)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Blue 🔵</span>
                </button>
              </>
            )
          ) : (
            activeRule === 'PARITY' ? (
              <>
                <button
                  onClick={() => handleResponse(true)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Even (2, 4, 6, 8)</span>
                </button>
                <button
                  onClick={() => handleResponse(false)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Odd (1, 3, 5, 7, 9)</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleResponse(true)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Greater (&gt; 5)</span>
                </button>
                <button
                  onClick={() => handleResponse(false)}
                  className="py-3 px-4 bg-slate-950 hover:bg-slate-800 border-2 border-slate-800 hover:border-indigo-500 rounded-2xl text-xs sm:text-sm font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Lesser (&le; 5)</span>
                </button>
              </>
            )
          )}
        </div>
      )}

      {/* Post-Level Score Summary Modal with 50% Passing Enforcement */}
      <LevelScoreModal
        isOpen={showLevelScoreModal}
        gameTitle="Task Switcher"
        currentLevel={currentLevel}
        maxLevels={4}
        score={score}
        correctAnswers={correctAnswersCount}
        totalQuestions={15}
        averageLatencyMs={avgLatency}
        onRetry={() => {
          startNewGame(false);
        }}
        onNextLevel={() => {
          if (currentLevel < 4) {
            setCurrentLevel((prev) => prev + 1);
            startNewGame(false);
          }
        }}
        onClose={() => {
          setShowLevelScoreModal(false);
          setIsPlaying(false);
        }}
      />
    </div>
  );
};

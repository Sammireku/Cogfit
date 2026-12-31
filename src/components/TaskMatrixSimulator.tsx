import React, { useState, useEffect } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import confetti from 'canvas-confetti';
import { Brain, Flame, Award, HelpCircle, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface TaskMatrixProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

export const TaskMatrixSimulator: React.FC<TaskMatrixProps> = ({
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

  // Game flow states
  // 'idle' -> 'presenting' -> 'distractor' -> 'recall'
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameState, setGameState] = useState<'idle' | 'letter' | 'distractor' | 'recall' | 'result'>('idle');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Sequences
  const [sequenceLength, setSequenceLength] = useState(3);
  const [targetSequence, setTargetSequence] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userRecall, setUserRecall] = useState<string[]>([]);

  // Interleaved Distractor Tasks
  const [distractorText, setDistractorText] = useState('');
  const [distractorAnswer, setDistractorAnswer] = useState<boolean>(true);
  const [distractorCount, setDistractorCount] = useState(0);

  // Time stamp
  const [startTime, setStartTime] = useState(0);
  const [totalTrials, setTotalTrials] = useState(0);
  const letterTimerRef = React.useRef<number | null>(null);
  const pausedAtRef = React.useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (letterTimerRef.current) clearTimeout(letterTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      if (gameState === 'letter' && letterTimerRef.current) {
        clearTimeout(letterTimerRef.current);
        letterTimerRef.current = null;
      }
      return;
    }

    if (pausedAtRef.current !== null) {
      const pausedMs = performance.now() - pausedAtRef.current;
      setStartTime((prev) => prev + pausedMs);
      pausedAtRef.current = null;
    }

    if (gameState === 'letter' && !letterTimerRef.current) {
      letterTimerRef.current = window.setTimeout(() => {
        setGameState('distractor');
        generateDistractor();
        setStartTime(performance.now());
        letterTimerRef.current = null;
      }, 1200);
    }
  }, [isPaused, isPlaying, gameState]);

  // Synthesizer Audio
  const playBeep = (freq: number, type: OscillatorType = 'sine', duration = 0.15) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  };

  // Generate sequence items based on age
  const generateRandomItem = () => {
    if (isKids) {
      const emojis = ['🎈', '🚗', '🐱', '🍏', '🍕', '⚽', '🧸', '🍦', '🦁'];
      return emojis[Math.floor(Math.random() * emojis.length)];
    } else if (isSeniors) {
      const words = ['SUN', 'CAT', 'RED', 'MAP', 'SEA', 'TOY', 'BOX', 'BAG', 'DAY'];
      return words[Math.floor(Math.random() * words.length)];
    } else {
      const letters = ['B', 'F', 'H', 'K', 'L', 'M', 'P', 'Q', 'R', 'T', 'X'];
      return letters[Math.floor(Math.random() * letters.length)];
    }
  };

  // Generate math equations / visual counts based on age
  const generateDistractor = () => {
    if (isKids) {
      // Shape / Emoji counting
      const count = Math.floor(Math.random() * 4) + 2; // 2 to 5
      const queryVal = Math.random() < 0.5 ? count : count + (Math.random() < 0.5 ? 1 : -1);
      const symbol = ['⭐️', '🌸', '🍊', '🏀'][Math.floor(Math.random() * 4)];
      setDistractorText(`Are there exactly ${queryVal} of ${symbol}? \n\n ${Array(count).fill(symbol).join(' ')}`);
      setDistractorAnswer(count === queryVal);
    } else if (isSeniors) {
      // Simple logic/category verification
      const categoryVerification = [
        { q: 'Is a Dog an animal?', a: true },
        { q: 'Is Spinach a fruit?', a: false },
        { q: 'Is Chess a sport?', a: true },
        { q: 'Is Paris a country?', a: false },
        { q: 'Is Milk a beverage?', a: true },
        { q: 'Is Honey sour?', a: false },
      ];
      const selected = categoryVerification[Math.floor(Math.random() * categoryVerification.length)];
      setDistractorText(selected.q);
      setDistractorAnswer(selected.a);
    } else {
      // Teens / Adults: Fast math equations
      const op1 = Math.floor(Math.random() * 8) + 2;
      const op2 = Math.floor(Math.random() * 8) + 2;
      const isAdd = Math.random() < 0.5;
      const answer = isAdd ? op1 + op2 : op1 * op2;
      const proposed = Math.random() < 0.5 ? answer : answer + (Math.random() < 0.5 ? 2 : -2);
      setDistractorText(`Does ${op1} ${isAdd ? '+' : '×'} ${op2} = ${proposed}?`);
      setDistractorAnswer(answer === proposed);
    }
  };

  const startNewSequence = () => {
    // Dynamic Sequence length adapts to Difficulty & Tier level
    const initialLen = difficultyLevel === 'easy' ? 3 : difficultyLevel === 'intermediate' ? 4 : 5;
    const finalLen = Math.min(8, initialLen + Math.floor((currentTier - 1) / 3));
    setSequenceLength(finalLen);

    const seq: string[] = [];
    for (let i = 0; i < finalLen; i++) {
      seq.push(generateRandomItem());
    }
    setTargetSequence(seq);
    setUserRecall([]);
    setCurrentIndex(0);
    setDistractorCount(0);
    setIsPlaying(true);
    setFeedback(null);
    setIsCorrectFeedback(null);

    // Phase 1: Present first item
    presentItem(seq, 0);
  };

  const presentItem = (seq: string[], idx: number) => {
    if (letterTimerRef.current) clearTimeout(letterTimerRef.current);
    setGameState('letter');
    playBeep(440, 'triangle', 0.2);
    letterTimerRef.current = window.setTimeout(() => {
      // Trigger Interleaved Distractor
      setGameState('distractor');
      generateDistractor();
      setStartTime(performance.now());
      letterTimerRef.current = null;
    }, 1800);
  };

  const handleDistractorResponse = (choice: boolean) => {
    if (isPaused) return;
    const isCorrect = choice === distractorAnswer;
    const latencyMs = Math.round(performance.now() - startTime);

    if (isCorrect) {
      playBeep(659, 'sine', 0.08);
    } else {
      playBeep(220, 'triangle', 0.18);
    }

    const nextIdx = currentIndex + 1;
    if (nextIdx < sequenceLength) {
      setCurrentIndex(nextIdx);
      presentItem(targetSequence, nextIdx);
    } else {
      // Phase 3: Display recall input screen
      setGameState('recall');
      setStartTime(performance.now());
      playBeep(523, 'sine', 0.25);
    }
  };

  const handleRecallSelect = (item: string) => {
    if (isPaused) return;
    const updated = [...userRecall, item];
    setUserRecall(updated);
    playBeep(494, 'sine', 0.06);

    if (updated.length === targetSequence.length) {
      evaluateEntireRecall(updated);
    }
  };

  const evaluateEntireRecall = (updated: string[]) => {
    const latencyMs = Math.round(performance.now() - startTime);
    const correctCount = updated.filter((item, index) => item === targetSequence[index]).length;
    const isCorrect = correctCount === sequenceLength;

    if (isCorrect) {
      setScore((prev) => prev + 250 + streak * 50);
      setStreak((prev) => prev + 1);
      setFeedback(`COGNITIVE MASTERY! Recall match.`);
      setIsCorrectFeedback(true);
      playBeep(880, 'sine', 0.35);
      confetti({ particleCount: 30, spread: 45, origin: { y: 0.8 } });
    } else {
      setStreak(0);
      setFeedback(`RECALL FAILED! Matched ${correctCount} of ${sequenceLength}.`);
      setIsCorrectFeedback(false);
      playBeep(180, 'triangle', 0.3);
    }

    onRecordTrial(isCorrect, latencyMs);
    setGameState('result');
    setTotalTrials((prev) => prev + 1);

    // Sync complex working memory results to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'nback', // Logged under Working Memory
        isCorrect,
        latencyMs,
        profile.id,
        progress,
        isCorrect ? 250 + streak * 50 : 0
      ).catch((err) => console.error('Error syncing operation span trial:', err));
    }
  };

  // Generate unique list of selection candidates for the recall panel
  const getRecallCandidates = () => {
    const candidates = Array.from(new Set([...targetSequence]));
    while (candidates.length < 9) {
      const extra = generateRandomItem();
      if (!candidates.includes(extra)) {
        candidates.push(extra);
      }
    }
    return candidates.sort();
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(16,185,129,0.08),transparent_100%)] pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${
              streak >= 3
                ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold shadow-[0_0_12px_rgba(16,185,129,0.25)] animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="text-[10px] font-mono">Streak: {streak}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">How to Play</span>
          </button>

          <div className="bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800 text-right font-mono">
            <span className="text-[10px] text-slate-400 block">BPI</span>
            <span className="text-xs font-bold text-emerald-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Sandbox Body */}
      <div className="my-auto text-center space-y-5 py-4 relative z-10">
        {gameState === 'idle' && (
          <div className="space-y-4 py-8 animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-600/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
              <Brain className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Task Matrix</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                Remember a sequence of visual symbols, but resolve interleaved math and logic problems between each symbol.
              </p>
            </div>
            <button
              onClick={startNewSequence}
              className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Initialize Complex Recall
            </button>
          </div>
        )}

        {/* Phase 1: Letter/Symbol Presentation */}
        {gameState === 'letter' && (
          <div className="space-y-4 animate-in zoom-in-95 duration-200">
            <span className="text-[10px] text-emerald-400 font-mono uppercase font-black tracking-widest block">Memorize Symbol</span>
            <div className="flex justify-center items-center h-44 w-44 mx-auto rounded-3xl bg-slate-950 border-2 border-emerald-500/30 shadow-2xl relative overflow-hidden">
              <span className="text-6xl font-black text-white select-none">
                {targetSequence[currentIndex]}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">
              Item {currentIndex + 1} of {sequenceLength}
            </p>
          </div>
        )}

        {/* Phase 2: Interleaved Distractor equation */}
        {gameState === 'distractor' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <span className="text-[10px] text-rose-400 font-mono uppercase font-black tracking-widest block">Interleaved Distractor</span>
            
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center flex flex-col justify-center items-center min-h-[140px] max-w-sm mx-auto">
              <span className="text-xl font-black text-white whitespace-pre-line leading-relaxed">
                {distractorText}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
              <button
                onClick={() => handleDistractorResponse(false)}
                className="py-3 px-5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-black rounded-2xl text-xs transition-all transform active:scale-95 cursor-pointer shadow"
              >
                FALSE
              </button>
              <button
                onClick={() => handleDistractorResponse(true)}
                className="py-3 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl text-xs transition-all transform active:scale-95 cursor-pointer shadow-lg shadow-emerald-600/20"
              >
                TRUE
              </button>
            </div>
          </div>
        )}

        {/* Phase 3: Final Recall */}
        {gameState === 'recall' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <span className="text-[10px] text-emerald-400 font-mono uppercase font-black tracking-widest block">Sequential Recall Phase</span>
            <h4 className="text-sm font-bold text-white">Enter the sequence of symbols in order:</h4>

            {/* User progress markers */}
            <div className="flex justify-center gap-2 max-w-xs mx-auto p-2 bg-slate-950 rounded-xl border border-slate-900">
              {Array.from({ length: sequenceLength }).map((_, index) => {
                const filled = userRecall[index];
                return (
                  <div 
                    key={index} 
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border ${
                      filled 
                        ? 'bg-emerald-600 border-emerald-400 text-white' 
                        : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {filled || '?'}
                  </div>
                );
              })}
            </div>

            {/* Interactive Grid Candidates */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto pt-2">
              {getRecallCandidates().map((item, index) => {
                return (
                  <button
                    key={index}
                    onClick={() => handleRecallSelect(item)}
                    className="h-11 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500 text-white text-base font-extrabold hover:bg-slate-900 transition-all cursor-pointer"
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 4: Result display */}
        {gameState === 'result' && (
          <div className="space-y-4 animate-in zoom-in-95 duration-150">
            <div className="h-12 flex items-center justify-center max-w-xs mx-auto">
              {feedback && (
                <div
                  className={`w-full p-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 ${
                    isCorrectFeedback
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}
                >
                  {isCorrectFeedback ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-red-400" />
                  )}
                  <span>{feedback}</span>
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-950 rounded-2xl border border-slate-850 text-xs text-left max-w-xs mx-auto space-y-2 font-mono">
              <div className="flex justify-between border-b border-slate-900 pb-1">
                <span className="text-slate-500">Correct sequence:</span>
                <span className="text-emerald-400 font-bold">{targetSequence.join(' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Your entry:</span>
                <span className={`font-bold ${isCorrectFeedback ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {userRecall.join(' ') || '(None)'}
                </span>
              </div>
            </div>

            <button
              onClick={startNewSequence}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase"
            >
              Play Next Level
            </button>
          </div>
        )}
      </div>

      {/* Tutorial panel */}
      <ResponsiveModalShell
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        variant="dark"
        maxWidthClass="max-w-sm"
        title="How to Play Task Matrix"
        icon={<Brain className="w-4 h-4 text-emerald-400" />}
        footer={
          <button
            type="button"
            onClick={() => setIsTutorialOpen(false)}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Got It — Back to Game
          </button>
        }
      >
        <div className="text-xs space-y-2.5 leading-relaxed text-slate-200">
          <p>
            This complex cognitive task combines <strong>immediate memory storage</strong> with interleaved <strong>distractor computation</strong>.
          </p>
          <p>1. A visual symbol (letter, word, or emoji) is shown. Memorize it!</p>
          <p>2. A True/False math equation or logic query will flash. Answer correctly to proceed.</p>
          <p>3. Repeat until the sequence is complete. Finally, enter the symbols in their precise starting order.</p>
        </div>
      </ResponsiveModalShell>
    </div>
  );
};

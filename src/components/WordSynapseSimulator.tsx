import React, { useState, useEffect } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import confetti from 'canvas-confetti';
import { Sparkles, Flame, Award, HelpCircle, CheckCircle, XCircle } from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface WordSynapseProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

interface WordSynapsePuzzle {
  prompt: string;
  relationType: 'SYNONYM' | 'ANTONYM' | 'RHYME' | 'CATEGORY';
  targetWord: string;
  correctMatch: string;
  distractors: string[];
}

export const WordSynapseSimulator: React.FC<WordSynapseProps> = ({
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

  // Game states
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Active Puzzle
  const [activePuzzle, setActivePuzzle] = useState<WordSynapsePuzzle | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([]);
  const [startTime, setStartTime] = useState(0);
  const [totalTrials, setTotalTrials] = useState(0);
  const pausedAtRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) {
      if (isPlaying && pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
    } else if (pausedAtRef.current !== null) {
      const pausedMs = performance.now() - pausedAtRef.current;
      setStartTime((prev) => prev + pausedMs);
      pausedAtRef.current = null;
    }
  }, [isPaused, isPlaying]);

  // Limit timers
  const baseTimeLimit = difficultyLevel === 'easy' ? 4.8 : difficultyLevel === 'intermediate' ? 3.2 : 2.0;
  const gameTimeLimit = Math.max(1.2, baseTimeLimit - (currentTier - 1) * 0.14);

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

  // Pre-configured semantic databases for Word Synapse
  const kidsPuzzles: WordSynapsePuzzle[] = [
    { prompt: 'Find a word that rhymes with:', relationType: 'RHYME', targetWord: 'CAT', correctMatch: 'HAT', distractors: ['DOG', 'PIG', 'COW'] },
    { prompt: 'Find a synonym (same meaning) for:', relationType: 'SYNONYM', targetWord: 'HAPPY', correctMatch: 'GLAD', distractors: ['SAD', 'ANGRY', 'COLD'] },
    { prompt: 'Find an antonym (opposite meaning) for:', relationType: 'ANTONYM', targetWord: 'BIG', correctMatch: 'SMALL', distractors: ['TALL', 'HUGE', 'WIDE'] },
    { prompt: 'What category does this belong to?', relationType: 'CATEGORY', targetWord: 'APPLE', correctMatch: 'FRUIT', distractors: ['ANIMAL', 'TOY', 'CAR'] },
    { prompt: 'Find a word that rhymes with:', relationType: 'RHYME', targetWord: 'SUN', correctMatch: 'RUN', distractors: ['SAD', 'HOT', 'SKY'] },
    { prompt: 'Find a synonym (same meaning) for:', relationType: 'SYNONYM', targetWord: 'TINY', correctMatch: 'SMALL', distractors: ['GIANT', 'FAST', 'HEAVY'] },
  ];

  const adultsPuzzles: WordSynapsePuzzle[] = [
    { prompt: 'Find the closest SYNONYM for:', relationType: 'SYNONYM', targetWord: 'LETHARGIC', correctMatch: 'SLUGGISH', distractors: ['ACTIVE', 'ANXIOUS', 'QUICK'] },
    { prompt: 'Find the closest ANTONYM for:', relationType: 'ANTONYM', targetWord: 'OBSTINATE', correctMatch: 'COMPLIANT', distractors: ['STUBBORN', 'RIGID', 'FIERCE'] },
    { prompt: 'Find the closest SYNONYM for:', relationType: 'SYNONYM', targetWord: 'EPHEMERAL', correctMatch: 'FLEETING', distractors: ['ENDURING', 'HEAVY', 'BRIGHT'] },
    { prompt: 'Find the closest ANTONYM for:', relationType: 'ANTONYM', targetWord: 'ALACRITY', correctMatch: 'APATHY', distractors: ['ZEAL', 'HASTE', 'WISDOM'] },
    { prompt: 'Find the closest SYNONYM for:', relationType: 'SYNONYM', targetWord: 'REDUNDANT', correctMatch: 'SUPERFLUOUS', distractors: ['ESSENTIAL', 'REDUCED', 'SARCSTATIC'] },
    { prompt: 'Find the closest ANTONYM for:', relationType: 'ANTONYM', targetWord: 'LUCID', correctMatch: 'OBSCURE', distractors: ['CLEAR', 'BRIGHT', 'SHARP'] },
  ];

  const generatePuzzle = () => {
    const database = isKids ? kidsPuzzles : adultsPuzzles;
    const selected = database[Math.floor(Math.random() * database.length)];
    setActivePuzzle(selected);

    // Merge options and shuffle
    const options = [selected.correctMatch, ...selected.distractors];
    setShuffledOptions([...options].sort(() => Math.random() - 0.5));
  };

  const startNewGame = () => {
    setIsPlaying(true);
    setScore(0);
    setStreak(0);
    setTotalTrials(0);
    setFeedback(null);
    setIsCorrectFeedback(null);
    generatePuzzle();
    setStartTime(performance.now());
  };

  const handleOptionSelect = (word: string) => {
    if (!isPlaying || isPaused || !activePuzzle) return;

    const latencyMs = Math.round(performance.now() - startTime);
    const correct = word === activePuzzle.correctMatch;

    if (correct) {
      setScore((prev) => prev + 120 + streak * 10);
      setStreak((prev) => prev + 1);
      setFeedback(`SYNAPSE FIRED! +${120 + streak * 10} PTS`);
      setIsCorrectFeedback(true);
      playBeep(880, 'sine', 0.1);

      if (streak + 1 >= 5) {
        confetti({ particleCount: 15, spread: 35, origin: { y: 0.8 } });
      }
    } else {
      setStreak(0);
      setFeedback('SYNAPSE DISCONNECT! Focus on semantic cues.');
      setIsCorrectFeedback(false);
      playBeep(220, 'triangle', 0.22);
    }

    onRecordTrial(correct, latencyMs);
    setTotalTrials((prev) => prev + 1);

    // Sync verbal results to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'stroop', // Stroop can double as verbal interference control
        correct,
        latencyMs,
        profile.id,
        progress,
        correct ? 120 + streak * 10 : 0
      ).catch((err) => console.error('Error syncing word synapse trial:', err));
    }

    // Move to next puzzle
    setTimeout(() => {
      generatePuzzle();
      setStartTime(performance.now());
    }, 400);
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(236,72,153,0.08),transparent_100%)] pointer-events-none" />

      {/* Top HUD */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-pink-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${
              streak >= 3
                ? 'bg-pink-500/10 border-pink-500/50 text-pink-400 font-bold shadow-[0_0_12px_rgba(236,72,153,0.25)] animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 fill-current shrink-0" />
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
            <span className="text-xs font-bold text-pink-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Sandbox Stage */}
      <div className="my-auto text-center space-y-5 py-4 relative z-10">
        {!isPlaying ? (
          <div className="space-y-4 py-8 animate-in fade-in">
            <div className="w-16 h-16 rounded-full bg-pink-600/20 text-pink-400 flex items-center justify-center mx-auto border border-pink-500/30">
              <Sparkles className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Word Synapse</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                Connect synonyms, opposites, category items, and rhyming targets rapidly to strengthen semantic verbal fluency pathways.
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="px-8 py-3.5 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Excite Verbal Pathways
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-xs font-mono text-slate-400 tracking-wide uppercase">
              Reaction Limit: <span className="text-pink-400 font-bold font-mono">{gameTimeLimit.toFixed(1)}s</span> · Words: {totalTrials + 1}
            </div>

            {/* Prompt Instruction card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-pink-950/20 border border-pink-500/30 max-w-sm mx-auto space-y-1">
              <span className="text-[10px] font-mono text-pink-400 uppercase font-bold tracking-widest block">Semantic Goal</span>
              <p className="text-xs sm:text-sm text-slate-300 font-semibold">{activePuzzle?.prompt}</p>
            </div>

            {/* Target Display */}
            <div className="flex justify-center items-center h-28 max-w-sm mx-auto rounded-3xl bg-slate-950 border border-slate-800 shadow-inner">
              <span className="text-3xl sm:text-4xl font-black text-white tracking-wide uppercase select-none">
                {activePuzzle?.targetWord}
              </span>
            </div>

            {/* Selection Options */}
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto pt-2">
              {shuffledOptions.map((word, index) => {
                return (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(word)}
                    className="py-3 px-4 rounded-xl bg-slate-950 border border-slate-850 hover:border-pink-500 text-white font-extrabold text-xs sm:text-sm tracking-wide hover:bg-slate-900 transition-all cursor-pointer truncate"
                  >
                    {word}
                  </button>
                );
              })}
            </div>

            {/* Feedback HUD */}
            <div className="h-12 flex items-center justify-center max-w-xs mx-auto">
              {feedback ? (
                <div
                  className={`w-full p-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 animate-in fade-in duration-100 ${
                    isCorrectFeedback
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}
                >
                  {isCorrectFeedback ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-red-400" />
                  )}
                  <span>{feedback}</span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-500 font-mono italic">
                  Tip: Match words matching the semantic goal above.
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Help Tutorial */}
      <ResponsiveModalShell
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        variant="dark"
        maxWidthClass="max-w-sm"
        title="How to Play Word Synapse"
        icon={<Sparkles className="w-4 h-4 text-pink-400" />}
        footer={
          <button
            type="button"
            onClick={() => setIsTutorialOpen(false)}
            className="w-full py-2.5 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Got It — Back to Game
          </button>
        }
      >
        <div className="text-xs space-y-2.5 leading-relaxed text-slate-200">
          <p>
            This rapid vocabulary test exercises your <strong>semantic memory networks</strong> and <strong>verbal fluency</strong>.
          </p>
          <p>1. Read the semantic cue instruction (e.g. Find Synonym vs Antonym vs Rhyme).</p>
          <p>2. Examine the core word in the center card.</p>
          <p>3. Choose the matching term from the candidate tiles as fast as possible.</p>
        </div>
      </ResponsiveModalShell>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import confetti from 'canvas-confetti';
import { Brain, RotateCcw, Volume2, Target, CheckCircle2, XCircle, Award, HelpCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import { GameTutorialModal } from './GameTutorialModal';

interface DualNBackSimulatorProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
}

const SYMBOL_LIST = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ'];

export const DualNBackSimulator: React.FC<DualNBackSimulatorProps> = ({
  activeAgeBracket,
  difficultyLevel,
  onRecordTrial,
  currentBPI,
  currentTier,
  soundEnabled,
}) => {
  const profile = AGE_BRACKETS[activeAgeBracket];
  
  // Set N and Grid size dynamically based on explicit Difficulty Level
  const nValue =
    difficultyLevel === 'easy'
      ? 1
      : difficultyLevel === 'difficult'
      ? 3
      : 2; // Intermediate is 2

  const gridSize =
    difficultyLevel === 'easy'
      ? 3
      : difficultyLevel === 'difficult'
      ? 4
      : 3; // Intermediate is 3x3

  const totalCells = gridSize * gridSize;
  const { user, progress } = useAuth();

  // State
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<Array<{ pos: number; symbol: string }>>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [posMatchPressed, setPosMatchPressed] = useState(false);
  const [symbolMatchPressed, setSymbolMatchPressed] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isCorrect: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  const stepTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Speed interval in seconds based on age bracket base limit
  const speedIntervalSec = Math.max(1.0, profile.stroopTimeLimit * 0.8 - (currentTier - 1) * 0.1);

  // Reset state on profile/difficulty change
  useEffect(() => {
    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    setIsPlaying(false);
    setHistory([]);
    setCurrentStepIndex(-1);
    setFeedback(null);
  }, [activeAgeBracket, difficultyLevel]);

  const startNewGame = () => {
    setHistory([]);
    setCurrentStepIndex(-1);
    setFeedback(null);
    setScore(0);
    setIsPlaying(true);

    triggerNextStep([]);
  };

  const triggerNextStep = (currentHistory: Array<{ pos: number; symbol: string }>) => {
    if (currentHistory.length >= 15) {
      if (stepTimerRef.current) clearInterval(stepTimerRef.current);
      setIsPlaying(false);
      setFeedback({ message: 'EXCELLENT SESSION! N-Back completed.', isCorrect: true });
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
      return;
    }

    const nextPos = Math.floor(Math.random() * totalCells);
    const nextSymbol = SYMBOL_LIST[Math.floor(Math.random() * SYMBOL_LIST.length)];

    const updatedHistory = [...currentHistory, { pos: nextPos, symbol: nextSymbol }];
    setHistory(updatedHistory);
    setCurrentStepIndex(updatedHistory.length - 1);
    setPosMatchPressed(false);
    setSymbolMatchPressed(false);
    startTimeRef.current = performance.now();

    // Play tone audio synthesis cue
    playToneForSymbol(nextSymbol);

    if (stepTimerRef.current) clearInterval(stepTimerRef.current);
    stepTimerRef.current = window.setInterval(() => {
      evaluateStepResponse(updatedHistory);
    }, speedIntervalSec * 1000);
  };

  const playToneForSymbol = (symbol: string) => {
    try {
      if (!soundEnabled) return;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const freqMap: Record<string, number> = {
        'α': 261.63,
        'β': 293.66,
        'γ': 329.63,
        'δ': 349.23,
        'ε': 392.00,
        'ζ': 440.00,
        'η': 493.88,
        'θ': 523.25,
      };

      const freq = freqMap[symbol] || 440;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.warn('Failed to synthesize N-Back audio tone:', e);
    }
  };

  const evaluateStepResponse = (currentHistory: Array<{ pos: number; symbol: string }>) => {
    const idx = currentHistory.length - 1;
    if (idx < nValue) {
      triggerNextStep(currentHistory);
      return;
    }

    const currentItem = currentHistory[idx];
    const nBackItem = currentHistory[idx - nValue];

    const isActualPosMatch = currentItem.pos === nBackItem.pos;
    const isActualSymbolMatch = currentItem.symbol === nBackItem.symbol;

    const isPosCorrect = posMatchPressed === isActualPosMatch;
    const isSymbolCorrect = symbolMatchPressed === isActualSymbolMatch;

    const isCorrect = isPosCorrect && isSymbolCorrect;
    const latencyMs = Math.round(performance.now() - startTimeRef.current);

    if (isCorrect) {
      setScore((prev) => prev + 150);
      setFeedback({ message: '✓ PERFECT WORK! Double match match.', isCorrect: true });
    } else {
      setFeedback({
        message: `✗ MISSED! Pos: ${isActualPosMatch ? 'YES' : 'NO'}, Symbol: ${isActualSymbolMatch ? 'YES' : 'NO'}.`,
        isCorrect: false,
      });
    }

    onRecordTrial(isCorrect, latencyMs);

    // Sync trial results to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'nback',
        isCorrect,
        latencyMs,
        profile.id,
        progress,
        isCorrect ? 150 : 0
      ).catch((err) => console.error('Error saving trial to Firestore:', err));
    }

    triggerNextStep(currentHistory);
  };

  const handlePositionMatchClick = () => {
    if (currentStepIndex < nValue) return;
    setPosMatchPressed(true);
  };

  const handleSymbolMatchClick = () => {
    if (currentStepIndex < nValue) return;
    setSymbolMatchPressed(true);
  };

  const currentItem = currentStepIndex >= 0 ? history[currentStepIndex] : null;

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* Interactive Game Tutorial Modal */}
      <GameTutorialModal
        gameType="nback"
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Top HUD */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono">
            <Brain className="w-4 h-4 text-purple-400" />
            <span className="text-slate-400">Level:</span>
            <span className="font-bold text-purple-300 text-sm">N={nValue}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to Play</span>
          </button>

          <div className="bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800 text-right font-mono">
            <span className="text-[10px] text-slate-400 block">BPI</span>
            <span className="text-xs font-bold text-emerald-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="my-auto text-center space-y-4 py-4 relative z-10">
        {!isPlaying ? (
          <div className="space-y-4 py-4">
            <div className="w-16 h-16 rounded-full bg-purple-600/20 text-purple-400 flex items-center justify-center mx-auto border border-purple-500/30">
              <Brain className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Dual N-Back Training</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                Unlock fluid intelligence. Match the position and tone symbol shown <strong className="text-purple-400">exactly N={nValue} steps back</strong>.
              </p>
            </div>

            {/* Incredibly friendly step-by-step explainer diagram for N=3 */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-left max-w-md mx-auto space-y-2">
              <h4 className="text-xs font-bold text-purple-400 font-mono uppercase tracking-wider">
                💡 Understanding N-Back Matching (Especially N=3):
              </h4>
              <p className="text-[11px] text-slate-300 leading-normal">
                An <strong className="text-white">N-Back game</strong> displays a continuous sequence of items. Your job is to check if the current item matches the one shown <strong className="text-purple-400 font-mono">{nValue} step{nValue > 1 ? 's' : ''} ago</strong>.
              </p>
              
              <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/50 space-y-1.5 font-mono text-[10px]">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                  Example Stream (N = {nValue}):
                </div>
                {nValue === 3 ? (
                  <div className="space-y-1 text-slate-300">
                    <p>• Step 1: Alpha <span className="text-slate-500">at top-left</span></p>
                    <p>• Step 2: Beta <span className="text-slate-500">at center</span></p>
                    <p>• Step 3: Gamma <span className="text-slate-500">at bottom-right</span></p>
                    <p className="text-emerald-300 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/10">
                      • Step 4: Alpha <span className="opacity-90 font-mono">at top-left</span> ➔ MATCH! (Matches Step 1 exactly 3 steps ago)
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1 text-slate-300">
                    <p>• Step 1: Alpha <span className="text-slate-500">at top-left</span></p>
                    <p>• Step 2: Beta <span className="text-slate-500">at center</span></p>
                    <p className="text-emerald-300 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/10">
                      • Step 3: Beta <span className="opacity-90 font-mono">at center</span> ➔ MATCH! (Matches Step 1 exactly 2 steps ago)
                    </p>
                  </div>
                )}
              </div>

              <p className="text-[10px] text-slate-500 italic">
                Fluid intelligence measures your ability to solve complex new problems rapidly. Doing this daily is proven to expand active working memory capacity!
              </p>
            </div>

            <button
              onClick={startNewGame}
              className="px-8 py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Begin N={nValue} Training
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-2">
              <span>Sequence: {currentStepIndex + 1} / 15</span>
              <span>Speed: {speedIntervalSec.toFixed(1)}s</span>
            </div>

            {/* Grid Stage */}
            <div
              className="grid gap-2 p-3 bg-slate-950 rounded-2xl border border-slate-800 mx-auto shadow-inner max-w-xs relative"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: totalCells }).map((_, idx) => {
                const isActivePos = currentItem?.pos === idx;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-xl border flex items-center justify-center transition-all ${
                      isActivePos
                        ? 'bg-purple-600 border-purple-400 shadow-lg text-white font-bold text-xl'
                        : 'bg-slate-900 border-slate-800/80'
                    }`}
                  >
                    {isActivePos && currentItem?.symbol}
                  </div>
                );
              })}
            </div>

            {/* Dual Match Response Buttons */}
            <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
              <button
                onClick={handlePositionMatchClick}
                disabled={currentStepIndex < nValue}
                className={`py-3.5 px-3 rounded-2xl font-bold text-xs uppercase transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer ${
                  posMatchPressed
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700'
                } disabled:opacity-45`}
              >
                <Target className="w-4 h-4" />
                <span>Position Match</span>
              </button>

              <button
                onClick={handleSymbolMatchClick}
                disabled={currentStepIndex < nValue}
                className={`py-3.5 px-3 rounded-2xl font-bold text-xs uppercase transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer ${
                  symbolMatchPressed
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700'
                } disabled:opacity-45`}
              >
                <Volume2 className="w-4 h-4" />
                <span>Symbol Match</span>
              </button>
            </div>

            {/* Feedback */}
            <div className="h-12 flex items-center justify-center max-w-xs mx-auto">
              {feedback ? (
                <div
                  className={`w-full p-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 ${
                    feedback.isCorrect
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                      : 'bg-red-500/15 border-red-500 text-red-300'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-500 font-mono italic">
                  {currentStepIndex >= nValue ? 'Select matches now if they occur!' : 'Study initial sequence stream...'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

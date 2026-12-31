import React, { useState, useEffect } from 'react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { useAuth } from '../context/AuthContext';
import { recordGameTrialToFirestore } from '../services/userService';
import confetti from 'canvas-confetti';
import { Compass, Flame, Award, HelpCircle, CheckCircle, XCircle } from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface SpatialOrientationProps {
  activeAgeBracket: AgeBracketKey;
  difficultyLevel: 'easy' | 'intermediate' | 'difficult';
  onRecordTrial: (isCorrect: boolean, latencyMs: number) => void;
  currentBPI: number;
  currentTier: number;
  soundEnabled: boolean;
  isPaused?: boolean;
}

// 3D/2D rotation mock models representing orientation vectors
interface VisualItem {
  id: number;
  visual: string; // ASCII or structured block drawing
  rotationDeg: number;
}

export const SpatialOrientationSimulator: React.FC<SpatialOrientationProps> = ({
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

  // Game states
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrectFeedback, setIsCorrectFeedback] = useState<boolean | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Puzzle state
  const [targetItem, setTargetItem] = useState<VisualItem | null>(null);
  const [options, setOptions] = useState<VisualItem[]>([]);
  const [correctId, setCorrectId] = useState<number>(-1);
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
  const baseTimeLimit = difficultyLevel === 'easy' ? 5.0 : difficultyLevel === 'intermediate' ? 3.5 : 2.2;
  const gameTimeLimit = Math.max(1.3, baseTimeLimit - (currentTier - 1) * 0.15);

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

  // Generate mental rotation puzzle
  const generatePuzzle = () => {
    let baseVisual = '';
    const rotations = [0, 90, 180, 270];

    if (isKids) {
      // 2D cartoon animal orientations
      const shapes = ['🐱 Cats', '🐶 Puppies', '🐻 Bears', '🦊 Foxes', '🦁 Lions'];
      baseVisual = shapes[Math.floor(Math.random() * shapes.length)];
    } else if (isSeniors) {
      // High-contrast directional navigation arrows
      const arrows = ['⬆️ UP', '➡️ RIGHT', '⬇️ DOWN', '⬅️ LEFT'];
      baseVisual = arrows[Math.floor(Math.random() * arrows.length)];
    } else {
      // Complex 3D structural block formations
      const structures = [
        '┌─┐\n└─┼─┐\n  └─┘',
        '┌┬┐\n├┼┤\n└┴┘',
        ' █ \n███\n █ ',
        '  ▲\n ◄┼►\n  ▼',
        '  ■ \n ■■■\n  ■■'
      ];
      baseVisual = structures[Math.floor(Math.random() * structures.length)];
    }

    // Target rotation
    const targetRot = rotations[Math.floor(Math.random() * rotations.length)];
    const target: VisualItem = { id: 1, visual: baseVisual, rotationDeg: targetRot };
    setTargetItem(target);

    // Create 4 rotated options. One of them must match target rotation.
    const puzzleOptions: VisualItem[] = rotations.map((rot, index) => ({
      id: index,
      visual: baseVisual,
      rotationDeg: rot,
    }));

    // Randomize order
    const shuffled = [...puzzleOptions].sort(() => Math.random() - 0.5);
    setOptions(shuffled);

    // Find the correct matching option index
    const correctIdx = shuffled.findIndex(opt => opt.rotationDeg === targetRot);
    setCorrectId(correctIdx);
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

  const handleOptionClick = (idx: number) => {
    if (!isPlaying || isPaused) return;

    const latencyMs = Math.round(performance.now() - startTime);
    const correct = idx === correctId;

    if (correct) {
      setScore((prev) => prev + 150 + streak * 15);
      setStreak((prev) => prev + 1);
      setFeedback(`AXIS ALIGNED! +${150 + streak * 15} PTS`);
      setIsCorrectFeedback(true);
      playBeep(988, 'sine', 0.1);

      if (streak + 1 >= 5) {
        confetti({ particleCount: 15, spread: 35, origin: { y: 0.8 } });
      }
    } else {
      setStreak(0);
      setFeedback('ORIENTATION MISALIGNMENT! Re-calibrate axis.');
      setIsCorrectFeedback(false);
      playBeep(180, 'triangle', 0.22);
    }

    onRecordTrial(correct, latencyMs);
    setTotalTrials((prev) => prev + 1);

    // Sync visuospatial trials to Firestore
    if (user && progress) {
      recordGameTrialToFirestore(
        user.uid,
        'shadowmatch', // Logged under Spatial Processing
        correct,
        latencyMs,
        profile.id,
        progress,
        correct ? 150 + streak * 15 : 0
      ).catch((err) => console.error('Error syncing spatial rotation trial:', err));
    }

    // Move to next puzzle
    setTimeout(() => {
      generatePuzzle();
      setStartTime(performance.now());
    }, 400);
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-2xl mx-auto p-4 bg-slate-900/95 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden min-h-[580px]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(6,182,212,0.08),transparent_100%)] pointer-events-none" />

      {/* Top HUD */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs shadow-inner relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono">
            <Award className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-400 text-[10px] sm:text-xs">Score:</span>
            <span className="font-bold text-white text-sm">{score}</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all ${
              streak >= 3
                ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 font-bold shadow-[0_0_12px_rgba(6,182,212,0.25)] animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Compass className="w-3.5 h-3.5 fill-current shrink-0" />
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
            <span className="text-xs font-bold text-cyan-400">{Math.round(currentBPI)}</span>
          </div>
        </div>
      </div>

      {/* Center Stage */}
      <div className="my-auto text-center space-y-5 py-4 relative z-10">
        {!isPlaying ? (
          <div className="space-y-4 py-8">
            <div className="w-16 h-16 rounded-full bg-cyan-600/20 text-cyan-400 flex items-center justify-center mx-auto border border-cyan-500/30 animate-pulse">
              <Compass className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Spatial Orientation</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                Mentally rotate the visual target shape. Match its exact rotation vector to one of the options below.
              </p>
            </div>
            <button
              onClick={startNewGame}
              className="px-8 py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-2xl transition-all shadow-xl hover:scale-105 text-sm cursor-pointer"
            >
              Align Axes &amp; Start
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-xs font-mono text-slate-400 tracking-wide uppercase">
              Reaction Limit: <span className="text-cyan-400 font-bold font-mono">{gameTimeLimit.toFixed(1)}s</span> · Shapes: {totalTrials + 1}
            </div>

            {/* Visual target structure with CSS rotated styling */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono block uppercase">Rotated Target Shape</span>
              <div className="flex justify-center items-center h-40 w-40 mx-auto rounded-3xl bg-slate-950 border border-slate-800 shadow-inner relative overflow-hidden">
                <div 
                  className="transition-transform duration-300 font-mono text-white text-center flex items-center justify-center font-bold"
                  style={{ transform: `rotate(${targetItem?.rotationDeg}deg)` }}
                >
                  <pre className="whitespace-pre leading-normal font-black text-xl text-cyan-400 select-none">
                    {targetItem?.visual}
                  </pre>
                </div>
              </div>
            </div>

            {/* Interactive Grid Options */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono block uppercase">Select Matching Rotation</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto pt-1">
                {options.map((opt, index) => {
                  return (
                    <button
                      key={index}
                      onClick={() => handleOptionClick(index)}
                      className="p-3 sm:p-4 rounded-2xl bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-cyan-500 flex flex-col items-center justify-center min-h-[90px] transition-all cursor-pointer relative"
                    >
                      <div 
                        className="transition-transform duration-100 flex items-center justify-center font-mono"
                        style={{ transform: `rotate(${opt.rotationDeg}deg)` }}
                      >
                        <pre className="whitespace-pre text-xs leading-normal font-bold text-slate-300 pointer-events-none select-none">
                          {opt.visual}
                        </pre>
                      </div>
                      <span className="absolute bottom-1 right-2 text-[8px] text-slate-600 font-mono">
                        #{index + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback box */}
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
                  Tip: Rotate target clockwise to locate matches.
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Spatial Help Guide */}
      <ResponsiveModalShell
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
        variant="dark"
        maxWidthClass="max-w-sm"
        title="How to Play Spatial Rotation"
        icon={<Compass className="w-4 h-4 text-cyan-400" />}
        footer={
          <button
            type="button"
            onClick={() => setIsTutorialOpen(false)}
            className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Got It — Back to Game
          </button>
        }
      >
        <div className="text-xs space-y-2.5 leading-relaxed text-slate-200">
          <p>
            This visual puzzle stimulates <strong>mental transformation</strong> and <strong>spatial orientation</strong> inside the parietal cortex.
          </p>
          <p>
            1. Look at the <strong>Rotated Target Shape</strong> centered on the upper panel.
          </p>
          <p>
            2. Mentally rotate the target shape to find which of the 4 selection cards represents the exact layout.
          </p>
          <p>3. Speed counts! Submit the match before the countdown expires.</p>
        </div>
      </ResponsiveModalShell>
    </div>
  );
};

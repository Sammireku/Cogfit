import React, { useState, useEffect } from 'react';
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  Info,
  Zap,
  Flame,
  Clock,
  RotateCcw,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

export interface GameShellProps {
  gameId: string;
  gameTitle: string;
  domain: string;
  currentTrial?: number;
  totalTrials?: number;
  score?: number;
  streak?: number;
  tier?: number;
  timeRemaining?: number; // in seconds
  totalTime?: number;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onOpenWhyThisGame?: (gameId: string) => void;
  onRestart?: () => void;
  adaptiveReason?: string | null;
  children: React.ReactNode;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

export const GameShell: React.FC<GameShellProps> = ({
  gameId,
  gameTitle,
  domain,
  currentTrial,
  totalTrials,
  score,
  streak = 0,
  tier = 5,
  timeRemaining,
  totalTime,
  soundEnabled = true,
  onToggleSound,
  onOpenWhyThisGame,
  onRestart,
  adaptiveReason,
  children,
  theme = 'neumorphic',
}) => {
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Keyboard shortcut for pausing (Space or Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setIsPaused((prev) => !prev);
        triggerHaptic('tap');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const progressPct =
    timeRemaining !== undefined && totalTime
      ? Math.max(0, Math.min(100, (timeRemaining / totalTime) * 100))
      : currentTrial !== undefined && totalTrials
      ? Math.max(0, Math.min(100, (currentTrial / totalTrials) * 100))
      : null;

  return (
    <div
      className={`w-full max-w-4xl mx-auto rounded-3xl border transition-all overflow-hidden relative shadow-2xl ${
        theme === 'highcontrast'
          ? 'bg-black border-4 border-yellow-400 text-white shadow-none'
          : theme === 'playful'
          ? 'bg-white border-2 border-sky-200 text-slate-800 shadow-sky-100/50'
          : 'bg-slate-900/90 border-slate-800 text-white backdrop-blur-xl'
      }`}
    >
      {/* Top Standardized Header HUD */}
      <div className="p-3.5 sm:p-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5 bg-slate-950/60">
        {/* Left: Title, Domain, Why This Game */}
        <div className="flex items-center gap-2.5">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                <span>{gameTitle}</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-bold hidden sm:inline-block">
                {domain}
              </span>
            </div>
          </div>

          {onOpenWhyThisGame && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onOpenWhyThisGame(gameId);
              }}
              className="px-2.5 py-1.5 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-cyan-300 hover:text-white text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              title="View clinical neuroscience basis and real-world transfer"
              aria-label="Why this game explanation"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Why this game?</span>
            </button>
          )}
        </div>

        {/* Right: Metrics & Controls */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {/* Streak Indicator */}
          {streak > 0 && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold animate-pulse">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>{streak}x</span>
            </div>
          )}

          {/* Tier Badge */}
          <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono">
            <span className="text-[10px] text-slate-500 uppercase mr-1">Tier</span>
            <strong className="text-cyan-400">{tier}</strong>
          </div>

          {/* Trial / Score Counter */}
          {currentTrial !== undefined && totalTrials !== undefined && (
            <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono">
              <span className="text-slate-400">
                {currentTrial} / {totalTrials}
              </span>
            </div>
          )}

          {score !== undefined && (
            <div className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 text-xs font-mono font-bold">
              <span>{score} pts</span>
            </div>
          )}

          {/* Sound Mute Toggle Button (min 44px touch target) */}
          {onToggleSound && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onToggleSound();
              }}
              className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all flex items-center justify-center cursor-pointer"
              title={soundEnabled ? 'Mute Game Audio' : 'Enable Game Audio'}
              aria-label={soundEnabled ? 'Mute Game Audio' : 'Enable Game Audio'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>
          )}

          {/* Pause / Resume Button (min 44px touch target) */}
          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsPaused((p) => !p);
            }}
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-all flex items-center justify-center cursor-pointer"
            title={isPaused ? 'Resume Game' : 'Pause Game'}
            aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Progress / Timer Bar */}
      {progressPct !== null && (
        <div className="w-full bg-slate-950 h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Adaptive Difficulty Transparency Notification Pill */}
      {adaptiveReason && (
        <div className="bg-gradient-to-r from-cyan-950/80 via-blue-950/80 to-indigo-950/80 border-b border-cyan-500/30 px-4 py-2 flex items-center justify-between text-xs text-cyan-200 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-mono font-bold">{adaptiveReason}</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-400/80 uppercase">
            Adaptive Psychometrics
          </span>
        </div>
      )}

      {/* Main Interactive Child Simulator Stage */}
      <div className="relative p-4 sm:p-6 min-h-[360px] flex flex-col justify-center items-center">
        {/* Paused Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 animate-in fade-in duration-150">
            <div className="p-3 rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Pause className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xl font-black text-white">Session Paused</h4>
              <p className="text-xs text-slate-400 max-w-sm">
                Take a deep breath. Your timer and trial performance are frozen.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  triggerHaptic('correct');
                  setIsPaused(false);
                }}
                className="px-6 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-lg active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Game</span>
              </button>

              {onRestart && (
                <button
                  onClick={() => {
                    triggerHaptic('tap');
                    setIsPaused(false);
                    onRestart();
                  }}
                  className="px-4 py-3 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Live Game Component Content */}
        <div className="w-full">{children}</div>
      </div>
    </div>
  );
};

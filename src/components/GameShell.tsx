import React, { useState, useEffect } from 'react';
import {
  Pause,
  Play,
  Volume2,
  VolumeX,
  Info,
  Zap,
  Flame,
  RotateCcw,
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

  // Keyboard shortcut for pausing (Escape)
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

  const isHighContrast = theme === 'highcontrast';

  return (
    <div
      className={`w-full max-w-4xl mx-auto rounded-3xl transition-all overflow-hidden relative ${
        isHighContrast
          ? 'bg-white border-2 border-[#065F46] text-[#1E1B4B] shadow-none'
          : theme === 'playful'
          ? 'bg-white border border-[#FDE68A] text-[#1E1B4B] shadow-md shadow-amber-100/50'
          : 'bg-white border border-[#E8E8F0] text-[#1E1B4B] shadow-md shadow-indigo-950/5'
      }`}
    >
      {/* Top Standardized Minimal Header HUD */}
      <div
        className={`px-4 py-3 sm:px-5 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          isHighContrast
            ? 'bg-[#D1FAE5]/40 border-[#065F46]/30'
            : 'bg-[#FAF9F5]/80 border-[#E8E8F0]'
        }`}
      >
        {/* Left: Uppercase Title, Domain, Why This Game */}
        <div className="flex items-center gap-2.5 min-w-0">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1E1B4B] truncate">
            {gameTitle}
          </h3>
          <span
            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap hidden sm:inline-block ${
              isHighContrast
                ? 'bg-[#D1FAE5] text-[#065F46]'
                : 'bg-[#EFEBFF] text-[#4C1D95]'
            }`}
          >
            {domain}
          </span>

          {onOpenWhyThisGame && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onOpenWhyThisGame(gameId);
              }}
              className="px-2.5 py-1.5 min-h-[38px] rounded-xl bg-[#EFEBFF] hover:bg-[#E2DBFF] text-[#4C1D95] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="View neuroscience basis and real-world transfer"
              aria-label="Why this game explanation"
            >
              <Info className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Why this game?</span>
            </button>
          )}
        </div>

        {/* Right: Metrics & Controls */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Streak Indicator */}
          {streak > 0 && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-extrabold tabular-nums whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 text-[#D97706] fill-[#F59E0B]" />
              <span>{streak}x</span>
            </div>
          )}

          {/* Tier Readout */}
          <div className="px-2.5 py-1 rounded-xl bg-white border border-[#E8E8F0] text-xs font-bold tabular-nums whitespace-nowrap">
            <span className="text-[10px] text-[#64748B] uppercase mr-1">Tier</span>
            <strong className="text-[#635BFF]">{tier}</strong>
          </div>

          {/* Trial Counter */}
          {currentTrial !== undefined && totalTrials !== undefined && (
            <div className="px-2.5 py-1 rounded-xl bg-white border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold tabular-nums whitespace-nowrap">
              {currentTrial} / {totalTrials}
            </div>
          )}

          {/* Score Counter */}
          {score !== undefined && (
            <div className="px-2.5 py-1 rounded-xl bg-[#D1FAE5]/70 text-[#065F46] text-xs font-extrabold tabular-nums whitespace-nowrap">
              {score} pts
            </div>
          )}

          {/* Sound Mute Toggle Button */}
          {onToggleSound && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onToggleSound();
              }}
              className="p-2 min-h-[40px] min-w-[40px] rounded-xl bg-white hover:bg-[#FAF9F5] border border-[#E8E8F0] text-[#1E1B4B] transition-all flex items-center justify-center cursor-pointer"
              title={soundEnabled ? 'Mute Game Audio' : 'Enable Game Audio'}
              aria-label={soundEnabled ? 'Mute Game Audio' : 'Enable Game Audio'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#059669]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#94A3B8]" />
              )}
            </button>
          )}

          {/* Pause / Resume Button */}
          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsPaused((p) => !p);
            }}
            className="p-2 min-h-[40px] min-w-[40px] rounded-xl bg-white hover:bg-[#FAF9F5] border border-[#E8E8F0] text-[#1E1B4B] transition-all flex items-center justify-center cursor-pointer"
            title={isPaused ? 'Resume Game' : 'Pause Game'}
            aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
          >
            {isPaused ? (
              <Play className="w-4 h-4 text-[#635BFF]" />
            ) : (
              <Pause className="w-4 h-4 text-[#475569]" />
            )}
          </button>
        </div>
      </div>

      {/* Progress / Timer Bar */}
      {progressPct !== null && (
        <div className="w-full bg-[#F1F0F7] h-1.5 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isHighContrast
                ? 'bg-[#065F46]'
                : 'bg-gradient-to-r from-[#635BFF] to-[#F97360]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Adaptive Difficulty Notification Bar */}
      {adaptiveReason && (
        <div className="bg-[#EFEBFF] border-b border-[#E8E8F0] px-4 py-2 flex items-center justify-between text-xs text-[#4C1D95] animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 min-w-0">
            <Zap className="w-3.5 h-3.5 text-[#635BFF] shrink-0" />
            <span className="font-bold truncate">{adaptiveReason}</span>
          </div>
          <span className="text-[10px] font-bold text-[#635BFF] uppercase tracking-wider whitespace-nowrap ml-2">
            Adaptive Flow
          </span>
        </div>
      )}

      {/* Main Interactive Child Simulator Stage */}
      <div className="relative p-4 sm:p-6 min-h-[360px] flex flex-col justify-center items-center bg-white">
        {/* Paused Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-40 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 animate-in fade-in duration-150">
            <div className="p-3.5 rounded-2xl bg-[#EFEBFF] text-[#635BFF]">
              <Pause className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xl font-extrabold text-[#1E1B4B]">Session Paused</h4>
              <p className="text-xs text-[#64748B] max-w-sm">
                Take a deep breath. Your timer and progress are safely frozen.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  triggerHaptic('correct');
                  setIsPaused(false);
                }}
                className="px-6 py-3 min-h-[44px] rounded-xl bg-[#635BFF] hover:bg-[#5148E5] text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md active:scale-95"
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
                  className="px-4 py-3 min-h-[44px] rounded-xl bg-white hover:bg-[#FAF9F5] border border-[#E8E8F0] text-[#1E1B4B] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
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

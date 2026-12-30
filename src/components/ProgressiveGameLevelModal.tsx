import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers,
  Star,
  Lock,
  Play,
  CheckCircle2,
  Zap,
  Sparkles,
  ShieldAlert,
  Flame,
  Award,
  ChevronRight,
  X,
  Target,
  Clock,
} from 'lucide-react';
import { UserProfileAccount } from '../types/multiuser';
import {
  getGameSegments,
  getUserGameLevelProgress,
  GameLevelDef,
} from '../services/progressiveGameService';
import { triggerHaptic } from '../utils/haptics';

export interface ProgressiveGameLevelModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  gameName: string;
  domainName: string;
  gameIcon: string;
  profile: UserProfileAccount;
  onSelectLevelToPlay: (levelNumber: number) => void;
  theme?: string;
}

export const ProgressiveGameLevelModal: React.FC<ProgressiveGameLevelModalProps> = ({
  isOpen,
  onClose,
  gameId,
  gameName,
  domainName,
  gameIcon,
  profile,
  onSelectLevelToPlay,
  theme = 'dark',
}) => {
  const [selectedSegmentId, setSelectedSegmentId] = useState<number>(1);
  const segments = getGameSegments(gameId, gameName);
  const userProgress = getUserGameLevelProgress(profile, gameId);

  if (!isOpen) return null;

  const currentSegment = segments.find((s) => s.id === selectedSegmentId) || segments[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 14 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-5 sm:p-6 text-white shadow-2xl relative space-y-5 max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-2xl shadow-inner shrink-0">
              {gameIcon}
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-black text-white">{gameName}</h3>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                  Progressive Level Circuit
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {domainName} • Current Level: <strong className="text-cyan-400 font-bold">Lvl {userProgress.maxUnlockedLevel}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              triggerHaptic('tap');
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Segment Progression Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {segments.map((seg) => {
            const isSelected = seg.id === selectedSegmentId;
            const isUnlocked = userProgress.maxUnlockedLevel >= (seg.id - 1) * 3 + 1;

            return (
              <button
                key={seg.id}
                onClick={() => {
                  triggerHaptic('tap');
                  setSelectedSegmentId(seg.id);
                }}
                className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-b from-cyan-950/80 to-slate-900 border-cyan-400 shadow-lg shadow-cyan-500/20'
                    : isUnlocked
                    ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-950/30 border-slate-800/50 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                  <span className="text-slate-400 font-bold">Seg {seg.id}</span>
                  {isUnlocked ? (
                    <span className="text-cyan-400">● Open</span>
                  ) : (
                    <Lock className="w-2.5 h-2.5 text-slate-500" />
                  )}
                </div>
                <span className="text-xs font-bold text-white block truncate">
                  {seg.segmentTitle.split(':')[1] || seg.segmentTitle}
                </span>
                <span className="text-[9px] font-mono text-cyan-300 mt-1 block truncate font-bold">
                  {seg.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Current Segment Overview Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-slate-950 to-indigo-950/60 border border-cyan-500/30 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold tracking-wider">
              {currentSegment.segmentTitle}
            </span>
            <p className="text-xs text-slate-300">{currentSegment.segmentSubtitle}</p>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 shrink-0">
            {currentSegment.badge}
          </span>
        </div>

        {/* Levels Grid in Current Segment */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Progressive Level Challenges ({currentSegment.levels.length} Tiers)</span>
            <span>Target Accuracy: 75% - 85%+</span>
          </div>

          <div className="space-y-3">
            {currentSegment.levels.map((level) => {
              const isUnlocked = userProgress.maxUnlockedLevel >= level.levelNumber;
              const isCurrent = userProgress.maxUnlockedLevel === level.levelNumber;

              return (
                <div
                  key={level.levelNumber}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-slate-950 border-cyan-400 shadow-md shadow-cyan-500/15 ring-1 ring-cyan-400/40'
                      : isUnlocked
                      ? 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-950/40 border-slate-900 opacity-60'
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-black font-mono px-2.5 py-0.5 rounded-lg ${
                          isUnlocked
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        Lvl {level.levelNumber}
                      </span>
                      <h4 className="text-sm font-bold text-white">{level.title}</h4>
                      {isCurrent && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase">
                          Current Focus
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{level.description}</p>

                    <div className="flex items-center gap-3 text-[10px] font-mono flex-wrap">
                      <span className="text-indigo-300 bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-800/40">
                        ⚡ {level.modifierText}
                      </span>
                      <span className="text-emerald-400">
                        🎯 Req: {level.targetAccuracyPct}% Acc • &lt;{level.targetLatencyMs}ms
                      </span>
                      <span className="text-amber-300 font-bold">
                        💎 +{level.rewardGems} Gems
                      </span>
                    </div>
                  </div>

                  {/* Level Play Button */}
                  <div className="shrink-0 flex items-center gap-2 self-end sm:self-auto">
                    {isUnlocked ? (
                      <button
                        onClick={() => {
                          triggerHaptic('correct');
                          onSelectLevelToPlay(level.levelNumber);
                          onClose();
                        }}
                        className={`px-4 py-2.5 rounded-xl font-black text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-lg ${
                          isCurrent
                            ? 'bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-white shadow-cyan-500/25'
                            : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play Level {level.levelNumber}</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 text-xs font-mono">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Pass Lvl {level.levelNumber - 1}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>* Each level dynamically adjusts stimuli frequency to prevent adaptation</span>
          <button
            onClick={() => {
              triggerHaptic('tap');
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

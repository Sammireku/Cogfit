import React, { useState, useEffect } from 'react';
import {
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  Check,
  Brain,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfileAccount } from '../types/multiuser';
import { COSMETIC_THEMES, CosmeticTheme } from '../utils/themePresets';
import { generateDynamicAiChallenge, GeneratedGameChallenge } from '../services/aiGameService';
import { triggerHaptic } from '../utils/haptics';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface CognitiveChallengeModalProps {
  activeProfile: UserProfileAccount;
  onUpdateProfile: (updatedProfile: UserProfileAccount) => void;
  onClose: () => void;
  initialGameType?: string;
  initialAutoStart?: boolean;
}

export const CognitiveChallengeModal: React.FC<CognitiveChallengeModalProps> = ({
  activeProfile,
  onUpdateProfile,
  onClose,
  initialGameType,
  initialAutoStart = false,
}) => {
  const [activeTab, setActiveTab] = useState<'stake' | 'challenge' | 'store'>('stake');
  const [betStakeBpi, setBetStakeBpi] = useState<number>(50);
  const [selectedGameType, setSelectedGameType] = useState<string>(initialGameType || 'stroop');
  const [storeNotice, setStoreNotice] = useState<string | null>(null);

  const [challengeTask, setChallengeTask] = useState<GeneratedGameChallenge | null>(null);
  const [isLoadingTask, setIsLoadingTask] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [challengeResult, setChallengeResult] = useState<'won' | 'lost' | null>(null);
  const [gemsEarnedThisRound, setGemsEarnedThisRound] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(12);

  useEffect(() => {
    if (initialAutoStart) {
      handleStartChallenge();
    }
  }, [initialAutoStart]);

  const currentGems = activeProfile.neuroCurrency ?? 150;
  const unlockedThemes = activeProfile.unlockedThemes ?? [];

  useEffect(() => {
    if (activeTab !== 'challenge' || challengeResult !== null || !challengeTask) return;

    if (timeLeft <= 0) {
      handleFailChallenge();
      return;
    }

    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [activeTab, timeLeft, challengeResult, challengeTask]);

  const handleStartChallenge = async () => {
    triggerHaptic('tap');
    setIsLoadingTask(true);
    setActiveTab('challenge');
    setChallengeResult(null);
    setSelectedOption(null);
    setTimeLeft(12);

    const task = await generateDynamicAiChallenge(selectedGameType, 8);
    setChallengeTask(task);
    setIsLoadingTask(false);
  };

  const handleOptionClick = (option: string) => {
    if (challengeResult !== null || !challengeTask) return;
    setSelectedOption(option);

    const isCorrect = option === challengeTask.correctAnswer;
    if (isCorrect) {
      handleWinChallenge();
    } else {
      handleFailChallenge();
    }
  };

  const handleWinChallenge = () => {
    triggerHaptic('correct');
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    setChallengeResult('won');

    const gemsWon = betStakeBpi === 20 ? 40 : betStakeBpi === 50 ? 110 : 250;
    setGemsEarnedThisRound(gemsWon);

    const updatedProfile: UserProfileAccount = {
      ...activeProfile,
      bpi: Math.min(1000, activeProfile.bpi + Math.round(betStakeBpi * 0.5)),
      neuroCurrency: currentGems + gemsWon,
    };
    onUpdateProfile(updatedProfile);
  };

  const handleFailChallenge = () => {
    triggerHaptic('error');
    setChallengeResult('lost');

    const updatedProfile: UserProfileAccount = {
      ...activeProfile,
      bpi: Math.max(100, activeProfile.bpi - betStakeBpi),
    };
    onUpdateProfile(updatedProfile);
  };

  const handleBuyCosmeticTheme = (theme: CosmeticTheme) => {
    if (currentGems < theme.costGems) {
      triggerHaptic('error');
      setStoreNotice(`Insufficient Neuro-Currency: you need ${theme.costGems - currentGems} more Gems.`);
      return;
    }

    setStoreNotice(null);
    triggerHaptic('correct');
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });

    const newUnlocked = [...unlockedThemes, theme.id];
    const updatedProfile: UserProfileAccount = {
      ...activeProfile,
      neuroCurrency: currentGems - theme.costGems,
      unlockedThemes: newUnlocked,
      customThemePrefs: {
        ...(activeProfile.customThemePrefs || {
          contrast: 1.0,
          fontScale: 1.0,
          brightnessMode: 'dark',
          cohortPreset: 'adults',
        }),
        activeCosmeticTheme: theme.id,
      },
    };

    onUpdateProfile(updatedProfile);
  };

  const handleBack = () => {
    triggerHaptic('tap');
    if (activeTab === 'challenge' || activeTab === 'store') {
      setActiveTab('stake');
      setStoreNotice(null);
    } else {
      onClose();
    }
  };

  return (
    <ResponsiveModalShell
      isOpen={true}
      onClose={onClose}
      onBack={handleBack}
      onCancel={onClose}
      variant="dark"
      maxWidthClass="max-w-xl"
      title="Cognitive Challenge Mode"
      subtitle="Stake daily BPI points on hard tasks to earn Neuro-Currency"
      icon={
        <div className="p-2 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 text-slate-950 font-black shadow">
          <Zap className="w-5 h-5 fill-slate-950" />
        </div>
      }
    >
      <div className="space-y-4">
        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">💎</span>
            <div>
              <span className="text-[10px] text-slate-400 font-mono uppercase block">Neuro-Currency</span>
              <span className="text-sm font-black text-amber-300 font-mono">{currentGems} Gems</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('stake');
                setStoreNotice(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'stake' || activeTab === 'challenge'
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Challenge Hub
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('store');
                setStoreNotice(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'store'
                  ? 'bg-amber-400 text-slate-950 font-black'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Theme Store
            </button>
          </div>
        </div>

        {activeTab === 'stake' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase font-bold block">
                1. Select BPI Stake Risk Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { stake: 20, reward: 40, label: 'Low Risk' },
                  { stake: 50, reward: 110, label: 'High Risk' },
                  { stake: 100, reward: 250, label: 'Hardcore' },
                ].map((item) => (
                  <button
                    type="button"
                    key={item.stake}
                    onClick={() => {
                      triggerHaptic('tap');
                      setBetStakeBpi(item.stake);
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      betStakeBpi === item.stake
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-black shadow-lg shadow-amber-400/20'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <span className="text-xs block font-bold">{item.label}</span>
                    <span className="text-base font-black font-mono block mt-0.5">{item.stake} BPI</span>
                    <span
                      className={`text-[10px] font-mono font-bold block mt-1 ${
                        betStakeBpi === item.stake ? 'text-slate-900' : 'text-emerald-400'
                      }`}
                    >
                      Wins {item.reward} Gems
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase font-bold block">
                2. Select Cognitive Domain
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'stroop', name: 'Incongruent Stroop', desc: 'Inhibitory Control' },
                  { id: 'nback', name: '2-Back Updating', desc: 'Working Memory' },
                  { id: 'matrixreasoning', name: 'Matrix Deduction', desc: 'Fluid Reasoning' },
                  { id: 'speedmatch', name: 'Velocity Search', desc: 'Processing Speed' },
                ].map((game) => (
                  <button
                    type="button"
                    key={game.id}
                    onClick={() => {
                      triggerHaptic('tap');
                      setSelectedGameType(game.id);
                    }}
                    className={`p-3 rounded-2xl border text-left font-bold transition-all cursor-pointer ${
                      selectedGameType === game.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <span>{game.name}</span>
                    <span
                      className={`text-[10px] font-normal block ${
                        selectedGameType === game.id ? 'text-slate-900 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {game.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartChallenge}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-sm transition-all shadow-xl shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5 fill-slate-950" />
              <span>Launch Staked Challenge ({betStakeBpi} BPI)</span>
            </button>
          </div>
        )}

        {activeTab === 'challenge' && (
          <div className="space-y-4">
            {isLoadingTask ? (
              <div className="p-8 text-center space-y-3 bg-slate-950 rounded-2xl border border-slate-800">
                <Brain className="w-8 h-8 text-amber-400 animate-bounce mx-auto" />
                <p className="text-xs text-amber-300 font-mono">Synthesizing Cognitive Task Challenge...</p>
              </div>
            ) : challengeTask ? (
              <div className="p-4 sm:p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4 relative">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">
                    {challengeTask.source === 'ai_live' ? 'Adaptive Challenge' : 'Curated Challenge'}
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {timeLeft}s Left
                  </span>
                </div>

                <div className="text-center space-y-1 py-1">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">
                    {challengeTask.cognitiveDomain}
                  </span>
                  <h4 className="text-sm sm:text-base font-black text-white">{challengeTask.promptText}</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {challengeTask.options.map((opt) => {
                    const isSelected = selectedOption === opt;
                    return (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => handleOptionClick(opt)}
                        disabled={challengeResult !== null}
                        className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? opt === challengeTask.correctAnswer
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                              : 'bg-rose-500 text-white border-rose-400 font-black'
                            : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {challengeResult === 'won' && (
                  <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                    <h4 className="text-sm font-black text-emerald-300">Challenge Mastered!</h4>
                    <p className="text-xs text-emerald-200">
                      You won <span className="font-bold text-amber-300">+{gemsEarnedThisRound} Gems</span> &amp; +
                      {Math.round(betStakeBpi * 0.5)} BPI!
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('stake')}
                      className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      Play Another Challenge
                    </button>
                  </div>
                )}

                {challengeResult === 'lost' && (
                  <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500 text-center space-y-2">
                    <XCircle className="w-8 h-8 text-rose-400 mx-auto" />
                    <h4 className="text-sm font-black text-rose-300">Challenge Failed</h4>
                    <p className="text-xs text-rose-200">Deducted {betStakeBpi} BPI points. Retry to rebuild!</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('stake')}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Return to Hub
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}

        {activeTab === 'store' && (
          <div className="space-y-3">
            {storeNotice && (
              <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{storeNotice}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono text-slate-400 font-bold uppercase">
                Cosmetic Profile Theme Marketplace
              </span>
              <span className="text-xs text-amber-400 font-bold font-mono">
                {unlockedThemes.length} / {COSMETIC_THEMES.length} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COSMETIC_THEMES.map((theme) => {
                const isUnlocked = unlockedThemes.includes(theme.id);

                return (
                  <div
                    key={theme.id}
                    className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-lg">{theme.badgeEmoji}</span>
                          <h4 className="text-xs font-bold text-white">{theme.name}</h4>
                        </div>
                        {isUnlocked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{theme.description}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-black font-mono text-amber-300">{theme.costGems} Gems</span>

                      {isUnlocked ? (
                        <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-800">
                          Unlocked
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleBuyCosmeticTheme(theme)}
                          className={`px-3 py-1.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                            currentGems < theme.costGems
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          }`}
                        >
                          Unlock
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </ResponsiveModalShell>
  );
};

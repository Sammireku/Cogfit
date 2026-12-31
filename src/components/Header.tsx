import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Check,
  Volume2,
  VolumeX,
  Sliders,
  Activity,
  X,
  Zap,
} from 'lucide-react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { useAuth } from '../context/AuthContext';
import { useBackgroundSync } from '../hooks/useBackgroundSync';
import { triggerHaptic } from '../utils/haptics';

interface HeaderProps {
  activeGame?: string;
  setActiveGame?: (game: any) => void;
  activeAgeBracket: AgeBracketKey;
  setActiveAgeBracket: (bracket: AgeBracketKey) => void;
  onOpenDashboard: () => void;
  currentBPI?: number;
  currentTheme?: 'playful' | 'neumorphic' | 'highcontrast';
  setCurrentTheme?: (theme: 'playful' | 'neumorphic' | 'highcontrast') => void;
  adhdFlowState: boolean;
  setAdhdFlowState: (val: boolean) => void;
  tremorSupport: boolean;
  setTremorSupport: (val: boolean) => void;
  dyscalculiaShapes: boolean;
  setDyscalculiaShapes: (val: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  activeProfilePhoto?: string;
  activeProfileName?: string;
  onOpenMultiUserModal: () => void;
  onOpenChallenge?: () => void;
  onLogoClick?: () => void;
  neuroCurrency?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeAgeBracket,
  setActiveAgeBracket,
  onOpenDashboard,
  currentBPI = 650,
  adhdFlowState,
  setAdhdFlowState,
  tremorSupport,
  setTremorSupport,
  dyscalculiaShapes,
  setDyscalculiaShapes,
  soundEnabled,
  setSoundEnabled,
  activeProfilePhoto,
  activeProfileName = 'Player 1',
  onOpenMultiUserModal,
  onOpenChallenge,
  onLogoClick,
  neuroCurrency,
}) => {
  const { progress } = useAuth();
  const { pendingCount } = useBackgroundSync();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  const effectiveBpi = progress?.brainPerformanceIndex || currentBPI;

  const activeFilterCount =
    (adhdFlowState ? 1 : 0) + (tremorSupport ? 1 : 0) + (dyscalculiaShapes ? 1 : 0);

  // Close open filter container when clicking/tapping anywhere outside on screen
  useEffect(() => {
    if (!isFilterOpen) return;
    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isFilterOpen]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E8E8F0] px-3 sm:px-6 py-2.5 w-full">
      <div className="w-full max-w-7xl mx-auto flex flex-row items-center justify-between gap-3">
        {/* LEFT: Clean Clickable Brand Wordmark -> Returns to Homepage */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setIsFilterOpen(false);
            onLogoClick?.();
          }}
          className="flex items-center gap-2 shrink-0 rounded-xl px-1.5 py-1 -ml-1.5 hover:bg-[#FAF9F5] active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
          aria-label="Go to Cogfit Homepage"
          title="Return to Homepage"
        >
          <img
            src="/cogfit-logo-mark.png"
            alt="Cogfit"
            className="w-9 h-9 object-contain"
          />
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#1E1B4B] whitespace-nowrap shrink-0">
            Cogfit
          </span>
        </button>

        {/* RIGHT: BPI, Filter (Age Bracket + Accessibility), Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsFilterOpen(false);
              onOpenDashboard();
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] rounded-xl text-xs font-bold transition-colors text-[#1E1B4B] cursor-pointer whitespace-nowrap shrink-0"
            title="Open Cognitive Pulse & BPI Dashboard"
          >
            <Activity className="w-3.5 h-3.5 text-[#635BFF]" />
            <span className="tabular-nums font-extrabold text-[#1E1B4B]">
              {Math.round(effectiveBpi)}
            </span>
            <span className="text-[11px] text-[#7C7B99] font-semibold hidden sm:inline">BPI</span>
            {pendingCount > 0 && (
              <span className="text-[10px] font-bold text-[#F97360] tabular-nums">
                ({pendingCount})
              </span>
            )}
          </button>

          {/* Filter Dropdown: Age Bracket + Accessibility + Sound */}
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => {
                triggerHaptic('tap');
                setIsFilterOpen((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isFilterOpen || activeFilterCount > 0
                  ? 'bg-[#EFEBFF] border-[#635BFF]/40 text-[#4C1D95]'
                  : 'bg-[#FAF9F5] hover:bg-[#EFEBFF] border-[#E8E8F0] text-[#1E1B4B]'
              }`}
              title="Age Bracket & Accessibility Filters"
              aria-expanded={isFilterOpen}
              aria-label="Open Filter Options"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#635BFF] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-[#E8E8F0] rounded-2xl shadow-xl shadow-[#1E1B4B]/12 p-4 z-50 space-y-4 text-xs text-[#1E1B4B] max-h-[82vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#E8E8F0] pb-2.5">
                  <span className="text-xs font-extrabold text-[#1E1B4B]">
                    Filter &amp; Accessibility
                  </span>
                  <button
                    onClick={() => setIsFilterOpen(false)}
                    className="p-1 rounded-lg text-[#7C7B99] hover:text-[#1E1B4B] hover:bg-[#FAF9F5] cursor-pointer"
                    aria-label="Close Filter Menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Age Bracket Selector */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-[#7C7B99] uppercase tracking-wider block">
                    Age Bracket
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(Object.keys(AGE_BRACKETS) as AgeBracketKey[]).map((key) => {
                      const cfg = AGE_BRACKETS[key];
                      const isSelected = activeAgeBracket === key;
                      return (
                        <button
                          key={key}
                          onClick={() => {
                            triggerHaptic('selection');
                            setActiveAgeBracket(key);
                            setIsFilterOpen(false);
                          }}
                          className={`px-3 py-2.5 rounded-xl text-left font-bold transition-colors flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#635BFF] text-white shadow-sm'
                              : 'bg-[#FAF9F5] text-[#1E1B4B] hover:bg-[#EFEBFF]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{cfg.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-[10px] font-bold tabular-nums ${
                                isSelected ? 'text-white/85' : 'text-[#7C7B99]'
                              }`}
                            >
                              {cfg.ageBracketKey}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Built-in Accessibility Modes */}
                <div className="space-y-2 border-t border-[#E8E8F0] pt-3">
                  <span className="text-[11px] font-bold text-[#7C7B99] uppercase tracking-wider block">
                    Accessibility
                  </span>

                  <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#EFEBFF]/60 border border-[#E8E8F0] cursor-pointer select-none hover:bg-[#EFEBFF]">
                    <input
                      type="checkbox"
                      checked={adhdFlowState}
                      onChange={(e) => {
                        triggerHaptic('tap');
                        setAdhdFlowState(e.target.checked);
                        setIsFilterOpen(false);
                      }}
                      className="rounded border-[#C7C5E8] text-[#635BFF] cursor-pointer h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-xs block text-[#1E1B4B]">ADHD Flow</span>
                      <span className="text-[10px] text-[#5C5B7A] block">
                        Spotlights active card, softens distractions
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFF2F0]/80 border border-[#E8E8F0] cursor-pointer select-none hover:bg-[#FFF2F0]">
                    <input
                      type="checkbox"
                      checked={tremorSupport}
                      onChange={(e) => {
                        triggerHaptic('tap');
                        setTremorSupport(e.target.checked);
                        setIsFilterOpen(false);
                      }}
                      className="rounded border-[#F4C2BA] text-[#F97360] cursor-pointer h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-xs block text-[#1E1B4B]">Tremor Snap</span>
                      <span className="text-[10px] text-[#5C5B7A] block">
                        Generous padding &amp; forgiving hit zones
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#D1FAE5]/55 border border-[#E8E8F0] cursor-pointer select-none hover:bg-[#D1FAE5]/80">
                    <input
                      type="checkbox"
                      checked={dyscalculiaShapes}
                      onChange={(e) => {
                        triggerHaptic('tap');
                        setDyscalculiaShapes(e.target.checked);
                        setIsFilterOpen(false);
                      }}
                      className="rounded border-[#A7F3D0] text-[#059669] cursor-pointer h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-xs block text-[#1E1B4B]">
                        Dyscalculia Shapes
                      </span>
                      <span className="text-[10px] text-[#5C5B7A] block">
                        Geometric cues alongside numbers &amp; colors
                      </span>
                    </div>
                  </label>
                </div>

                {/* Sound Toggle */}
                <div className="flex items-center justify-between bg-[#FAF9F5] p-2.5 rounded-xl border border-[#E8E8F0]">
                  <div className="flex items-center gap-2">
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-[#059669]" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-[#7C7B99]" />
                    )}
                    <div>
                      <span className="font-bold text-xs text-[#1E1B4B] block">Soundscape</span>
                      <span className="text-[10px] text-[#5C5B7A] block">Audio cues &amp; chimes</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      const targetVal = !soundEnabled;
                      setSoundEnabled(targetVal);
                      try {
                        localStorage.setItem('cogfit_sound_enabled', String(targetVal));
                      } catch {}
                      setIsFilterOpen(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      soundEnabled
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : 'bg-[#E8E8F0] text-[#5C5B7A]'
                    }`}
                  >
                    {soundEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Optional Challenge Shortcut */}
                {onOpenChallenge && (
                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      setIsFilterOpen(false);
                      onOpenChallenge();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#F97360] hover:bg-[#EA614E] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    <span>Open Cognitive Challenge</span>
                    {neuroCurrency !== undefined && (
                      <span className="bg-white/20 px-1.5 py-0.5 rounded-md text-[10px] tabular-nums">
                        {neuroCurrency}
                      </span>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profile Avatar Trigger */}
          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsFilterOpen(false);
              onOpenMultiUserModal();
            }}
            className="flex items-center gap-2 p-1 bg-[#FAF9F5] hover:bg-[#EFEBFF] border border-[#E8E8F0] rounded-xl cursor-pointer transition-colors shrink-0"
            title="Switch profile or update photo"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden bg-[#EFEBFF] shrink-0 flex items-center justify-center">
              {activeProfilePhoto ? (
                <img
                  src={activeProfilePhoto}
                  alt={activeProfileName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="w-4 h-4 text-[#635BFF]" />
              )}
            </div>
            <span className="text-xs font-bold text-[#1E1B4B] hidden lg:inline max-w-[90px] truncate pr-1.5">
              {activeProfileName}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

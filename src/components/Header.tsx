import React, { useState } from 'react';
import {
  Zap,
  Grid,
  ChevronDown,
  User,
  Award,
  Brain,
  Flame,
  Settings,
  Eye,
  Check,
  Volume2,
  VolumeX,
  Users,
  Camera,
  Sliders,
  Activity,
  RefreshCw
} from 'lucide-react';
import { AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { useAuth } from '../context/AuthContext';
import { useBackgroundSync } from '../hooks/useBackgroundSync';
import { triggerHaptic } from '../utils/haptics';

interface HeaderProps {
  activeGame:
    | 'stroop'
    | 'memory'
    | 'nback'
    | 'speedmatch'
    | 'taskswitcher'
    | 'taskmatrix'
    | 'spatialorientation'
    | 'wordsynapse'
    | 'kids'
    | 'coop'
    | 'matrixreasoning'
    | 'spatialgrid'
    | 'symbolsearch'
    | 'strooptask'
    | 'auditorypitch'
    | 'inhibitionimpulse'
    | 'complexpattern';
  setActiveGame: (game: any) => void;
  activeAgeBracket: AgeBracketKey;
  setActiveAgeBracket: (bracket: AgeBracketKey) => void;
  onOpenDashboard: () => void;
  currentBPI?: number;

  // Theme Parameters
  currentTheme: 'playful' | 'neumorphic' | 'highcontrast';
  setCurrentTheme: (theme: 'playful' | 'neumorphic' | 'highcontrast') => void;
  
  // Accessibility Toggles
  adhdFlowState: boolean;
  setAdhdFlowState: (val: boolean) => void;
  tremorSupport: boolean;
  setTremorSupport: (val: boolean) => void;
  dyscalculiaShapes: boolean;
  setDyscalculiaShapes: (val: boolean) => void;

  // Sound preference bindings
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;

  // User Profile Picture & Multi-User Integration
  activeProfilePhoto?: string;
  activeProfileName?: string;
  onOpenMultiUserModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeGame,
  setActiveGame,
  activeAgeBracket,
  setActiveAgeBracket,
  onOpenDashboard,
  currentBPI = 650,
  currentTheme,
  setCurrentTheme,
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
}) => {
  const { user, progress } = useAuth();
  const { isOnline, isSyncing, pendingCount } = useBackgroundSync();
  const [isAgePickerOpen, setIsAgePickerOpen] = useState(false);
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const currentBracketConfig = AGE_BRACKETS[activeAgeBracket] || AGE_BRACKETS['26-55'];
  const effectiveBpi = progress?.brainPerformanceIndex || currentBPI;

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800/80 px-2 sm:px-4 md:px-6 py-2.5 shadow-lg w-full">
      <div className="w-full max-w-7xl mx-auto flex flex-row items-center justify-between gap-2">
        
        {/* LEFT: Brand Logo & Co-Op Indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white font-black text-sm shadow-md tracking-wider">
            C
          </div>
          <span className="text-sm md:text-base font-black tracking-tight text-white hidden sm:block">
            Cogfit
          </span>
        </div>

        {/* CENTER: Game Suite Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsGameMenuOpen(!isGameMenuOpen);
              setIsSettingsOpen(false);
              setIsAgePickerOpen(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-black transition-all text-white shadow cursor-pointer uppercase tracking-wider font-mono"
          >
            <span>🧠 Game Suite</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isGameMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isGameMenuOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-72 sm:w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-3.5 z-50 grid grid-cols-1 gap-2.5 animate-in slide-in-from-top-2 duration-150">
              <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest border-b border-slate-800 pb-1">
                Neuroscientific Cognitive Suite
              </div>

              {/* NEW: Co-Op Parent-Child Game Feature Banner */}
              <button
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveGame('coop');
                  setIsGameMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  activeGame === 'coop'
                    ? 'bg-gradient-to-r from-pink-600 to-indigo-600 text-white border-pink-400 font-bold shadow-md'
                    : 'bg-pink-950/30 hover:bg-pink-950/60 text-pink-200 border-pink-500/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">🤝</span>
                  <div>
                    <span className="text-xs font-black block">Parent &amp; Child Duo Sync</span>
                    <span className="text-[9px] text-pink-300 block">2-Player Same-Screen Co-Op</span>
                  </div>
                </div>
                <span className="text-[9px] font-mono bg-pink-500/30 text-pink-300 px-1.5 py-0.5 rounded uppercase font-bold">
                  NEW
                </span>
              </button>

              {/* Standard Categories */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('stroop'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'stroop' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🎯 Stroop
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('taskswitcher'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'taskswitcher' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🔄 Task Switcher
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('memory'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'memory' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🧠 Memory Grid
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('nback'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'nback' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🌀 Dual N-Back
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('speedmatch'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'speedmatch' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  ⚡ Speed Match
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('taskmatrix'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'taskmatrix' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  📊 Task Matrix
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('spatialorientation'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'spatialorientation' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🧭 3D Rotation
                </button>
                <button
                  onClick={() => { triggerHaptic('selection'); setActiveGame('wordsynapse'); setIsGameMenuOpen(false); }}
                  className={`p-1.5 text-left rounded-lg text-[11px] font-bold transition-all ${
                    activeGame === 'wordsynapse' ? 'bg-blue-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  💬 Word Synapse
                </button>
              </div>

              {/* Kids Zone Link */}
              <button
                onClick={() => { triggerHaptic('selection'); setActiveGame('kids'); setIsGameMenuOpen(false); }}
                className="w-full py-1.5 bg-pink-600/30 hover:bg-pink-600/50 text-pink-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <span>🌈 Kids Zone Gym</span>
              </button>
            </div>
          )}
        </div>

        {/* RIGHT: UI Options, Accessibility Controls & User Profile Photo Upload */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* BPI & Background Sync Quick Button */}
          <button
            onClick={() => {
              triggerHaptic('tap');
              onOpenDashboard();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-xs font-bold transition-all text-white cursor-pointer shadow"
            title="Open Cognitive Pulse & BPI Dashboard"
          >
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono text-cyan-300 font-black">{Math.round(effectiveBpi)}</span>
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">BPI</span>
            {pendingCount > 0 && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            )}
          </button>

          {/* UI Skins & Accessibility Quick Controls Button */}
          <div className="relative">
            <button
              onClick={() => {
                triggerHaptic('tap');
                setIsSettingsOpen(!isSettingsOpen);
                setIsGameMenuOpen(false);
                setIsAgePickerOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold transition-all text-white cursor-pointer shadow"
              title="UI Options & ADHD Controls"
            >
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline text-[11px]">Options</span>
            </button>

            {/* Direct Settings & Accessibility Modal Dropdown */}
            {isSettingsOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 space-y-4 text-xs text-white animate-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">
                    🎨 UI Themes &amp; Accessibility
                  </span>
                  <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-white text-xs">
                    ✕
                  </button>
                </div>

                {/* 1. UI SKINS */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">UI Theme Skin</span>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setCurrentTheme('playful');
                      }}
                      className={`p-2 rounded-xl text-left font-bold transition-all flex items-center justify-between cursor-pointer ${
                        currentTheme === 'playful' ? 'bg-pink-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <span>👦 Playful (Kids 5-11)</span>
                      {currentTheme === 'playful' && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setCurrentTheme('neumorphic');
                      }}
                      className={`p-2 rounded-xl text-left font-bold transition-all flex items-center justify-between cursor-pointer ${
                        currentTheme === 'neumorphic' ? 'bg-cyan-600 text-white' : 'bg-slate-950 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <span>💻 Neumorphic (Adults 12-55)</span>
                      {currentTheme === 'neumorphic' && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <button
                      onClick={() => {
                        triggerHaptic('tap');
                        setCurrentTheme('highcontrast');
                      }}
                      className={`p-2 rounded-xl text-left font-bold transition-all flex items-center justify-between cursor-pointer ${
                        currentTheme === 'highcontrast' ? 'bg-yellow-400 text-black' : 'bg-slate-950 text-slate-300 hover:bg-slate-850'
                      }`}
                    >
                      <span>👓 High-Contrast (Seniors 56+)</span>
                      {currentTheme === 'highcontrast' && <Check className="w-4 h-4 text-black" />}
                    </button>
                  </div>
                </div>

                {/* 2. ACCESSIBILITY CHECKBOXES */}
                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <span className="text-[10px] font-mono text-pink-400 uppercase font-bold tracking-wider block">
                    Neuro-Divergent Modifiers
                  </span>

                  <label className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-950 border border-slate-850 cursor-pointer select-none hover:bg-slate-850">
                    <input
                      type="checkbox"
                      checked={adhdFlowState}
                      onChange={(e) => {
                        triggerHaptic('tap');
                        setAdhdFlowState(e.target.checked);
                      }}
                      className="rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-0 cursor-pointer h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-[11px] block">⏳ ADHD Flow Mode</span>
                      <span className="text-[9px] text-slate-400 block">Removes flashing countdown timers</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-950 border border-slate-850 cursor-pointer select-none hover:bg-slate-850">
                    <input
                      type="checkbox"
                      checked={tremorSupport}
                      onChange={(e) => {
                        triggerHaptic('tap');
                        setTremorSupport(e.target.checked);
                      }}
                      className="rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-0 cursor-pointer h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-[11px] block">🧲 Motor Tremor Snap</span>
                      <span className="text-[9px] text-slate-400 block">Wider magnetic tap targets</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-950 border border-slate-850 cursor-pointer select-none hover:bg-slate-850">
                    <input
                      type="checkbox"
                      checked={dyscalculiaShapes}
                      onChange={(e) => {
                        triggerHaptic('tap');
                        setDyscalculiaShapes(e.target.checked);
                      }}
                      className="rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-0 cursor-pointer h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-[11px] block">🧩 Dyscalculia Shapes</span>
                      <span className="text-[9px] text-slate-400 block">Replaces numbers with shapes</span>
                    </div>
                  </label>
                </div>

                {/* 3. SOUND TOGGLE */}
                <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                  <div className="flex items-center gap-2">
                    {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                    <div>
                      <span className="font-bold text-[11px] text-slate-200 block">Soundscape</span>
                      <span className="text-[9px] text-slate-400 block">Binaural brain waves</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      triggerHaptic('tap');
                      const targetVal = !soundEnabled;
                      setSoundEnabled(targetVal);
                      localStorage.setItem('cogfit_sound_enabled', String(targetVal));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold transition-all border cursor-pointer uppercase ${
                      soundEnabled
                        ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white shadow'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {soundEnabled ? 'ON 🔊' : 'OFF 🔇'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Age Cohort Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => {
                triggerHaptic('tap');
                setIsAgePickerOpen(!isAgePickerOpen);
                setIsSettingsOpen(false);
                setIsGameMenuOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold transition-all text-white cursor-pointer shadow"
              title={`Active Cohort: ${currentBracketConfig.name}`}
            >
              <span className="text-xs">{currentBracketConfig.primaryColor ? '👶' : '👤'}</span>
              <span className="hidden md:inline text-[11px]">{currentBracketConfig.name}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isAgePickerOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 space-y-1 text-xs text-white animate-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[10px] font-mono text-slate-400 font-bold uppercase border-b border-slate-800">
                  Select Age Cohort
                </div>
                {(Object.keys(AGE_BRACKETS) as AgeBracketKey[]).map((key) => {
                  const cfg = AGE_BRACKETS[key];
                  const isSelected = activeAgeBracket === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        triggerHaptic('selection');
                        setActiveAgeBracket(key);
                        setIsAgePickerOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                        isSelected ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="font-bold">{cfg.name}</span>
                      <span className="text-[10px] font-mono opacity-80">{cfg.ageBracketKey}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* USER PROFILE PICTURE (Replaces static initials icon, allows upload & multi-user switch) */}
          <button
            onClick={() => {
              triggerHaptic('tap');
              onOpenMultiUserModal();
            }}
            className="flex items-center gap-2 p-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl cursor-pointer hover:border-indigo-500/50 transition-all shadow shrink-0"
            title="User Profile Photo & Switch Accounts"
          >
            {/* Display actual uploaded profile picture */}
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden border border-indigo-400/40 bg-slate-900 shrink-0 flex items-center justify-center">
              {activeProfilePhoto ? (
                <img
                  src={activeProfilePhoto}
                  alt={activeProfileName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-slate-300" />
              )}
            </div>
            <span className="text-[11px] font-bold text-white hidden lg:inline max-w-[80px] truncate pr-1">
              {activeProfileName}
            </span>
          </button>

        </div>
      </div>
    </header>
  );
};

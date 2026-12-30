import React, { useState } from 'react';
import {
  Sliders,
  Sun,
  Moon,
  Eye,
  Type,
  Check,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Palette
} from 'lucide-react';
import { UserProfileAccount, CustomThemePreferences } from '../types/multiuser';
import { resolveCohort, resolveThemePreset, RoleCohort, COSMETIC_THEMES } from '../utils/themePresets';
import { triggerHaptic } from '../utils/haptics';

interface ThemeSettingsPanelProps {
  activeProfile: UserProfileAccount;
  onUpdateProfile: (updatedProfile: UserProfileAccount) => void;
  onClose?: () => void;
}

export const ThemeSettingsPanel: React.FC<ThemeSettingsPanelProps> = ({
  activeProfile,
  onUpdateProfile,
  onClose,
}) => {
  const currentPrefs: CustomThemePreferences = activeProfile.customThemePrefs || {
    contrast: 1.0,
    fontScale: 1.0,
    brightnessMode: 'dark',
    cohortPreset: resolveCohort(activeProfile),
    activeCosmeticTheme: undefined,
  };

  const [contrast, setContrast] = useState<number>(currentPrefs.contrast);
  const [fontScale, setFontScale] = useState<number>(currentPrefs.fontScale);
  const [brightnessMode, setBrightnessMode] = useState<'light' | 'dark' | 'auto'>(
    currentPrefs.brightnessMode || 'dark'
  );
  const [cohortPreset, setCohortPreset] = useState<RoleCohort>(
    currentPrefs.cohortPreset || resolveCohort(activeProfile)
  );
  const [activeCosmeticTheme, setActiveCosmeticTheme] = useState<string | undefined>(
    currentPrefs.activeCosmeticTheme
  );

  const [saveSuccessToast, setSaveSuccessToast] = useState(false);

  const activePreset = resolveThemePreset(activeProfile, {
    contrast,
    fontScale,
    brightnessMode,
    cohortPreset,
  });

  const handleSavePreferences = () => {
    triggerHaptic('correct');
    const updatedPrefs: CustomThemePreferences = {
      contrast,
      fontScale,
      brightnessMode,
      cohortPreset,
      activeCosmeticTheme,
    };

    const updatedProfile: UserProfileAccount = {
      ...activeProfile,
      customThemePrefs: updatedPrefs,
    };

    onUpdateProfile(updatedProfile);
    setSaveSuccessToast(true);
    setTimeout(() => setSaveSuccessToast(false), 3000);
  };

  const handleResetDefaults = () => {
    triggerHaptic('tap');
    const defaultCohort = resolveCohort(activeProfile);
    setContrast(1.0);
    setFontScale(1.0);
    setBrightnessMode('dark');
    setCohortPreset(defaultCohort);
    setActiveCosmeticTheme(undefined);
  };

  const unlockedThemes = activeProfile.unlockedThemes || [];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 text-white space-y-6 shadow-2xl relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/20">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
              Theme &amp; Accessibility Settings
            </h3>
            <p className="text-xs text-slate-400">
              Personalized color contrast, typography scale, and brightness overrides for{' '}
              <span className="text-cyan-300 font-bold">{activeProfile.name}</span>
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            ✕
          </button>
        )}
      </div>

      {/* 1. BRIGHTNESS MODE TOGGLE */}
      <div className="space-y-2">
        <label className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider block flex items-center gap-1.5">
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          <span>Appearance Mode</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setBrightnessMode('light');
            }}
            className={`p-3 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              brightnessMode === 'light'
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/20 font-black'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-500" />
            <span>Light Mode (Daylight)</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              setBrightnessMode('dark');
            }}
            className={`p-3 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              brightnessMode === 'dark'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/20 font-black'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
            }`}
          >
            <Moon className="w-4 h-4 text-cyan-400" />
            <span>Dark Mode (Obsidian)</span>
          </button>
        </div>
      </div>

      {/* 2. COHORT PALETTE PRESETS */}
      <div className="space-y-2">
        <label className="text-xs font-mono text-purple-400 font-bold uppercase tracking-wider block flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5 text-purple-400" />
          <span>Role Cohort Palette</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <button
            onClick={() => {
              triggerHaptic('tap');
              setCohortPreset('kids');
            }}
            className={`p-3 rounded-2xl border text-left font-bold transition-all cursor-pointer ${
              cohortPreset === 'kids'
                ? 'bg-teal-500 text-white border-teal-400 shadow-lg shadow-teal-500/20'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>👦 Kids Explorer</span>
              {cohortPreset === 'kids' && <Check className="w-4 h-4" />}
            </div>
            <span className="text-[10px] opacity-80 font-normal block mt-1">
              Warm Sunburst &amp; Meadow Mint
            </span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              setCohortPreset('adults');
            }}
            className={`p-3 rounded-2xl border text-left font-bold transition-all cursor-pointer ${
              cohortPreset === 'adults'
                ? 'bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-500/20'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>💻 Adult Neuro-Lab</span>
              {cohortPreset === 'adults' && <Check className="w-4 h-4" />}
            </div>
            <span className="text-[10px] opacity-80 font-normal block mt-1">
              Swiss Clinical &amp; Cyber Cyan
            </span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              setCohortPreset('seniors');
            }}
            className={`p-3 rounded-2xl border text-left font-bold transition-all cursor-pointer ${
              cohortPreset === 'seniors'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>🌿 Senior Clarity</span>
              {cohortPreset === 'seniors' && <Check className="w-4 h-4" />}
            </div>
            <span className="text-[10px] opacity-80 font-normal block mt-1">
              Anti-Glare Sage &amp; Royal Navy
            </span>
          </button>
        </div>
      </div>

      {/* 3. COLOR CONTRAST ADJUSTMENT */}
      <div className="space-y-2.5 bg-slate-950 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>Color Contrast Multiplier</span>
          </label>
          <span className="text-xs font-mono font-bold text-emerald-300">
            {contrast === 1.0 ? '1.0x (Standard)' : contrast === 1.25 ? '1.25x (High)' : '1.50x (Ultra AAA)'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { val: 1.0, label: '1.0x Standard' },
            { val: 1.25, label: '1.25x High' },
            { val: 1.5, label: '1.50x Ultra AAA' },
          ].map((item) => (
            <button
              key={item.val}
              onClick={() => {
                triggerHaptic('tap');
                setContrast(item.val);
              }}
              className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                contrast === item.val
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black shadow'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. FONT SCALE ADJUSTMENT */}
      <div className="space-y-2.5 bg-slate-950 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-mono text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-blue-400" />
            <span>Typography Font Scale</span>
          </label>
          <span className="text-xs font-mono font-bold text-blue-300">
            {Math.round(fontScale * 100)}% ({activePreset.baseFontSizePx * fontScale}px)
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { val: 1.0, label: '100% Normal' },
            { val: 1.15, label: '115% Large' },
            { val: 1.3, label: '130% Extra Large' },
          ].map((item) => (
            <button
              key={item.val}
              onClick={() => {
                triggerHaptic('tap');
                setFontScale(item.val);
              }}
              className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                fontScale === item.val
                  ? 'bg-blue-600 text-white border-blue-400 font-black shadow'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5. COSMETIC UNLOCKED THEMES */}
      {unlockedThemes.length > 0 && (
        <div className="space-y-2 bg-slate-950 p-4 rounded-2xl border border-slate-800">
          <label className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider block flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Unlocked Neuro-Cosmetic Themes</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() => {
                triggerHaptic('tap');
                setActiveCosmeticTheme(undefined);
              }}
              className={`p-2.5 rounded-xl border text-xs text-left font-bold transition-all cursor-pointer ${
                activeCosmeticTheme === undefined
                  ? 'bg-slate-800 text-white border-slate-600'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Default Cohort Styling
            </button>

            {COSMETIC_THEMES.filter((t) => unlockedThemes.includes(t.id)).map((theme) => (
              <button
                key={theme.id}
                onClick={() => {
                  triggerHaptic('tap');
                  setActiveCosmeticTheme(theme.id);
                }}
                className={`p-2.5 rounded-xl border text-xs text-left font-bold transition-all flex items-center justify-between cursor-pointer ${
                  activeCosmeticTheme === theme.id
                    ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white border-cyan-400 shadow-lg'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span>{theme.badgeEmoji}</span>
                  <span>{theme.name}</span>
                </div>
                {activeCosmeticTheme === theme.id && <Check className="w-4 h-4 text-white" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* LIVE SWATCH PREVIEW */}
      <div className="p-3.5 rounded-2xl border bg-slate-950 border-slate-800 space-y-1.5">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
          Live Palette Preview
        </span>
        <div className={`p-3 rounded-xl border transition-all ${activePreset.pageBgClass} ${activePreset.cardBorderClass}`}>
          <div className={`p-2.5 rounded-lg border ${activePreset.cardBgClass} ${activePreset.cardBorderClass} space-y-1`}>
            <span className={`text-xs block ${activePreset.textPrimaryClass}`}>
              Sample Cognitive Task Heading ({Math.round(activePreset.baseFontSizePx * fontScale)}px)
            </span>
            <span className={`text-[10px] block ${activePreset.textSecondaryClass}`}>
              Contrast multiplier: {contrast}x · {activePreset.name}
            </span>
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-4">
        <button
          onClick={handleResetDefaults}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>

        <div className="flex items-center gap-2">
          {saveSuccessToast && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 animate-in fade-in">
              <ShieldCheck className="w-3.5 h-3.5" /> Saved!
            </span>
          )}
          <button
            onClick={handleSavePreferences}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

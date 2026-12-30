import { CustomThemePreferences, UserProfileAccount } from '../types/multiuser';

export type RoleCohort = 'kids' | 'adults' | 'seniors';

export interface ThemePresetDetails {
  id: string;
  name: string;
  cohort: RoleCohort;
  mode: 'light' | 'dark';
  fontFamily: string;
  baseFontSizePx: number;
  borderRadius: string;
  pageBgClass: string;
  cardBgClass: string;
  cardBorderClass: string;
  textPrimaryClass: string;
  textSecondaryClass: string;
  textMutedClass: string;
  accentPrimaryClass: string;
  accentSecondaryClass: string;
  headerBgClass: string;
  glowColorHex: string;
  styleOverrides: {
    filter?: string;
    fontSize?: string;
    transform?: string;
  };
}

export interface CosmeticTheme {
  id: string;
  name: string;
  description: string;
  costGems: number;
  badgeEmoji: string;
  glowColor: string;
  bannerGradient: string;
}

export const COSMETIC_THEMES: CosmeticTheme[] = [
  {
    id: 'cyber_synapse',
    name: 'Cyber Synapse Aura',
    description: 'Electric cyan and neon magenta high-frequency neural glow.',
    costGems: 150,
    badgeEmoji: '⚡',
    glowColor: '#00F5FF',
    bannerGradient: 'from-cyan-500 via-indigo-600 to-fuchsia-600',
  },
  {
    id: 'golden_zen',
    name: 'Golden Zen Monarch',
    description: 'Imperial royal gold with warm amber mindfulness reflections.',
    costGems: 200,
    badgeEmoji: '👑',
    glowColor: '#F59E0B',
    bannerGradient: 'from-amber-400 via-amber-600 to-yellow-700',
  },
  {
    id: 'retro_arcade',
    name: 'Retro 8-Bit Arcade',
    description: 'Neon lime green and synthwave violet matrix grid.',
    costGems: 100,
    badgeEmoji: '🕹️',
    glowColor: '#10B981',
    bannerGradient: 'from-emerald-400 via-teal-600 to-purple-600',
  },
  {
    id: 'cosmic_nebula',
    name: 'Cosmic Starlight Nebula',
    description: 'Deep space purple with milky way starlight particles.',
    costGems: 250,
    badgeEmoji: '🌌',
    glowColor: '#C084FC',
    bannerGradient: 'from-purple-600 via-fuchsia-600 to-blue-600',
  },
];

export const ROLE_PRESETS: Record<`${RoleCohort}-${'light' | 'dark'}`, ThemePresetDetails> = {
  // KIDS: Sunburst Sunshine & Galaxy Orbit
  'kids-light': {
    id: 'kids-light',
    name: 'Kids Sunshine (Light)',
    cohort: 'kids',
    mode: 'light',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 16,
    borderRadius: '1.25rem',
    pageBgClass: 'bg-[#FFFDF2] text-slate-800',
    cardBgClass: 'bg-white shadow-md shadow-amber-100/60',
    cardBorderClass: 'border-amber-200',
    textPrimaryClass: 'text-slate-900 font-bold',
    textSecondaryClass: 'text-slate-600 font-medium',
    textMutedClass: 'text-amber-800/70 font-mono',
    accentPrimaryClass: 'bg-teal-500 hover:bg-teal-400 text-white shadow-md shadow-teal-500/20',
    accentSecondaryClass: 'bg-orange-500 hover:bg-orange-400 text-white',
    headerBgClass: 'bg-white/95 border-b border-amber-200',
    glowColorHex: '#0D9488',
    styleOverrides: {},
  },
  'kids-dark': {
    id: 'kids-dark',
    name: 'Kids Galaxy (Dark)',
    cohort: 'kids',
    mode: 'dark',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 16,
    borderRadius: '1.25rem',
    pageBgClass: 'bg-[#0B1329] text-slate-100',
    cardBgClass: 'bg-[#13203C] shadow-lg shadow-cyan-950/40',
    cardBorderClass: 'border-cyan-800/50',
    textPrimaryClass: 'text-white font-bold',
    textSecondaryClass: 'text-cyan-200/80 font-medium',
    textMutedClass: 'text-cyan-400/60 font-mono',
    accentPrimaryClass: 'bg-teal-500 hover:bg-teal-400 text-white shadow-md shadow-teal-500/30',
    accentSecondaryClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold',
    headerBgClass: 'bg-[#0B1329]/95 border-b border-cyan-900/50',
    glowColorHex: '#14B8A6',
    styleOverrides: {},
  },

  // ADULTS: Swiss Neuro Lab & Obsidian Cyber
  'adults-light': {
    id: 'adults-light',
    name: 'Swiss Clinical (Light)',
    cohort: 'adults',
    mode: 'light',
    fontFamily: "'Inter', system-ui, sans-serif",
    baseFontSizePx: 15,
    borderRadius: '1rem',
    pageBgClass: 'bg-[#F8FAFC] text-slate-900',
    cardBgClass: 'bg-white shadow-sm',
    cardBorderClass: 'border-slate-200',
    textPrimaryClass: 'text-slate-900 font-bold',
    textSecondaryClass: 'text-slate-600 font-medium',
    textMutedClass: 'text-slate-400 font-mono',
    accentPrimaryClass: 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20',
    accentSecondaryClass: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    headerBgClass: 'bg-white/95 border-b border-slate-200',
    glowColorHex: '#2563EB',
    styleOverrides: {},
  },
  'adults-dark': {
    id: 'adults-dark',
    name: 'Obsidian Cyber (Dark)',
    cohort: 'adults',
    mode: 'dark',
    fontFamily: "'Inter', system-ui, sans-serif",
    baseFontSizePx: 15,
    borderRadius: '1rem',
    pageBgClass: 'bg-[#090D16] text-[#F8FAFC]',
    cardBgClass: 'bg-slate-900/85 backdrop-blur-md shadow-2xl',
    cardBorderClass: 'border-slate-800/80',
    textPrimaryClass: 'text-white font-bold',
    textSecondaryClass: 'text-slate-300 font-medium',
    textMutedClass: 'text-cyan-400/60 font-mono',
    accentPrimaryClass: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md shadow-cyan-500/25',
    accentSecondaryClass: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    headerBgClass: 'bg-slate-900/95 border-b border-slate-800/80',
    glowColorHex: '#00F5FF',
    styleOverrides: {},
  },

  // SENIORS: Anti-Glare Alabaster Linen & Deep Ocean Contrast
  'seniors-light': {
    id: 'seniors-light',
    name: 'Anti-Glare Linen (Light)',
    cohort: 'seniors',
    mode: 'light',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 18,
    borderRadius: '1rem',
    pageBgClass: 'bg-[#FAF7F2] text-[#1C1917]',
    cardBgClass: 'bg-white shadow-md border-2',
    cardBorderClass: 'border-stone-300',
    textPrimaryClass: 'text-[#1C1917] font-extrabold',
    textSecondaryClass: 'text-stone-700 font-semibold',
    textMutedClass: 'text-stone-500 font-mono font-bold',
    accentPrimaryClass: 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-700/20',
    accentSecondaryClass: 'bg-blue-800 hover:bg-blue-700 text-white',
    headerBgClass: 'bg-[#FAF7F2]/95 border-b-2 border-stone-300',
    glowColorHex: '#047857',
    styleOverrides: {},
  },
  'seniors-dark': {
    id: 'seniors-dark',
    name: 'Deep Ocean Navy (Dark)',
    cohort: 'seniors',
    mode: 'dark',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 18,
    borderRadius: '1rem',
    pageBgClass: 'bg-[#0A1120] text-slate-100',
    cardBgClass: 'bg-[#111C33] shadow-xl border-2',
    cardBorderClass: 'border-slate-700',
    textPrimaryClass: 'text-white font-extrabold',
    textSecondaryClass: 'text-slate-200 font-semibold',
    textMutedClass: 'text-emerald-300 font-mono font-bold',
    accentPrimaryClass: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black shadow-lg shadow-emerald-500/30',
    accentSecondaryClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-black',
    headerBgClass: 'bg-[#0A1120]/95 border-b-2 border-slate-700',
    glowColorHex: '#10B981',
    styleOverrides: {},
  },
};

// Fallback helper to derive cohort from profile or age bracket
export function resolveCohort(profile?: UserProfileAccount | null): RoleCohort {
  if (!profile) return 'adults';
  if (profile.role === 'child' || profile.ageBracket === '5-11') return 'kids';
  if (profile.role === 'senior' || profile.ageBracket === '56+') return 'seniors';
  return 'adults';
}

// Fallback helper to resolve custom theme preferences with safe defaults
export function resolveThemePreset(
  profile?: UserProfileAccount | null,
  overridePrefs?: Partial<CustomThemePreferences>
): ThemePresetDetails {
  const cohort = overridePrefs?.cohortPreset || profile?.customThemePrefs?.cohortPreset || resolveCohort(profile);
  const mode = overridePrefs?.brightnessMode === 'light' ? 'light' : 'dark';
  
  const key: `${RoleCohort}-${'light' | 'dark'}` = `${cohort}-${mode}`;
  const basePreset = ROLE_PRESETS[key] || ROLE_PRESETS['adults-dark'];

  const contrast = overridePrefs?.contrast ?? profile?.customThemePrefs?.contrast ?? 1.0;
  const fontScale = overridePrefs?.fontScale ?? profile?.customThemePrefs?.fontScale ?? 1.0;

  // Build style overrides for contrast multiplier and font scale
  const styleOverrides: React.CSSProperties = {
    fontFamily: basePreset.fontFamily,
    fontSize: `${Math.round(basePreset.baseFontSizePx * fontScale)}px`,
    filter: contrast > 1.0 ? `contrast(${contrast})` : undefined,
  };

  return {
    ...basePreset,
    styleOverrides: styleOverrides as any,
  };
}

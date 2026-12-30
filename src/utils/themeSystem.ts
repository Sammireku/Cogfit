export type ThemeMode = 'light' | 'dark';
export type CohortTheme = 'kids' | 'seniors' | 'adults';

export interface ThemeConfig {
  cohort: CohortTheme;
  mode: ThemeMode;
  name: string;
  badge: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentPrimary: string;
  accentSecondary: string;
  headerBg: string;
  headerBorder: string;
  bottomNavBg: string;
  bottomNavBorder: string;
  accentGlow: string;
}

export const THEME_CONFIGS: Record<`${CohortTheme}-${ThemeMode}`, ThemeConfig> = {
  // KIDS THEMES: Cheerful, friendly, exploratory (Sunburst, Meadow Green, Sky)
  'kids-light': {
    cohort: 'kids',
    mode: 'light',
    name: 'Kids Explorer (Light)',
    badge: '☀️ Sunshine Playground',
    pageBg: 'bg-[#FFFDF5] text-slate-800',
    cardBg: 'bg-white shadow-md shadow-amber-100/60',
    cardBorder: 'border-amber-200',
    textPrimary: 'text-slate-900 font-bold',
    textSecondary: 'text-slate-600',
    textMuted: 'text-amber-800/60 font-mono',
    accentPrimary: 'bg-teal-500 hover:bg-teal-400 text-white',
    accentSecondary: 'bg-orange-500 hover:bg-orange-400 text-white',
    headerBg: 'bg-white/95 border-b border-amber-200',
    headerBorder: 'border-amber-200',
    bottomNavBg: 'bg-white/95 border-amber-200',
    bottomNavBorder: 'border-amber-200',
    accentGlow: '#0D9488',
  },
  'kids-dark': {
    cohort: 'kids',
    mode: 'dark',
    name: 'Kids Galaxy (Dark)',
    badge: '🚀 Starlight Orbit',
    pageBg: 'bg-[#0B1329] text-slate-100',
    cardBg: 'bg-[#13203C] shadow-lg shadow-cyan-950/40',
    cardBorder: 'border-cyan-800/50',
    textPrimary: 'text-white font-bold',
    textSecondary: 'text-cyan-200/80',
    textMuted: 'text-cyan-400/60 font-mono',
    accentPrimary: 'bg-teal-500 hover:bg-teal-400 text-white',
    accentSecondary: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
    headerBg: 'bg-[#0B1329]/95 border-b border-cyan-900/50',
    headerBorder: 'border-cyan-900/50',
    bottomNavBg: 'bg-[#0B1329]/95 border-cyan-900/50',
    bottomNavBorder: 'border-cyan-900/50',
    accentGlow: '#14B8A6',
  },

  // SENIORS THEMES: High-contrast, glare-free, dignified, sage & royal sapphire
  'seniors-light': {
    cohort: 'seniors',
    mode: 'light',
    name: 'Senior Clarity (Light)',
    badge: '🌿 Anti-Glare Linen',
    pageBg: 'bg-[#F9F7F2] text-[#1C1917]',
    cardBg: 'bg-white shadow-md',
    cardBorder: 'border-stone-300',
    textPrimary: 'text-[#1C1917] font-extrabold',
    textSecondary: 'text-stone-700 font-medium',
    textMuted: 'text-stone-500 font-mono',
    accentPrimary: 'bg-emerald-700 hover:bg-emerald-600 text-white',
    accentSecondary: 'bg-blue-800 hover:bg-blue-700 text-white',
    headerBg: 'bg-[#F9F7F2]/95 border-b border-stone-300',
    headerBorder: 'border-stone-300',
    bottomNavBg: 'bg-[#F9F7F2]/95 border-stone-300',
    bottomNavBorder: 'border-stone-300',
    accentGlow: '#047857',
  },
  'seniors-dark': {
    cohort: 'seniors',
    mode: 'dark',
    name: 'Senior Navy (Dark)',
    badge: '⚓ Deep Ocean Contrast',
    pageBg: 'bg-[#0A1120] text-slate-100',
    cardBg: 'bg-[#111C33] shadow-xl',
    cardBorder: 'border-slate-700',
    textPrimary: 'text-white font-extrabold',
    textSecondary: 'text-slate-300 font-medium',
    textMuted: 'text-emerald-300/80 font-mono',
    accentPrimary: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold',
    accentSecondary: 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold',
    headerBg: 'bg-[#0A1120]/95 border-b border-slate-700',
    headerBorder: 'border-slate-700',
    bottomNavBg: 'bg-[#0A1120]/95 border-slate-700',
    bottomNavBorder: 'border-slate-700',
    accentGlow: '#10B981',
  },

  // ADULTS THEMES: Swiss Clinical Neuro-Lab (Obsidian vs Daylight Clinical)
  'adults-light': {
    cohort: 'adults',
    mode: 'light',
    name: 'Clinical Lab (Light)',
    badge: '🔬 Swiss Neuro Lab',
    pageBg: 'bg-[#F8FAFC] text-slate-900',
    cardBg: 'bg-white shadow-sm',
    cardBorder: 'border-slate-200',
    textPrimary: 'text-slate-900 font-bold',
    textSecondary: 'text-slate-600',
    textMuted: 'text-slate-400 font-mono',
    accentPrimary: 'bg-blue-600 hover:bg-blue-500 text-white',
    accentSecondary: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    headerBg: 'bg-white/95 border-b border-slate-200',
    headerBorder: 'border-slate-200',
    bottomNavBg: 'bg-white/95 border-slate-200',
    bottomNavBorder: 'border-slate-200',
    accentGlow: '#2563EB',
  },
  'adults-dark': {
    cohort: 'adults',
    mode: 'dark',
    name: 'Obsidian Neuro (Dark)',
    badge: '⚡ Cyber Synapse',
    pageBg: 'bg-[#090D16] text-[#F8FAFC]',
    cardBg: 'bg-slate-900/85 backdrop-blur-md shadow-2xl',
    cardBorder: 'border-slate-800/80',
    textPrimary: 'text-white font-bold',
    textSecondary: 'text-slate-300',
    textMuted: 'text-cyan-400/60 font-mono',
    accentPrimary: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold',
    accentSecondary: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    headerBg: 'bg-slate-900/95 border-b border-slate-800/80',
    headerBorder: 'border-slate-800/80',
    bottomNavBg: 'bg-slate-900/95 border-slate-800/80',
    bottomNavBorder: 'border-slate-800/80',
    accentGlow: '#00F5FF',
  },
};

export function getThemeConfig(cohort: CohortTheme, mode: ThemeMode): ThemeConfig {
  const key: `${CohortTheme}-${ThemeMode}` = `${cohort}-${mode}`;
  return THEME_CONFIGS[key] || THEME_CONFIGS['adults-dark'];
}

// Map age bracket to default cohort
export function ageBracketToCohort(bracketKey?: string, role?: string): CohortTheme {
  if (role === 'child' || bracketKey === '5-11') return 'kids';
  if (role === 'senior' || bracketKey === '56-80+' || bracketKey === '70+') return 'seniors';
  return 'adults';
}

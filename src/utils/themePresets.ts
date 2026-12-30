import React from 'react';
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
  styleOverrides: React.CSSProperties;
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
    name: 'Violet Pulse Aura',
    description: 'Signature electric violet and midnight indigo focus glow.',
    costGems: 150,
    badgeEmoji: '⚡',
    glowColor: '#635BFF',
    bannerGradient: 'from-[#635BFF] via-[#4F46E5] to-[#1E1B4B]',
  },
  {
    id: 'golden_zen',
    name: 'Sunlight Buttercream',
    description: 'Warm amber sunshine with joyful coral highlights.',
    costGems: 200,
    badgeEmoji: '☀️',
    glowColor: '#F59E0B',
    bannerGradient: 'from-[#FDE68A] via-[#F59E0B] to-[#F97360]',
  },
  {
    id: 'retro_arcade',
    name: 'Fresh Mint Flow',
    description: 'Calm emerald mint paired with crisp indigo contrast.',
    costGems: 100,
    badgeEmoji: '🌿',
    glowColor: '#10B981',
    bannerGradient: 'from-[#34D399] via-[#10B981] to-[#065F46]',
  },
  {
    id: 'cosmic_nebula',
    name: 'Midnight Coral',
    description: 'Deep midnight indigo canvas accented by warm coral energy.',
    costGems: 250,
    badgeEmoji: '🌌',
    glowColor: '#F97360',
    bannerGradient: 'from-[#1E1B4B] via-[#4338CA] to-[#F97360]',
  },
];

export const ROLE_PRESETS: Record<`${RoleCohort}-${'light' | 'dark'}`, ThemePresetDetails> = {
  // KIDS (6–12): Playful pacing & joyful buttercream/coral tones
  'kids-light': {
    id: 'kids-light',
    name: 'Kids Joyful (Light)',
    cohort: 'kids',
    mode: 'light',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 16,
    borderRadius: '1.5rem',
    pageBgClass: 'bg-[#FAF9F5] text-[#1E1B4B]',
    cardBgClass: 'bg-white shadow-sm shadow-amber-900/5',
    cardBorderClass: 'border-[#FDE68A]',
    textPrimaryClass: 'text-[#1E1B4B] font-extrabold',
    textSecondaryClass: 'text-[#5C5B7A] font-medium',
    textMutedClass: 'text-[#92400E] font-semibold',
    accentPrimaryClass: 'bg-[#635BFF] hover:bg-[#5148E5] text-white shadow-md shadow-[#635BFF]/20',
    accentSecondaryClass: 'bg-[#F97360] hover:bg-[#EA614E] text-white',
    headerBgClass: 'bg-white/95 border-b border-[#F3E5AB]',
    glowColorHex: '#F97360',
    styleOverrides: {},
  },
  'kids-dark': {
    id: 'kids-dark',
    name: 'Kids Midnight (Dark)',
    cohort: 'kids',
    mode: 'dark',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 16,
    borderRadius: '1.5rem',
    pageBgClass: 'bg-[#1E1B4B] text-white',
    cardBgClass: 'bg-[#282461] shadow-lg shadow-black/20',
    cardBorderClass: 'border-[#3D3785]',
    textPrimaryClass: 'text-white font-extrabold',
    textSecondaryClass: 'text-[#D6D4F0] font-medium',
    textMutedClass: 'text-[#FDE68A] font-semibold',
    accentPrimaryClass: 'bg-[#F97360] hover:bg-[#EA614E] text-white shadow-md shadow-[#F97360]/25',
    accentSecondaryClass: 'bg-[#FDE68A] hover:bg-[#FCD34D] text-[#1E1B4B] font-bold',
    headerBgClass: 'bg-[#1E1B4B]/95 border-b border-[#3D3785]',
    glowColorHex: '#F97360',
    styleOverrides: {},
  },

  // ADULTS (18–64): Warm alabaster canvas, crisp white cards & electric violet
  'adults-light': {
    id: 'adults-light',
    name: 'Cogfit Signature (Light)',
    cohort: 'adults',
    mode: 'light',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 15,
    borderRadius: '1.25rem',
    pageBgClass: 'bg-[#FAF9F5] text-[#1E1B4B]',
    cardBgClass: 'bg-white shadow-sm shadow-[#1E1B4B]/5',
    cardBorderClass: 'border-[#E8E8F0]',
    textPrimaryClass: 'text-[#1E1B4B] font-bold',
    textSecondaryClass: 'text-[#5C5B7A] font-medium',
    textMutedClass: 'text-[#7C7B99] font-medium',
    accentPrimaryClass: 'bg-[#635BFF] hover:bg-[#5148E5] text-white shadow-md shadow-[#635BFF]/20',
    accentSecondaryClass: 'bg-[#F97360] hover:bg-[#EA614E] text-white',
    headerBgClass: 'bg-white/95 border-b border-[#E8E8F0]',
    glowColorHex: '#635BFF',
    styleOverrides: {},
  },
  'adults-dark': {
    id: 'adults-dark',
    name: 'Midnight Indigo (Dark)',
    cohort: 'adults',
    mode: 'dark',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 15,
    borderRadius: '1.25rem',
    pageBgClass: 'bg-[#1E1B4B] text-white',
    cardBgClass: 'bg-[#262259] shadow-xl shadow-black/25',
    cardBorderClass: 'border-[#3A357A]',
    textPrimaryClass: 'text-white font-bold',
    textSecondaryClass: 'text-[#D6D4F0] font-medium',
    textMutedClass: 'text-[#A5A3C7] font-medium',
    accentPrimaryClass: 'bg-[#635BFF] hover:bg-[#7A73FF] text-white font-bold shadow-md shadow-[#635BFF]/25',
    accentSecondaryClass: 'bg-[#F97360] hover:bg-[#EA614E] text-white',
    headerBgClass: 'bg-[#1E1B4B]/95 border-b border-[#3A357A]',
    glowColorHex: '#635BFF',
    styleOverrides: {},
  },

  // SENIORS (65+): High contrast calm mint rhythm
  'seniors-light': {
    id: 'seniors-light',
    name: 'Calm Mint (Light)',
    cohort: 'seniors',
    mode: 'light',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 18,
    borderRadius: '1.25rem',
    pageBgClass: 'bg-[#F5FBF8] text-[#1E1B4B]',
    cardBgClass: 'bg-white shadow-sm border-2',
    cardBorderClass: 'border-[#A7F3D0]',
    textPrimaryClass: 'text-[#1E1B4B] font-extrabold',
    textSecondaryClass: 'text-[#065F46] font-semibold',
    textMutedClass: 'text-[#047857] font-semibold',
    accentPrimaryClass: 'bg-[#065F46] hover:bg-[#047857] text-white shadow-md shadow-[#065F46]/15',
    accentSecondaryClass: 'bg-[#635BFF] hover:bg-[#5148E5] text-white',
    headerBgClass: 'bg-white/95 border-b-2 border-[#A7F3D0]',
    glowColorHex: '#10B981',
    styleOverrides: {},
  },
  'seniors-dark': {
    id: 'seniors-dark',
    name: 'Deep Forest Navy (Dark)',
    cohort: 'seniors',
    mode: 'dark',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    baseFontSizePx: 18,
    borderRadius: '1.25rem',
    pageBgClass: 'bg-[#14232A] text-white',
    cardBgClass: 'bg-[#1C3039] shadow-xl border-2',
    cardBorderClass: 'border-[#2E5260]',
    textPrimaryClass: 'text-white font-extrabold',
    textSecondaryClass: 'text-[#D1FAE5] font-semibold',
    textMutedClass: 'text-[#6EE7B7] font-bold',
    accentPrimaryClass: 'bg-[#10B981] hover:bg-[#34D399] text-[#052E16] font-black shadow-lg shadow-[#10B981]/25',
    accentSecondaryClass: 'bg-[#FDE68A] hover:bg-[#FCD34D] text-[#1E1B4B] font-black',
    headerBgClass: 'bg-[#14232A]/95 border-b-2 border-[#2E5260]',
    glowColorHex: '#10B981',
    styleOverrides: {},
  },
};

export function resolveCohort(profile?: UserProfileAccount | null): RoleCohort {
  if (!profile) return 'adults';
  if (profile.role === 'child' || profile.ageBracket === '5-11') return 'kids';
  if (profile.role === 'senior' || profile.ageBracket === '56+') return 'seniors';
  return 'adults';
}

export function resolveThemePreset(
  profile?: UserProfileAccount | null,
  overridePrefs?: Partial<CustomThemePreferences>
): ThemePresetDetails {
  const cohort = overridePrefs?.cohortPreset || profile?.customThemePrefs?.cohortPreset || resolveCohort(profile);
  // Default to the warm alabaster light canvas showcased in the Cogfit UI/UX redesign PDF
  const mode = overridePrefs?.brightnessMode === 'dark' ? 'dark' : 'light';

  const key: `${RoleCohort}-${'light' | 'dark'}` = `${cohort}-${mode}`;
  const basePreset = ROLE_PRESETS[key] || ROLE_PRESETS['adults-light'];

  const contrast = overridePrefs?.contrast ?? profile?.customThemePrefs?.contrast ?? 1.0;
  const fontScale = overridePrefs?.fontScale ?? profile?.customThemePrefs?.fontScale ?? 1.0;

  const styleOverrides: React.CSSProperties = {
    fontFamily: basePreset.fontFamily,
    fontSize: `${Math.round(basePreset.baseFontSizePx * fontScale)}px`,
    filter: contrast > 1.0 ? `contrast(${contrast})` : undefined,
  };

  return {
    ...basePreset,
    styleOverrides,
  };
}

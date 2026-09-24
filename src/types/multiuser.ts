import { AgeBracketKey } from './godot';

export interface UserProfileAccount {
  id: string;
  name: string;
  role: 'child' | 'parent' | 'senior' | 'solo';
  ageBracket: AgeBracketKey;
  avatarUrl: string; // Base64 data URL or preset URL/emoji
  avatarType: 'upload' | 'preset';
  bpi: number;
  tier: number;
  unlockedTodayLevel: number; // 1 to 4
  levelScores: Record<string, { score: number; accuracy: number; passed: boolean }>;
  streakDays?: number; // Consecutive training days
  lastCompletedDate?: string; // YYYY-MM-DD
  streakFreezeCount?: number;
  notificationHour?: number; // Preferred reminder hour (0-23)
  createdAt: number;
}

export const PRESET_AVATARS = [
  { id: 'child-1', label: 'Playful Explorer 🚀', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Explorer' },
  { id: 'child-2', label: 'Young Genius 👦', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo' },
  { id: 'parent-1', label: 'Parent Guide 🧑‍🏫', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Sarah' },
  { id: 'senior-1', label: 'Wise Mentor 🦉', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Mentor' },
  { id: 'brain-1', label: 'Synapse Spark 🧠', url: 'https://api.dicebear.com/7.x/identicon/svg?seed=Synapse' },
];

export interface ArcadeDuel {
  id: string;
  challengerId: string;
  challengerName: string;
  challengerAvatar: string;
  opponentId: string;
  opponentName: string;
  opponentAvatar: string;
  gameId: 'stroop' | 'memory' | 'nback' | 'speedmatch' | 'taskswitcher' | 'taskmatrix' | 'wordsynapse' | 'coop';
  gameTitle: string;
  targetScore: number;
  targetAccuracy: number;
  challengerScore: number;
  opponentScore: number | null;
  opponentAccuracy: number | null;
  status: 'pending' | 'completed' | 'declined';
  winnerId: string | 'tie' | null;
  createdAt: number;
  completedAt?: number;
}

export interface DuelGameConfig {
  id: ArcadeDuel['gameId'];
  title: string;
  category: string;
  durationSeconds: number;
  description: string;
  defaultHighscore: number;
  iconName: string;
}

export const DUEL_GAMES: DuelGameConfig[] = [
  {
    id: 'stroop',
    title: 'Stroop Color Clash',
    category: 'Attention & Inhibitory Control',
    durationSeconds: 30,
    description: 'Lightning-fast ink-vs-word discrimination challenge.',
    defaultHighscore: 840,
    iconName: 'Zap',
  },
  {
    id: 'memory',
    title: 'Memory Grid Matrix',
    category: 'Visuospatial Working Memory',
    durationSeconds: 30,
    description: 'Flash pattern recall across progressively expanding grids.',
    defaultHighscore: 720,
    iconName: 'Grid',
  },
  {
    id: 'nback',
    title: 'Dual N-Back Sprint',
    category: 'Executive Working Memory',
    durationSeconds: 35,
    description: 'Track simultaneous visual position and audio matches.',
    defaultHighscore: 680,
    iconName: 'Layers',
  },
  {
    id: 'speedmatch',
    title: 'Saccadic Speed Match',
    category: 'Visual Processing Speed',
    durationSeconds: 25,
    description: 'Rapid-fire visual shape matching under extreme pressure.',
    defaultHighscore: 950,
    iconName: 'Flame',
  },
  {
    id: 'taskswitcher',
    title: 'Cognitive Task Switcher',
    category: 'Cognitive Set-Shifting',
    durationSeconds: 30,
    description: 'Dynamic rule-switching between parity and magnitude.',
    defaultHighscore: 810,
    iconName: 'RotateCcw',
  },
  {
    id: 'taskmatrix',
    title: 'Logical Gate Matrix',
    category: 'Complex Operation Span',
    durationSeconds: 40,
    description: 'Multi-variable logic matrix evaluation against the clock.',
    defaultHighscore: 650,
    iconName: 'Cpu',
  },
  {
    id: 'wordsynapse',
    title: 'Word Synapse Sprint',
    category: 'Lexical Retrieval Speed',
    durationSeconds: 30,
    description: 'Semantic association and vocabulary retrieval speed test.',
    defaultHighscore: 780,
    iconName: 'BookOpen',
  },
];

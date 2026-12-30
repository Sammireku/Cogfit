// AI Game Service with Recycled Game Container & Fallback Resilience
export interface GeneratedGameChallenge {
  id: string;
  gameType: string;
  title: string;
  difficultyTier: number;
  promptText: string;
  options: string[];
  correctAnswer: string;
  distractors: string[];
  cognitiveDomain: string;
  source: 'ai_live' | 'recycled_container';
  createdAt: number;
}

// Pre-seeded Recycled Game Pool for immediate offline & rate-limit resilience
const PRESEEDED_RECYCLED_GAMES: GeneratedGameChallenge[] = [
  {
    id: 'seed-stroop-1',
    gameType: 'stroop',
    title: 'Incongruent Color Stroop Interference',
    difficultyTier: 5,
    promptText: "Word is 'BLUE' painted in RED ink. What is the INK COLOR?",
    options: ['RED', 'BLUE', 'GREEN', 'YELLOW'],
    correctAnswer: 'RED',
    distractors: ['BLUE', 'GREEN', 'YELLOW'],
    cognitiveDomain: 'Inhibitory Control & Selective Attention',
    source: 'recycled_container',
    createdAt: Date.now(),
  },
  {
    id: 'seed-stroop-2',
    gameType: 'stroop',
    title: 'Reverse Stroop Challenge',
    difficultyTier: 7,
    promptText: "Word is 'GREEN' painted in YELLOW ink. Select the WORD TEXT.",
    options: ['GREEN', 'YELLOW', 'PURPLE', 'ORANGE'],
    correctAnswer: 'GREEN',
    distractors: ['YELLOW', 'PURPLE', 'ORANGE'],
    cognitiveDomain: 'Inhibitory Control',
    source: 'recycled_container',
    createdAt: Date.now(),
  },
  {
    id: 'seed-nback-1',
    gameType: 'nback',
    title: '2-Back Phonological Working Memory',
    difficultyTier: 6,
    promptText: "Sequence: B - X - K - X. Does 'X' match 2 positions back?",
    options: ['MATCH ⚡', 'NO MATCH 🛡️'],
    correctAnswer: 'MATCH ⚡',
    distractors: ['NO MATCH 🛡️'],
    cognitiveDomain: 'Working Memory Updating',
    source: 'recycled_container',
    createdAt: Date.now(),
  },
  {
    id: 'seed-matrix-1',
    gameType: 'matrixreasoning',
    title: 'Recursive Shape & Count Deduction',
    difficultyTier: 8,
    promptText: "Grid Row 1: 1 Circle -> 2 Triangles -> 3 Squares. Row 2: 2 Circles -> 3 Triangles -> ?",
    options: ['4 Squares', '3 Circles', '2 Squares', '4 Triangles'],
    correctAnswer: '4 Squares',
    distractors: ['3 Circles', '2 Squares', '4 Triangles'],
    cognitiveDomain: 'Fluid Reasoning & Deduction',
    source: 'recycled_container',
    createdAt: Date.now(),
  },
  {
    id: 'seed-speed-1',
    gameType: 'speedmatch',
    title: 'Symbol Velocity Search',
    difficultyTier: 4,
    promptText: "Target: ⚡. Array: [🛡️, 🎯, ⚡, 🧩]. Is Target Present?",
    options: ['PRESENT 👁️', 'ABSENT ❌'],
    correctAnswer: 'PRESENT 👁️',
    distractors: ['ABSENT ❌'],
    cognitiveDomain: 'Visual Processing Velocity',
    source: 'recycled_container',
    createdAt: Date.now(),
  },
];

class RecycledGameContainer {
  private pool: GeneratedGameChallenge[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('cogfit_recycled_games_pool');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.pool = parsed;
          return;
        }
      }
    } catch (e) {
      console.warn('[RecycledGameContainer] Error reading storage:', e);
    }
    this.pool = [...PRESEEDED_RECYCLED_GAMES];
  }

  private saveToStorage() {
    try {
      localStorage.setItem('cogfit_recycled_games_pool', JSON.stringify(this.pool.slice(-50)));
    } catch (e) {
      console.warn('[RecycledGameContainer] Storage write failed:', e);
    }
  }

  public storeGame(game: GeneratedGameChallenge) {
    // Avoid duplicate IDs
    if (!this.pool.some((item) => item.id === game.id)) {
      this.pool.push({ ...game, source: 'recycled_container' });
      this.saveToStorage();
    }
  }

  public recycleGame(gameType?: string, targetTier?: number): GeneratedGameChallenge {
    // Filter matching type if available
    let candidates = this.pool;
    if (gameType) {
      const typeMatches = candidates.filter((item) => item.gameType === gameType);
      if (typeMatches.length > 0) candidates = typeMatches;
    }

    if (targetTier) {
      const tierMatches = candidates.filter((item) => Math.abs(item.difficultyTier - targetTier) <= 2);
      if (tierMatches.length > 0) candidates = tierMatches;
    }

    // Pick random item from candidates
    const selected = candidates[Math.floor(Math.random() * candidates.length)] || PRESEEDED_RECYCLED_GAMES[0];
    
    // Return with fresh timestamp and unique recycled ID
    return {
      ...selected,
      id: `recycled-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      source: 'recycled_container',
    };
  }

  public getPoolSize(): number {
    return this.pool.length;
  }
}

export const recycledGameContainer = new RecycledGameContainer();

// Service function that calls AI generation with rate limit / quota fallbacks
export async function generateDynamicAiChallenge(
  gameType: string,
  tier: number = 5,
  promptTopic?: string
): Promise<GeneratedGameChallenge> {
  try {
    // Attempt backend API call if server is available
    const response = await fetch('/api/gemini/generate-task', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameType, tier, topic: promptTopic }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: Rate limit / Token limit or server fallback trigger`);
    }

    const data = await response.json();
    if (data && data.promptText) {
      const freshGame: GeneratedGameChallenge = {
        id: `ai-${Date.now()}`,
        gameType,
        title: data.title || `${gameType.toUpperCase()} AI Challenge`,
        difficultyTier: tier,
        promptText: data.promptText,
        options: data.options || ['Option A', 'Option B', 'Option C'],
        correctAnswer: data.correctAnswer || data.options?.[0] || 'Option A',
        distractors: data.distractors || [],
        cognitiveDomain: data.cognitiveDomain || 'Executive Functioning',
        source: 'ai_live',
        createdAt: Date.now(),
      };

      // Store in recycled container for future high-usage fallback
      recycledGameContainer.storeGame(freshGame);
      return freshGame;
    }
  } catch (err) {
    console.warn('[AIGameService] Gemini API token limit or network offline -> Serving from Recycled Game Container', err);
  }

  // Seamless fallback to Recycled Game Container
  return recycledGameContainer.recycleGame(gameType, tier);
}

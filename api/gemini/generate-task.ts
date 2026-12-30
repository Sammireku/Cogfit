import { GoogleGenAI } from '@google/genai';

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status(code: number): VercelResponse;
  json(payload: unknown): void;
  setHeader(name: string, value: string): void;
}

interface GeneratedTaskPayload {
  title: string;
  promptText: string;
  options: string[];
  correctAnswer: string;
  distractors: string[];
  cognitiveDomain: string;
}

const CHALLENGE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Short 3-6 word challenge title.' },
    promptText: {
      type: 'string',
      description: 'Concise, unambiguous cognitive puzzle prompt (max 2 sentences).',
    },
    options: {
      type: 'array',
      items: { type: 'string' },
      description: 'Exactly 4 distinct short answer options including the correctAnswer.',
    },
    correctAnswer: {
      type: 'string',
      description: 'The single correct option, matching one entry in options verbatim.',
    },
    distractors: {
      type: 'array',
      items: { type: 'string' },
      description: 'The 3 incorrect options from options.',
    },
    cognitiveDomain: {
      type: 'string',
      description: 'Primary cognitive domain targeted (e.g., Working Memory, Inhibitory Control).',
    },
  },
  required: ['title', 'promptText', 'options', 'correctAnswer', 'distractors', 'cognitiveDomain'],
};

const GAME_TYPE_LABELS: Record<string, string> = {
  stroop: 'Color/word Stroop interference (Inhibitory Control)',
  nback: 'N-back sequence updating (Working Memory)',
  matrixreasoning: 'Pattern & rule deduction (Fluid Reasoning)',
  speedmatch: 'Rapid symbol comparison (Processing Speed)',
  memory: 'Sequence & recall challenge (Working Memory)',
  math: 'Mental arithmetic logic (Executive Functioning)',
  spatial: 'Mental rotation & spatial grid deduction (Spatial Reasoning)',
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in the server environment.',
    });
  }

  let bodyObj: Record<string, unknown> = {};
  try {
    if (typeof req.body === 'string') {
      bodyObj = JSON.parse(req.body) as Record<string, unknown>;
    } else if (req.body && typeof req.body === 'object') {
      bodyObj = req.body as Record<string, unknown>;
    }
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const rawGameType = typeof bodyObj.gameType === 'string' ? bodyObj.gameType.trim().toLowerCase() : 'stroop';
  const gameType = rawGameType.replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'stroop';
  const rawTier = typeof bodyObj.tier === 'number' && Number.isFinite(bodyObj.tier) ? bodyObj.tier : 5;
  const tier = Math.max(1, Math.min(12, Math.round(rawTier)));
  const rawTopic = typeof bodyObj.topic === 'string' ? bodyObj.topic.trim().slice(0, 80) : '';

  const typeDescription = GAME_TYPE_LABELS[gameType] || `${gameType} cognitive training challenge`;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  try {
    const prompt = [
      `Generate 1 fresh cognitive challenge for game type "${gameType}" (${typeDescription}).`,
      `Difficulty tier: ${tier} out of 12 (1 = easy warm-up, 12 = elite rapid reasoning).`,
      rawTopic ? `Optional theme/topic: ${rawTopic}.` : '',
      'Ensure there is strictly ONE unambiguously correct answer and 3 plausible distractors.',
      'Keep promptText crisp and readable in under 5 seconds during timed play.',
    ]
      .filter(Boolean)
      .join(' ');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a cognitive science task generator for a fast-paced brain training game. ' +
        'Return only valid JSON matching the requested schema. Never include markdown fences.',
      input: prompt,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CHALLENGE_SCHEMA,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return res.status(502).json({ error: 'Gemini returned an empty response.' });
    }

    const parsed = JSON.parse(rawText) as Partial<GeneratedTaskPayload>;
    const options = Array.isArray(parsed.options)
      ? Array.from(new Set(parsed.options.map((o) => String(o).trim()).filter(Boolean)))
      : [];
    const correctAnswer =
      typeof parsed.correctAnswer === 'string' ? parsed.correctAnswer.trim() : options[0] ?? '';

    if (!parsed.promptText || !correctAnswer || options.length < 2) {
      return res.status(502).json({ error: 'Gemini returned an incomplete challenge payload.' });
    }

    if (!options.includes(correctAnswer)) {
      options[0] = correctAnswer;
    }

    const distractors = options.filter((o) => o !== correctAnswer);

    return res.status(200).json({
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : `${gameType.toUpperCase()} Challenge`,
      promptText: String(parsed.promptText).trim(),
      options,
      correctAnswer,
      distractors,
      cognitiveDomain:
        typeof parsed.cognitiveDomain === 'string' && parsed.cognitiveDomain.trim()
          ? parsed.cognitiveDomain.trim()
          : 'Executive Functioning',
    });
  } catch (err: unknown) {
    const status =
      typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : 'Failed to generate AI challenge.';
    console.error('[api/gemini/generate-task] Error:', status, message);

    if (status === 429) {
      return res.status(429).json({ error: 'Gemini API rate limit or quota exceeded.' });
    }
    if (status === 403 || status === 401) {
      return res.status(status).json({ error: 'Gemini API key rejected or lacks permission.' });
    }
    return res.status(502).json({ error: message });
  }
}

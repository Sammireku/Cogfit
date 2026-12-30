import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HelpCircle,
  X,
  Play,
  Zap,
  Target,
  Brain,
  Sparkles,
  ShieldCheck,
  Gamepad2,
  Flame,
  Award,
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

export interface GameScreenTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
  gameName: string;
  domainName: string;
  gameIcon: string;
}

interface GameGuideData {
  goal: string;
  controls: string;
  proTip: string;
  brainBenefits: string[];
}

const GAME_GUIDES: Record<string, GameGuideData> = {
  stroop: {
    goal: 'Match the INK COLOR of the word. Ignore what the word says!',
    controls: 'Tap the matching color button (or use keys 1–4 on desktop).',
    proTip: 'Answer within 400ms to activate a 2x Synaptic Streak bonus.',
    brainBenefits: [
      '⚡ Accelerates frontal-lobe reaction velocity',
      '🎯 Suppresses visual & semantic interference',
      '🔋 Strengthens real-time inhibitory focus',
    ],
  },
  memory: {
    goal: 'Memorize the flashing grid pattern before it disappears.',
    controls: 'Tap all tiles that lit up to complete the pattern matrix.',
    proTip: 'Chunk patterns into geometric shapes (triangles/lines) to remember more.',
    brainBenefits: [
      '🧠 Expands working memory capacity',
      '📐 Improves visuospatial coordinate recall',
      '🛡️ Prevents memory decay under cognitive load',
    ],
  },
  nback: {
    goal: 'Detect if the current sound or position matches the item 2 steps back.',
    controls: 'Tap "Position Match" or "Symbol Match" when repeats occur.',
    proTip: 'Silently repeat the 2-step buffer in your mind as new items appear.',
    brainBenefits: [
      '🔄 Trains dynamic working memory buffer updating',
      '⚡ Enhances multi-modal sensory multitasking',
      '🧬 Linked to measurable fluid intelligence gains',
    ],
  },
  speedmatch: {
    goal: 'Decide in a split second if the current shape matches the previous shape.',
    controls: 'Tap "MATCH" or "DIFFERENT" as fast as you can.',
    proTip: 'Keep your gaze focused at the dead center of the screen.',
    brainBenefits: [
      '👁️ Sharpens saccadic eye scan velocity',
      '⚡ Cuts visual feature extraction latency',
      '🎯 Enhances rapid decision-making cadence',
    ],
  },
  taskswitcher: {
    goal: 'Follow the glowing rule banner: switch dynamically between Number and Shape.',
    controls: 'Tap the answer that satisfies the CURRENT rule displayed.',
    proTip: 'Watch for the border color shift to anticipate rule switches.',
    brainBenefits: [
      '🔄 Strengthens cognitive set-shifting flexibility',
      '⏱️ Minimizes mental transition switch-cost',
      '🧠 Balances prefrontal dual-task coordination',
    ],
  },
  taskmatrix: {
    goal: 'Find the missing symbol that logically completes the grid transformation.',
    controls: 'Select the correct relational symbol from the choices below.',
    proTip: 'Scan rows horizontally, then verify columns vertically.',
    brainBenefits: [
      '🧩 Boosts non-verbal fluid reasoning (Gf)',
      '📐 Develops relational pattern deduction',
      '💡 Core test of inductive problem solving',
    ],
  },
  spatialorientation: {
    goal: 'Mentally rotate 3D wireframe angles to find the matching perspective.',
    controls: 'Tap the rotated cube that is identical to the target.',
    proTip: 'Anchor your view to one colored face while mentally turning the object.',
    brainBenefits: [
      '📐 Heightens 3D mental rotation precision',
      '🧭 Improves spatial orientation and navigation',
      '🧠 Activates superior parietal & precuneus networks',
    ],
  },
  wordsynapse: {
    goal: 'Race against time to match words to categories and lexical cues.',
    controls: 'Tap valid word associations before the timer expires.',
    proTip: 'Rely on immediate gut associations rather than over-deliberating.',
    brainBenefits: [
      '📖 Boosts verbal fluency & semantic retrieval speed',
      '⚡ Stimulates left temporal lexical networks',
      '🎯 Builds rapid verbal response precision',
    ],
  },
  coop: {
    goal: 'Collaborate with your partner to pass the dual-reaction challenge.',
    controls: 'Player 1 taps Top / Left controls, Player 2 taps Bottom / Right.',
    proTip: 'Communicate out loud to synchronize your response rhythm.',
    brainBenefits: [
      '🤝 Fosters joint social attention & cooperation',
      '🧠 Strengthens mirror neuron & empathy circuits',
      '✨ Fun bonding with shared cognitive fitness goals',
    ],
  },
  kids: {
    goal: 'Fun, playful brain adventures! Match shapes, shadows, and happy patterns.',
    controls: 'Big colorful buttons designed for joyful exploration.',
    proTip: 'Listen to the cheerful sound effects for instant clues.',
    brainBenefits: [
      '🎈 Builds foundational visual discrimination',
      '🌟 Encourages positive emotional engagement with learning',
      '🚀 Develops fine-motor coordination and speed',
    ],
  },
};

const DEFAULT_GUIDE: GameGuideData = {
  goal: 'Respond accurately to the target stimuli within the allotted time limit.',
  controls: 'Tap choice buttons or keyboard hotkeys matching the on-screen target.',
  proTip: 'Maintain a steady, rhythmic breathing pace for maximum reaction velocity.',
  brainBenefits: [
    '⚡ Accelerates real-time neural processing velocity',
    '🎯 Strengthens focus and distractor resistance',
    '🧠 Promotes healthy neuroplasticity through daily practice',
  ],
};

export const GameScreenTutorialModal: React.FC<GameScreenTutorialModalProps> = ({
  isOpen,
  onClose,
  gameId,
  gameName,
  domainName,
  gameIcon,
}) => {
  if (!isOpen) return null;

  const guide = GAME_GUIDES[gameId] || DEFAULT_GUIDE;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-white shadow-2xl relative space-y-5"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-2xl shadow-inner shrink-0">
              {gameIcon}
            </span>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>{gameName}</span>
              </h3>
              <span className="text-[11px] font-mono text-cyan-400 font-bold block">
                {domainName}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              triggerHaptic('tap');
              onClose();
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. How to Play (Visual 3 Steps) */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-bold tracking-wider block">
            🎮 How to Play
          </span>

          <div className="space-y-2">
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/90 flex items-start gap-2.5">
              <span className="p-1 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs shrink-0 mt-0.5">
                <Target className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[11px] font-bold text-white block">Goal:</span>
                <p className="text-xs text-slate-300 leading-snug">{guide.goal}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/90 flex items-start gap-2.5">
              <span className="p-1 rounded-lg bg-indigo-500/20 text-indigo-400 text-xs shrink-0 mt-0.5">
                <Gamepad2 className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[11px] font-bold text-white block">Controls:</span>
                <p className="text-xs text-slate-300 leading-snug">{guide.controls}</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800/90 flex items-start gap-2.5">
              <span className="p-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs shrink-0 mt-0.5">
                <Flame className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[11px] font-bold text-white block">Pro Tip:</span>
                <p className="text-xs text-amber-300/90 leading-snug font-mono text-[11px]">
                  {guide.proTip}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Simple Brief Benefits to the Brain */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-950 to-teal-950/40 border border-emerald-500/30 space-y-2">
          <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider">
            <Brain className="w-3.5 h-3.5" />
            <span>Brain Benefits:</span>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 font-sans">
            {guide.brainBenefits.map((b, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => {
            triggerHaptic('correct');
            onClose();
          }}
          className="w-full py-3.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Got It — Let&apos;s Play!</span>
        </button>
      </motion.div>
    </div>
  );
};

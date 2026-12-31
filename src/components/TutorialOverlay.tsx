import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface TutorialOverlayProps {
  gameType: 'stroop' | 'memory' | 'nback';
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  gameType,
  isOpen,
  onClose,
}) => {
  const [step, setStep] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
    }
  }, [isOpen, gameType]);

  if (!isOpen) return null;

  const tutorials = {
    stroop: [
      {
        title: 'Cognitive Speed & Interference',
        description: 'Match the INK COLOR of the word displayed as fast as possible. Do NOT read the text!',
        visual: (
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Word: &quot;BLUE&quot; in Red Ink</span>
            <div className="text-3xl sm:text-4xl font-black tracking-widest text-red-500 py-3 bg-slate-900 rounded-xl border border-slate-800">
              BLUE
            </div>
            <p className="text-xs text-emerald-400 font-bold">✓ Tap the &quot;RED&quot; button (Match Ink Color)</p>
          </div>
        ),
      },
      {
        title: 'Fast Reaction Timers',
        description: 'Your age bracket sets a time limit per trial. Answering quickly increases your BPI score multiplier.',
        visual: (
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-center">
            <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800">
              <div className="bg-emerald-500 h-full w-3/4" />
            </div>
            <p className="text-xs text-slate-300">Tap buttons or use 1-8 keyboard number keys on desktop.</p>
          </div>
        ),
      },
    ],
    memory: [
      {
        title: 'Spatial Pattern Memory',
        description: 'Memorize the grid pattern that lights up for 2.5 seconds.',
        visual: (
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-center">
            <div className="grid grid-cols-3 gap-2 w-36">
              <div className="aspect-square rounded-lg bg-slate-800" />
              <div className="aspect-square rounded-lg bg-amber-400 animate-pulse" />
              <div className="aspect-square rounded-lg bg-slate-800" />
              <div className="aspect-square rounded-lg bg-amber-400 animate-pulse" />
              <div className="aspect-square rounded-lg bg-slate-800" />
              <div className="aspect-square rounded-lg bg-slate-800" />
            </div>
          </div>
        ),
      },
      {
        title: 'Cell Pattern Recall',
        description: 'Once the grid clears, tap all the cells that were lit to complete the pattern.',
        visual: (
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="text-xs text-slate-200">Matching all pattern cells progresses along your cognitive roadmap.</p>
          </div>
        ),
      },
    ],
    nback: [
      {
        title: 'Dual Auditory & Visual Recall',
        description: 'Compare the current position and Greek symbol with the item N steps back in sequence.',
        visual: (
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs font-mono">
            <div className="text-slate-400">Step 1: Top-Left (Symbol α)</div>
            <div className="text-slate-400">Step 2: Center (Symbol β)</div>
            <div className="text-purple-400 font-bold">Step 3 (N=2): Top-Left → Tap &quot;Position Match&quot;!</div>
          </div>
        ),
      },
      {
        title: 'Multi-Modal Memory Stream',
        description: 'Use the "Position Match" and "Symbol Match" buttons when either property repeats from N steps ago.',
        visual: (
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center space-y-1">
            <Zap className="w-6 h-6 text-purple-400 mx-auto" />
            <p className="text-xs text-slate-300">Auditory tones play with each symbol for dual-stream recall.</p>
          </div>
        ),
      },
    ],
  };

  const currentSteps = tutorials[gameType];
  const isLastStep = step >= currentSteps.length - 1;

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={onClose}
      onBack={() => (step > 0 ? setStep(step - 1) : onClose())}
      onCancel={onClose}
      variant="dark"
      maxWidthClass="max-w-md"
      title={currentSteps[step].title}
      subtitle={`Game Tutorial · Step ${step + 1} of ${currentSteps.length}`}
      footer={
        <div className="flex items-center gap-2.5">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-all cursor-pointer"
            >
              Previous
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (isLastStep) {
                onClose();
              } else {
                setStep(step + 1);
              }
            }}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <span>{isLastStep ? 'Start Training' : 'Next Step'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {currentSteps[step].visual}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed text-center">
          {currentSteps[step].description}
        </p>
      </div>
    </ResponsiveModalShell>
  );
};

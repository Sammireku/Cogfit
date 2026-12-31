import React, { useState, useEffect } from 'react';
import { Play, Layers, Brain, ArrowRight, CheckCircle2, Zap, Target, Volume2 } from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

interface GameTutorialModalProps {
  gameType: 'stroop' | 'memory' | 'nback';
  isOpen: boolean;
  onClose: () => void;
}

const TAB_ORDER: ('stroop' | 'memory' | 'nback')[] = ['stroop', 'memory', 'nback'];

export const GameTutorialModal: React.FC<GameTutorialModalProps> = ({
  gameType,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'stroop' | 'memory' | 'nback'>(gameType);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(gameType);
    }
  }, [isOpen, gameType]);

  if (!isOpen) return null;

  const handleBack = () => {
    if (activeTab !== gameType) {
      setActiveTab(gameType);
    } else {
      const idx = TAB_ORDER.indexOf(activeTab);
      if (idx > 0) {
        setActiveTab(TAB_ORDER[idx - 1]);
      } else {
        onClose();
      }
    }
  };

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={onClose}
      onBack={handleBack}
      onCancel={onClose}
      variant="dark"
      maxWidthClass="max-w-xl"
      title="Interactive Game Tutorial"
      subtitle="Core cognitive modules walkthrough"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg cursor-pointer"
        >
          <span>Got It, Let&apos;s Play</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      }
    >
      <div className="space-y-4">
        <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs font-semibold gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('stroop')}
            className={`flex-1 py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'stroop' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Stroop</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('memory')}
            className={`flex-1 py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'memory' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Memory Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('nback')}
            className={`flex-1 py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'nback' ? 'bg-blue-600 text-white shadow font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span>Dual N-Back</span>
          </button>
        </div>

        {activeTab === 'stroop' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-amber-400 block uppercase font-mono">The Stroop Effect Rule</span>
              <p className="text-sm text-slate-200 leading-relaxed">
                Identify the <strong className="text-emerald-400 underline">INK COLOR</strong> of the word displayed.{' '}
                <span className="text-red-400 font-bold">Ignore</span> what the text actually reads!
              </p>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center space-y-2">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Example Trial:</span>
                <div className="text-3xl font-black tracking-widest text-red-500 font-sans py-2 bg-slate-950 rounded-lg border border-slate-800">
                  BLUE
                </div>
                <div className="flex flex-wrap justify-center gap-2 text-xs pt-1">
                  <span className="px-2.5 py-1 bg-red-600/20 text-red-400 border border-red-500/40 rounded-lg font-bold">
                    ✓ Choose &quot;RED&quot; (Ink Color)
                  </span>
                  <span className="px-2.5 py-1 bg-slate-800 text-slate-400 rounded-lg line-through">
                    ✗ &quot;BLUE&quot; (Text Word)
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Pacing &amp; Speed:</strong> Fast responses under your age cohort timer limit yield higher Brain Performance Index (BPI) multipliers.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Target className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Keyboard Shortcuts:</strong> Press 1 through 8 on desktop to select color buttons instantaneously.
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'memory' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-emerald-400 block uppercase font-mono">Spatial Pattern Recall</span>
              <p className="text-sm text-slate-200 leading-relaxed">
                A random grid pattern will light up for <strong className="text-emerald-400">2.5 seconds</strong>. Memorize the spatial cell locations, then tap all highlighted cells when the grid clears.
              </p>

              <div className="grid grid-cols-3 gap-1.5 max-w-[160px] mx-auto p-2 bg-slate-900 rounded-xl border border-slate-800">
                <div className="aspect-square rounded bg-slate-800" />
                <div className="aspect-square rounded bg-emerald-500 animate-pulse" />
                <div className="aspect-square rounded bg-slate-800" />
                <div className="aspect-square rounded bg-emerald-500 animate-pulse" />
                <div className="aspect-square rounded bg-slate-800" />
                <div className="aspect-square rounded bg-slate-800" />
                <div className="aspect-square rounded bg-slate-800" />
                <div className="aspect-square rounded bg-slate-800" />
                <div className="aspect-square rounded bg-emerald-500 animate-pulse" />
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Multi-Stage Goal:</strong> Match all active cells cleanly to unlock the next roadmap progression stage.
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'nback' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-xs font-bold text-purple-400 block uppercase font-mono">Auditory + Visual N-Back Recall</span>
              <p className="text-sm text-slate-200 leading-relaxed">
                Compare the current grid position AND Greek symbol with the item <strong className="text-purple-400">N steps back</strong> in sequence.
              </p>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs space-y-1 font-mono">
                <div className="text-slate-400">Step 1: Position Top-Left, Symbol α</div>
                <div className="text-slate-400">Step 2: Position Center, Symbol β</div>
                <div className="text-purple-400 font-bold">Step 3 (N=2): Position Top-Left → Tap &quot;Position Match&quot;!</div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <Volume2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Audio Cues:</strong> Distinct sound tones accompany each symbol to engage dual-stream auditory memory.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </ResponsiveModalShell>
  );
};

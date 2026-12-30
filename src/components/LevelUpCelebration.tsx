import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Zap, Sparkles, ArrowRight, Brain, Target, Activity } from 'lucide-react';

export interface LevelUpCelebrationProps {
  newTier: number;
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  lastPlayedGameId?: string;
  gameCatalog?: Array<{
    id: string;
    name: string;
    category: string;
    domain: string;
    icon: string;
    color: string;
    badge: string;
    region: string;
  }>;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  size: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle' | 'star';
}

export const LevelUpCelebration: React.FC<LevelUpCelebrationProps> = ({
  newTier,
  isOpen,
  onClose,
  soundEnabled,
  lastPlayedGameId,
  gameCatalog = [],
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [animate, setAnimate] = useState(false);

  // Find matching game metadata from catalog
  const game = gameCatalog.find((g) => g.id === lastPlayedGameId);
  const domainTitle = game ? `${game.badge} Increased!` : 'Cognitive Capacity Upgraded!';
  const domainCategory = game?.domain || 'Executive Cognitive Function';
  const neuralRegion = game?.region || 'Prefrontal Cortical Networks';

  useEffect(() => {
    if (!isOpen) {
      setAnimate(false);
      return;
    }

    // Play synthetic Level Up fanfare
    if (soundEnabled) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const scale = [523.25, 659.25, 783.99, 1046.50]; // C5 -> E5 -> G5 -> C6 arpeggio
          scale.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
            gain.gain.setValueAtTime(0, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + idx * 0.08 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.3);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.08);
            osc.stop(ctx.currentTime + idx * 0.08 + 0.3);
          });
        }
      } catch (e) {
        console.warn('Level up sound skipped:', e);
      }
    }

    // Trigger explosive canvas confetti bursts
    confetti({
      particleCount: 80,
      spread: 80,
      origin: { y: 0.6 },
    });

    // Create 35 drifting custom particle shapes
    const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];
    const shapes: ('circle' | 'square' | 'triangle' | 'star')[] = ['circle', 'square', 'triangle', 'star'];
    const generated: Particle[] = Array.from({ length: 35 }).map((_, idx) => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 200;
      return {
        id: idx,
        x: 0,
        y: 0,
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance,
        size: 8 + Math.random() * 16,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      };
    });
    setParticles(generated);

    // Trigger state transition after small delay
    const t = setTimeout(() => setAnimate(true), 50);
    return () => clearTimeout(t);
  }, [isOpen, soundEnabled]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Render animated drifting particle items */}
        {particles.map((p) => {
          const transformStyle = animate
            ? {
                transform: `translate(${p.tx}px, ${p.ty}px) rotate(${360 * Math.random()}deg)`,
                opacity: 0,
                transition: 'transform 2.2s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 2.0s ease-out',
              }
            : {
                transform: 'translate(0px, 0px) rotate(0deg)',
                opacity: 1,
              };

          return (
            <div
              key={p.id}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={transformStyle}
            >
              {p.shape === 'circle' && (
                <div
                  className="rounded-full"
                  style={{ width: p.size, height: p.size, backgroundColor: p.color }}
                />
              )}
              {p.shape === 'square' && (
                <div
                  className="rounded"
                  style={{ width: p.size, height: p.size, backgroundColor: p.color }}
                />
              )}
              {p.shape === 'triangle' && (
                <div
                  className="w-0 h-0 border-l-transparent border-r-transparent"
                  style={{
                    borderLeftWidth: p.size / 2,
                    borderRightWidth: p.size / 2,
                    borderBottomWidth: p.size,
                    borderBottomColor: p.color,
                  }}
                />
              )}
              {p.shape === 'star' && (
                <Sparkles
                  className="animate-pulse"
                  style={{ width: p.size, height: p.size, color: p.color }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Level-Up Celebration Content Card with Interactive Entry Animations */}
      <div
        className={`bg-slate-900 border-2 border-indigo-500/40 rounded-3xl p-8 md:p-10 max-w-md w-full text-center space-y-6 shadow-[0_0_50px_rgba(99,102,241,0.25)] relative overflow-hidden transition-all duration-700 ${
          animate ? 'scale-100 opacity-100 translate-y-0' : 'scale-75 opacity-0 translate-y-12'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-transparent to-emerald-500/5 pointer-events-none" />

        {/* Pulsing Glowing Trophy Badge */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center bg-indigo-500/10 rounded-full border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.2)] animate-bounce">
          <Award className="w-12 h-12 text-indigo-400" />
          <div className="absolute -inset-1 rounded-full border border-dashed border-indigo-400/40 animate-spin" />
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-black tracking-tight text-white uppercase bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
            Tier Level Up!
          </h2>
          <p className="text-xs text-slate-400">
            Sustained accuracy and reaction velocity unlocked an upgraded cognitive tier.
          </p>
        </div>

        {/* Dynamic Cognitive Domain Improvement Card */}
        <div className="bg-gradient-to-br from-indigo-950/80 via-slate-950 to-blue-950/80 rounded-2xl border border-cyan-500/40 p-4 text-left space-y-2 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-cyan-400" />
              <span>Target Neural Substrate</span>
            </span>
            {game && (
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                {game.icon} {game.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0 animate-pulse" />
            <h3 className="text-base font-black text-emerald-300 tracking-tight">
              {domainTitle}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/80 text-[10px] font-mono">
            <div>
              <span className="text-slate-500 block">Domain</span>
              <span className="text-slate-200 font-bold block truncate">{domainCategory}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Region Stimulated</span>
              <span className="text-indigo-300 font-bold block truncate">{neuralRegion}</span>
            </div>
          </div>
        </div>

        {/* Highlighted New Tier Banner */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 flex items-center justify-between font-mono max-w-xs mx-auto">
          <div>
            <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              Previous Tier
            </span>
            <span className="text-lg font-bold text-slate-400">
              Tier {newTier - 1}
            </span>
          </div>
          <ArrowRight className="w-5 h-5 text-indigo-400 animate-pulse" />
          <div>
            <span className="block text-[10px] text-indigo-400 uppercase font-black tracking-wider">
              Current Tier
            </span>
            <span className="text-2xl font-black text-emerald-400">
              Tier {newTier}
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-indigo-500/20 active:scale-95 cursor-pointer flex items-center justify-center gap-2 text-sm"
        >
          <span>Continue Cognitive Training</span>
          <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
        </button>
      </div>
    </div>
  );
};

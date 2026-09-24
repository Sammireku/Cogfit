import React from 'react';
import { 
  Milestone, 
  Brain, 
  Target, 
  Zap, 
  Sparkles, 
  Layers, 
  Activity, 
  Gamepad2, 
  LineChart, 
  CheckCircle, 
  Compass,
  ArrowRight,
  ShieldAlert,
  Users,
  Check
} from 'lucide-react';
import { ProfileConfig, CognitiveIndexMatrix, AgeBracketKey } from '../types/godot';
import { AGE_BRACKETS } from '../data/profiles';
import { triggerHaptic } from '../utils/haptics';

interface BrainRoadmapProps {
  currentBPI: number;
  currentTier: number;
  activeAgeBracket: AgeBracketKey;
  onSelectAgeBracket?: (key: AgeBracketKey) => void;
  cognitiveIndex?: CognitiveIndexMatrix;
  activeProfileName?: string;
  onOpenMultiUserModal?: () => void;
}

export const BrainRoadmap: React.FC<BrainRoadmapProps> = ({
  currentBPI,
  currentTier,
  activeAgeBracket,
  onSelectAgeBracket,
  cognitiveIndex = {
    workingMemory: 700,
    processingSpeed: 680,
    focusAttention: 720,
    visuospatial: 650,
    cognitiveFlexibility: 690
  },
  activeProfileName = 'Player 1',
  onOpenMultiUserModal,
}) => {
  const currentBracket = AGE_BRACKETS[activeAgeBracket] || AGE_BRACKETS['26-55'];

  // Roadmap Stages definition mapped to age bracket keys
  const roadmapStages: {
    id: string;
    bracketKey: AgeBracketKey;
    title: string;
    age: string;
    domain: string;
    focus: string;
    badge: string;
  }[] = [
    {
      id: 'KIDS',
      bracketKey: '5-11',
      title: 'Early Learners & Kids',
      age: 'Ages 5 - 11',
      domain: 'ADHD/Impulsivity, Dyscalculia, Motor-Visual Lag',
      focus: 'Selective attention, spatial assembly, reaction-motor calibration',
      badge: '👶',
    },
    {
      id: 'TEENS',
      bracketKey: '12-17',
      title: 'Youth & Teenagers',
      age: 'Ages 12 - 17',
      domain: 'Executive Dysfunction, Math Anxiety, Syntax structure',
      focus: 'Sustained attention, working memory grid expansion, logical planning',
      badge: '🚀',
    },
    {
      id: 'YOUNG_ADULTS',
      bracketKey: '18-25',
      title: 'Young Adults',
      age: 'Ages 18 - 25',
      domain: 'Working Memory Bottlenecks & Fluid Intelligence (G_f)',
      focus: 'High-interference Stroop, multi-stream Dual N-Back, reaction latency',
      badge: '⚡',
    },
    {
      id: 'ADULTS',
      bracketKey: '26-55',
      title: 'Peak Adults',
      age: 'Ages 26 - 55',
      domain: 'Stress Brain Fog, Mental Rigidity, Cognitive Fatigue',
      focus: 'Rapid set-shifting, high cognitive load, interference suppression',
      badge: '🎯',
    },
    {
      id: 'SENIORS',
      bracketKey: '56+',
      title: 'Golden Seniors',
      age: 'Ages 56+',
      domain: 'Cognitive Decline Prevention & Motor-Cognitive Preservation',
      focus: 'Working memory retention, reaction stability, dual-tasking coordination',
      badge: '👑',
    }
  ];

  const getPillarLabel = (key: keyof CognitiveIndexMatrix) => {
    switch (key) {
      case 'workingMemory': return { name: 'Working Memory', desc: 'Recall visual matrices & n-steps back', icon: Brain, color: 'text-emerald-400' };
      case 'processingSpeed': return { name: 'Processing Speed', desc: 'Speed-match & latency reaction', icon: Zap, color: 'text-amber-400' };
      case 'focusAttention': return { name: 'Inhibitory Focus', desc: 'Suppress cognitive color interference', icon: Target, color: 'text-rose-400' };
      case 'visuospatial': return { name: 'Visuospatial Processing', desc: 'Formulate shadow outlines & grid symmetry', icon: Compass, color: 'text-cyan-400' };
      case 'cognitiveFlexibility': return { name: 'Cognitive Flexibility', desc: 'Rapid task-set shifting', icon: Sparkles, color: 'text-purple-400' };
      default: return null;
    }
  };

  return (
    <div className="w-full space-y-6 max-w-6xl mx-auto py-2">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/40 p-5 sm:p-6 rounded-3xl border border-blue-500/20 backdrop-blur-md relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Cognitive Growth Tree
              </span>
              <span className="text-xs font-mono text-slate-400">
                Tier {currentTier} • BPI {Math.round(currentBPI)}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Development Path &amp; Lifespan Milestones
            </h2>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
              Track neuroplastic adaptation across all 5 age brackets. Tap any age cohort below to immediately switch tracks!
            </p>
          </div>

          {/* Multi-User Quick Switch Action */}
          {onOpenMultiUserModal && (
            <button
              onClick={() => {
                triggerHaptic('tap');
                onOpenMultiUserModal();
              }}
              className="px-4 py-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700 rounded-2xl flex items-center gap-2 text-xs font-bold text-white transition-all shadow-md cursor-pointer shrink-0"
            >
              <Users className="w-4 h-4 text-pink-400" />
              <span>Switch User ({activeProfileName})</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 5 Lifespan Stages (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Milestone className="w-4 h-4 text-amber-400" />
              <span>Lifespan Age Tracks</span>
            </h3>
            <span className="text-[11px] font-mono text-amber-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              Active Track Highlighted in Gold
            </span>
          </div>

          <div className="space-y-3">
            {roadmapStages.map((stage) => {
              const isUserStage = currentBracket.id === stage.id || activeAgeBracket === stage.bracketKey;
              return (
                <div 
                  key={stage.id}
                  onClick={() => {
                    triggerHaptic('selection');
                    if (onSelectAgeBracket) {
                      onSelectAgeBracket(stage.bracketKey);
                    }
                  }}
                  className={`p-4 sm:p-4.5 rounded-2xl border transition-all duration-300 relative cursor-pointer ${
                    isUserStage 
                      ? 'bg-amber-500/15 border-2 border-amber-400 ring-4 ring-amber-400/25 shadow-[0_0_30px_rgba(245,158,11,0.25)] scale-[1.015]' 
                      : 'bg-slate-950/70 border-slate-850 opacity-70 hover:opacity-100 hover:border-slate-700'
                  }`}
                >
                  {/* Dedicated Gold Milestone Badge for Active Track */}
                  {isUserStage && (
                    <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider font-mono shadow-lg border border-amber-200">
                      ★ Active Gold Track
                    </span>
                  )}

                  <div className="flex items-start gap-3.5">
                    <div className={`text-2xl p-2.5 rounded-2xl border shrink-0 ${
                      isUserStage ? 'bg-amber-500/20 border-amber-400/60 shadow-inner' : 'bg-slate-900 border-slate-800'
                    }`}>
                      {stage.badge}
                    </div>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <h4 className={`text-sm font-black truncate ${
                          isUserStage ? 'text-amber-300' : 'text-white'
                        }`}>
                          {stage.title}
                        </h4>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-bold shrink-0 font-mono px-2 py-0.5 rounded-lg border ${
                            isUserStage 
                              ? 'bg-amber-400 text-slate-950 border-amber-300 font-black' 
                              : 'bg-slate-900 text-slate-400 border-slate-800'
                          }`}>
                            {stage.age}
                          </span>
                          {!isUserStage && (
                            <span className="text-[10px] font-mono text-slate-400 hover:text-white underline">
                              Switch Track ➔
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-300 font-medium">
                        <strong className={isUserStage ? 'text-amber-200' : 'text-slate-200'}>Target Area: </strong>
                        {stage.domain}
                      </p>
                      <p className="text-[10px] text-slate-400 italic mt-0.5 leading-relaxed">
                        Focus: {stage.focus}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Cognitive Strengths Matrix */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider block">
                Diagnostic Index Matrix
              </span>
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Brain className="w-4.5 h-4.5 text-amber-400" />
                <span>Your Cognitive Strengths</span>
              </h3>
            </div>

            {/* Matrix Strengths Progress */}
            <div className="space-y-3.5">
              {(Object.keys(cognitiveIndex) as Array<keyof CognitiveIndexMatrix>).map((key) => {
                const val = cognitiveIndex[key] || 650;
                const pillar = getPillarLabel(key);
                if (!pillar) return null;
                const IconComp = pillar.icon;
                
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200 flex items-center gap-1.5">
                        <IconComp className={`w-3.5 h-3.5 ${pillar.color}`} />
                        <span>{pillar.name}</span>
                      </span>
                      <span className="font-mono font-bold text-white text-[11px]">{Math.round(val)}</span>
                    </div>

                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(10, ((val - 400) / 600) * 100))}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 block">{pillar.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

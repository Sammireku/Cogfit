import React from 'react';
import {
  Brain,
  Target,
  Sparkles,
  BookOpen,
  Layers,
} from 'lucide-react';
import { ResponsiveModalShell } from './ResponsiveModalShell';

export interface GameNeuroscienceInfo {
  id: string;
  title: string;
  domain: string;
  anatomicalRegion: string;
  lobe: string;
  neurotransmitter: string;
  realWorldTransfer: string;
  clinicalParadigm: string;
  color: string;
}

export const GAME_NEUROSCIENCE_DATA: Record<string, GameNeuroscienceInfo> = {
  stroop: {
    id: 'stroop',
    title: 'Stroop Color Clash',
    domain: 'Inhibitory Control & Selective Attention',
    anatomicalRegion: 'Dorsolateral Prefrontal Cortex (dlPFC) & Anterior Cingulate (ACC)',
    lobe: 'Frontal Lobe',
    neurotransmitter: 'Dopamine & Norepinephrine',
    realWorldTransfer: 'Ignoring smartphone notifications while reading; resisting impulsive emotional reactions in heated meetings.',
    clinicalParadigm: 'Stroop Interference Paradigm (J. Ridley Stroop, 1935)',
    color: '#00f5ff',
  },
  memory: {
    id: 'memory',
    title: 'Memory Grid Matrix',
    domain: 'Visuospatial Working Memory & Pattern Encoding',
    anatomicalRegion: 'Hippocampus & Medial Temporal Lobe',
    lobe: 'Temporal Lobe',
    neurotransmitter: 'Acetylcholine (ACh)',
    realWorldTransfer: 'Remembering directions without looking at GPS; recalling where keys, wallets, or documents were placed.',
    clinicalParadigm: 'Corsi Block-Tapping & Spatial Matrix Span',
    color: '#10b981',
  },
  nback: {
    id: 'nback',
    title: 'Dual N-Back Sprint',
    domain: 'High-Load Multi-Modal Working Memory',
    anatomicalRegion: 'Intraparietal Sulcus & Frontoparietal Attentional Network',
    lobe: 'Parietal & Frontal Lobes',
    neurotransmitter: 'Glutamate & Norepinephrine',
    realWorldTransfer: 'Synthesizing data from spoken presentations while reading slides; complex mental arithmetic under time pressure.',
    clinicalParadigm: 'N-Back Executive Updating Task (Kirchner, 1958)',
    color: '#d946ef',
  },
  taskswitcher: {
    id: 'taskswitcher',
    title: 'Cognitive Task Switcher',
    domain: 'Cognitive Flexibility & Set-Shifting',
    anatomicalRegion: 'Orbitofrontal Cortex & Inferior Frontal Gyrus',
    lobe: 'Frontal Lobe',
    neurotransmitter: 'Dopamine (Cognitive Flexibility)',
    realWorldTransfer: 'Seamlessly switching between drafting an email and troubleshooting a spreadsheet without mental fog.',
    clinicalParadigm: 'Wisconsin Card Sorting & Task-Switch Cost Latency Paradigm',
    color: '#38bdf8',
  },
  taskmatrix: {
    id: 'taskmatrix',
    title: 'Logical Gate Matrix',
    domain: 'Fluid Reasoning & Deductive Logic',
    anatomicalRegion: 'Frontoparietal Network & Posterior Parietal Cortex',
    lobe: 'Parieto-Frontal Axis',
    neurotransmitter: 'Dopamine & Acetylcholine',
    realWorldTransfer: 'Spotting abstract trends in financial charts; solving architectural or programming logic puzzles.',
    clinicalParadigm: 'Raven’s Progressive Matrices',
    color: '#06b6d4',
  },
  speedmatch: {
    id: 'speedmatch',
    title: 'Saccadic Speed Match',
    domain: 'Perceptual Processing Speed & Visual Discrimination',
    anatomicalRegion: 'Primary Visual Cortex (V1/V2 Occipital) & Dorsal Stream',
    lobe: 'Occipital Lobe',
    neurotransmitter: 'Glutamate (High-Velocity Synaptic Transmission)',
    realWorldTransfer: 'Noticing brake lights ahead on the freeway half a second sooner; scanning a crowded terminal for your gate.',
    clinicalParadigm: 'Inspection Time & Saccadic Eye Discrimination',
    color: '#f59e0b',
  },
  spatialorientation: {
    id: 'spatialorientation',
    title: 'Spatial 3D Orientation',
    domain: 'Mental Rotation & Spatial Manipulation',
    anatomicalRegion: 'Superior Parietal Lobule & Precuneus',
    lobe: 'Parietal Lobe',
    neurotransmitter: 'Acetylcholine & Glutamate',
    realWorldTransfer: 'Packing luggage efficiently into a car trunk; navigating a 3D floor plan or CAD diagram.',
    clinicalParadigm: 'Shepard & Metzler Mental Rotation Paradigm (1971)',
    color: '#a855f7',
  },
  wordsynapse: {
    id: 'wordsynapse',
    title: 'Word Synapse Sprint',
    domain: 'Semantic Memory & Verbal Fluency',
    anatomicalRegion: 'Wernicke’s Area (Superior Temporal) & Broca’s Area',
    lobe: 'Temporal-Frontal Junction',
    neurotransmitter: 'Acetylcholine & Serotonin',
    realWorldTransfer: 'Quick recall of names, technical terminology, and articulation during impromptu public speaking.',
    clinicalParadigm: 'Controlled Oral Word Association Test (COWAT)',
    color: '#10b981',
  },
  coop: {
    id: 'coop',
    title: 'Parent-Child Duo Sync',
    domain: 'Shared Attention & Social Synchrony',
    anatomicalRegion: 'Cerebellar Hemispheres & Mirror Neuron Network',
    lobe: 'Cerebellum & Prefrontal Cortex',
    neurotransmitter: 'Oxytocin & GABA',
    realWorldTransfer: 'Interpersonal empathy, cooperative gaming, and collaborative timing during team tasks.',
    clinicalParadigm: 'Dual-EEG Inter-Brain Hyper-Scanning Synchrony',
    color: '#f43f5e',
  },
  kids: {
    id: 'kids',
    title: 'Kids Brain Zone',
    domain: 'Early Developmental Working Memory & Association',
    anatomicalRegion: 'Developing Neocortex & Sensorimotor Pathways',
    lobe: 'Full Cortical Network',
    neurotransmitter: 'Dopamine & Acetylcholine',
    realWorldTransfer: 'Building early kindergarten readiness, sustained focus during reading, and cheerful confidence.',
    clinicalParadigm: 'Gamified Developmental Psychometrics',
    color: '#ec4899',
  },
  matrixreasoning: {
    id: 'matrixreasoning',
    title: "Raven's Progressive Matrix Reasoning",
    domain: 'Fluid Intelligence (Gf) & Inductive Logic',
    anatomicalRegion: 'Frontoparietal Reasoning Circuit & Rostrolateral Prefrontal Cortex',
    lobe: 'Parieto-Frontal Axis',
    neurotransmitter: 'Dopamine & Acetylcholine',
    realWorldTransfer: 'Novel analytical problem solving without prior training; decomposing complex system failures in technology and finance.',
    clinicalParadigm: "Raven's Advanced Progressive Matrices (RAPM)",
    color: '#a855f7',
  },
  spatialgrid: {
    id: 'spatialgrid',
    title: 'Adaptive Spatial Grid Memory',
    domain: 'Working Memory Capacity (WMC) & Dynamic Trace',
    anatomicalRegion: 'Entorhinal-Hippocampal Axis & Posterior Parietal',
    lobe: 'Temporal & Parietal Lobes',
    neurotransmitter: 'Acetylcholine & Glutamate',
    realWorldTransfer: 'Maintaining mental maps while navigating unfamiliar cities; juggling multiple physical coordinate spaces simultaneously.',
    clinicalParadigm: 'Spatial Span & Corsi Dynamic Working Memory Test',
    color: '#6366f1',
  },
  symbolsearch: {
    id: 'symbolsearch',
    title: 'Rapid Symbol Search & Coding',
    domain: 'Processing Speed (Gs) & Perceptual Coding',
    anatomicalRegion: 'Occipital Striate Cortex (V1) & Primary Motor Strip (M1)',
    lobe: 'Occipital-Parietal Axis',
    neurotransmitter: 'Glutamate & Dopamine',
    realWorldTransfer: 'Rapid proofreading, high-speed code syntax scanning, and split-second emergency decision making.',
    clinicalParadigm: 'WAIS-IV Symbol Search & Digit Symbol Substitution Test (DSST)',
    color: '#10b981',
  },
  strooptask: {
    id: 'strooptask',
    title: 'Clinical Stroop Interference Probe',
    domain: 'Executive Inhibitory Control (EF)',
    anatomicalRegion: 'Anterior Cingulate Cortex (ACC) & Left Inferior Frontal Gyrus',
    lobe: 'Frontal Lobe',
    neurotransmitter: 'Norepinephrine & Dopamine',
    realWorldTransfer: 'Filtering out cognitive noise, overcoming automatic bias, and sustaining laser focus in chaotic environments.',
    clinicalParadigm: 'Golden Stroop Neuropsychological Test (1978)',
    color: '#06b6d4',
  },
  auditorypitch: {
    id: 'auditorypitch',
    title: 'Auditory Pitch Discrimination',
    domain: 'Auditory Sensory Processing & Tonotopic Acuity',
    anatomicalRegion: 'Superior Temporal Gyrus (STG) & Primary Auditory Cortex (A1)',
    lobe: 'Temporal Lobe',
    neurotransmitter: 'Acetylcholine & Glutamate',
    realWorldTransfer: 'Discerning subtle emotional inflections in voices, musical pitch accuracy, and hearing comprehension in noisy environments.',
    clinicalParadigm: 'Seashore Measures of Musical Talents & Auditory Frequency Difference Limen',
    color: '#06b6d4',
  },
  inhibitionimpulse: {
    id: 'inhibitionimpulse',
    title: 'Inhibition Impulse Control',
    domain: 'Prefrontal Motor Response Inhibition & Attentional Gating',
    anatomicalRegion: 'Ventrolateral Prefrontal Cortex (vlPFC) & Subthalamic Nucleus (STN)',
    lobe: 'Frontal Lobe',
    neurotransmitter: 'Dopamine & Norepinephrine',
    realWorldTransfer: 'Resisting impulsive decisions, overcoming automatic behavioral habits, and maintaining focus in high-stakes environments.',
    clinicalParadigm: 'Logan & Cowan Go / No-Go Motor Inhibition Paradigm',
    color: '#ef4444',
  },
  complexpattern: {
    id: 'complexpattern',
    title: 'Complex Pattern Recognition',
    domain: 'Abstract Relational Deduction & Fluid Intelligence (Gf)',
    anatomicalRegion: 'Rostrolateral Prefrontal Cortex (rlPFC) & Inferior Parietal Lobule',
    lobe: 'Parieto-Frontal Axis',
    neurotransmitter: 'Dopamine & Acetylcholine',
    realWorldTransfer: 'Synthesizing complex multi-layered system architectures, forecasting market trends, and spotting multi-variable anomalies.',
    clinicalParadigm: 'Raven’s Advanced Progressive Matrices (RAPM) Multi-Variable Series',
    color: '#8b5cf6',
  },
  prismmatch: {
    id: 'prismmatch',
    title: 'Prism Match Puzzle',
    domain: 'Problem Solving & Sequential Pattern Planning',
    anatomicalRegion: 'Dorsolateral Prefrontal Cortex (dlPFC) & Posterior Parietal Cortex',
    lobe: 'Frontal & Parietal Lobes',
    neurotransmitter: 'Dopamine & Acetylcholine',
    realWorldTransfer: 'Planning multi-step workflows, spotting visual patterns quickly, and optimizing resource budgets.',
    clinicalParadigm: 'Match-3 Combinatorial Look-Ahead & Planning Task',
    color: '#635BFF',
  },
  blockdrop: {
    id: 'blockdrop',
    title: 'Block Drop Puzzle',
    domain: 'Problem Solving & Dynamic Spatial Packing',
    anatomicalRegion: 'Superior Parietal Lobule & Premotor Cortex',
    lobe: 'Parietal & Frontal Lobes',
    neurotransmitter: 'Dopamine & Glutamate',
    realWorldTransfer: 'Fast spatial reasoning, mentally rotating objects, and staying calm under rising time pressure.',
    clinicalParadigm: 'Dynamic Polyomino Spatial Fit & Mental Rotation Paradigm',
    color: '#10B981',
  },
  pipeflow: {
    id: 'pipeflow',
    title: 'Pipe Flow Puzzle',
    domain: 'Problem Solving & Spatial Path Planning',
    anatomicalRegion: 'Anterior Prefrontal Cortex & Superior Parietal Lobule',
    lobe: 'Frontal & Parietal Lobes',
    neurotransmitter: 'Dopamine & Acetylcholine',
    realWorldTransfer: 'Routing workflows, avoiding bottlenecks, and holding multi-step spatial constraints in mind.',
    clinicalParadigm: 'Graph-Partition Path Connection & Full-Cover Planning Task',
    color: '#0284C7',
  },
  tileslide: {
    id: 'tileslide',
    title: 'Tile Slide Puzzle',
    domain: 'Problem Solving & Sequential State-Space Search',
    anatomicalRegion: 'Dorsolateral Prefrontal Cortex (dlPFC) & Premotor Areas',
    lobe: 'Frontal Lobe',
    neurotransmitter: 'Dopamine & Norepinephrine',
    realWorldTransfer: 'Working backward from a goal, sequencing dependent steps, and breaking complex goals into sub-tasks.',
    clinicalParadigm: 'Classic N-Puzzle Heuristic State-Space Planning Task',
    color: '#F97360',
  },
};

interface WhyThisGameModalProps {
  gameId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
}

export const WhyThisGameModal: React.FC<WhyThisGameModalProps> = ({
  gameId,
  isOpen,
  onClose,
  onBack,
  theme = 'neumorphic',
}) => {
  if (!isOpen || !gameId) return null;

  const data = GAME_NEUROSCIENCE_DATA[gameId] || GAME_NEUROSCIENCE_DATA.stroop;

  return (
    <ResponsiveModalShell
      isOpen={isOpen}
      onClose={onClose}
      onBack={onBack || onClose}
      onCancel={onClose}
      variant="dark"
      maxWidthClass="max-w-lg"
      title={data.title}
      subtitle="Clinical Psychometrics"
      icon={
        <span
          className="p-2 rounded-xl text-slate-950 font-black flex items-center justify-center"
          style={{ backgroundColor: data.color }}
        >
          <Brain className="w-5 h-5" />
        </span>
      }
      footer={
        <button
          type="button"
          onClick={onClose}
          className={`w-full py-3 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer font-mono ${
            theme === 'highcontrast'
              ? 'bg-yellow-400 hover:bg-yellow-300 text-slate-950'
              : 'bg-slate-800 hover:bg-slate-700 text-white'
          }`}
        >
          Got It, Let’s Train
        </button>
      }
    >
      <div className="space-y-3.5 text-xs">
        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Targeted Anatomical Circuit ({data.lobe})</span>
          </span>
          <p className="font-bold text-white text-sm">{data.anatomicalRegion}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[11px] text-amber-300">
            <span>Neurotransmitter:</span>
            <span className="font-bold text-white">{data.neurotransmitter}</span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-purple-400 uppercase font-bold flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" />
            <span>Cognitive Domain</span>
          </span>
          <p className="text-slate-200 font-semibold">{data.domain}</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
          <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Everyday Real-World Transfer</span>
          </span>
          <p className="text-slate-300 leading-relaxed">{data.realWorldTransfer}</p>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-400 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="break-words">Reference: {data.clinicalParadigm}</span>
        </div>
      </div>
    </ResponsiveModalShell>
  );
};

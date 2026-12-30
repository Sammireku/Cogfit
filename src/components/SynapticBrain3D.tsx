import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Brain,
  Sparkles,
  Zap,
  Activity,
  Layers,
  RotateCcw,
  CheckCircle2,
  Info,
  Maximize2,
  Flame,
  ArrowRight
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

export interface GameSynapticPathway {
  gameId: string;
  gameName: string;
  primaryRegionName: string;
  primaryLobe: 'frontal' | 'parietal' | 'temporal' | 'occipital' | 'cerebellum';
  targetRegionName: string;
  targetLobe: 'frontal' | 'parietal' | 'temporal' | 'occipital' | 'cerebellum';
  neurotransmitter: string;
  cellularEffect: string;
  colorHex: number;
  colorCss: string;
}

export const GAME_SYNAPTIC_MAPPINGS: Record<string, GameSynapticPathway> = {
  memory: {
    gameId: 'memory',
    gameName: 'Memory Grid Matrix',
    primaryRegionName: 'Hippocampus & Medial Temporal Lobe',
    primaryLobe: 'temporal',
    targetRegionName: 'Prefrontal Working Memory Hub',
    targetLobe: 'frontal',
    neurotransmitter: 'Acetylcholine (ACh)',
    cellularEffect: 'Long-Term Potentiation (LTP) & Synaptic Consolidation',
    colorHex: 0x10b981,
    colorCss: '#10b981',
  },
  stroop: {
    gameId: 'stroop',
    gameName: 'Stroop Color Clash',
    primaryRegionName: 'Anterior Cingulate & Prefrontal Cortex',
    primaryLobe: 'frontal',
    targetRegionName: 'Parietal Attentional Filter',
    targetLobe: 'parietal',
    neurotransmitter: 'Dopamine & Norepinephrine',
    cellularEffect: 'Inhibitory Control & Conflict Suppression',
    colorHex: 0x00f5ff,
    colorCss: '#00f5ff',
  },
  nback: {
    gameId: 'nback',
    gameName: 'Dual N-Back Sprint',
    primaryRegionName: 'Intraparietal Sulcus & Posterior Parietal',
    primaryLobe: 'parietal',
    targetRegionName: 'Dorsolateral Prefrontal Cortex',
    targetLobe: 'frontal',
    neurotransmitter: 'Glutamate & Norepinephrine',
    cellularEffect: 'Multi-Modal Buffer Updating & Executive Span',
    colorHex: 0xd946ef,
    colorCss: '#d946ef',
  },
  speedmatch: {
    gameId: 'speedmatch',
    gameName: 'Saccadic Speed Match',
    primaryRegionName: 'Primary Visual Cortex (V1/V2 Occipital)',
    primaryLobe: 'occipital',
    targetRegionName: 'Parietal Dorsal Stream',
    targetLobe: 'parietal',
    neurotransmitter: 'Glutamate (High-Velocity Transmission)',
    cellularEffect: 'Saccadic Eye Coordination & Feature Discrimination',
    colorHex: 0xf59e0b,
    colorCss: '#f59e0b',
  },
  taskswitcher: {
    gameId: 'taskswitcher',
    gameName: 'Cognitive Task Switcher',
    primaryRegionName: 'Orbitofrontal & Inferior Frontal Gyrus',
    primaryLobe: 'frontal',
    targetRegionName: 'Temporal Semantic Knowledge Store',
    targetLobe: 'temporal',
    neurotransmitter: 'Dopamine (Cognitive Flexibility)',
    cellularEffect: 'Set-Shifting & Executive Rule Re-encoding',
    colorHex: 0x38bdf8,
    colorCss: '#38bdf8',
  },
  taskmatrix: {
    gameId: 'taskmatrix',
    gameName: 'Logical Gate Matrix',
    primaryRegionName: 'Frontoparietal Attentional Network',
    primaryLobe: 'frontal',
    targetRegionName: 'Parietal Coordinate Calculator',
    targetLobe: 'parietal',
    neurotransmitter: 'Dopamine & Acetylcholine',
    cellularEffect: 'Multi-Gate Boolean Span & Deductive Reasoning',
    colorHex: 0x06b6d4,
    colorCss: '#06b6d4',
  },
  wordsynapse: {
    gameId: 'wordsynapse',
    gameName: 'Word Synapse Sprint',
    primaryRegionName: 'Wernicke’s Area (Superior Temporal Gyrus)',
    primaryLobe: 'temporal',
    targetRegionName: 'Broca’s Area (Inferior Frontal Gyrus)',
    targetLobe: 'frontal',
    neurotransmitter: 'Acetylcholine & Serotonin',
    cellularEffect: 'Rapid Lexical Retrieval & Phonological Routing',
    colorHex: 0x10b981,
    colorCss: '#10b981',
  },
  spatialorientation: {
    gameId: 'spatialorientation',
    gameName: 'Spatial 3D Orientation',
    primaryRegionName: 'Precuneus & Superior Parietal Lobule',
    primaryLobe: 'parietal',
    targetRegionName: 'Occipital Spatial Coordinate Stream',
    targetLobe: 'occipital',
    neurotransmitter: 'Acetylcholine & Glutamate',
    cellularEffect: 'Mental Rotation & Egocentric Reference Transformation',
    colorHex: 0xa855f7,
    colorCss: '#a855f7',
  },
  coop: {
    gameId: 'coop',
    gameName: 'Parent-Child Duo Sync',
    primaryRegionName: 'Cerebellar Hemispheres & Mirror Motor Axis',
    primaryLobe: 'cerebellum',
    targetRegionName: 'Prefrontal Social Empathy Hub',
    targetLobe: 'frontal',
    neurotransmitter: 'GABA & Oxytocin (Inter-brain Synchrony)',
    cellularEffect: 'Micro-Timing Error Correction & Synchronous Neural Coupling',
    colorHex: 0xf43f5e,
    colorCss: '#f43f5e',
  },
  matrixreasoning: {
    gameId: 'matrixreasoning',
    gameName: "Raven's Matrix Deduction",
    primaryRegionName: 'Frontoparietal Fluid Reasoning Hub',
    primaryLobe: 'frontal',
    targetRegionName: 'Parietal Pattern Relational Store',
    targetLobe: 'parietal',
    neurotransmitter: 'Dopamine & Acetylcholine',
    cellularEffect: 'Inductive Pattern Synthesis & Relational Abstraction',
    colorHex: 0xa855f7,
    colorCss: '#a855f7',
  },
  spatialgrid: {
    gameId: 'spatialgrid',
    gameName: 'Adaptive Spatial Grid Memory',
    primaryRegionName: 'Hippocampus & Medial Temporal Cortex',
    primaryLobe: 'temporal',
    targetRegionName: 'Posterior Parietal Spatial Buffer',
    targetLobe: 'parietal',
    neurotransmitter: 'Acetylcholine & Glutamate',
    cellularEffect: 'Dynamic Grid Retention & Visuospatial Working Span',
    colorHex: 0x6366f1,
    colorCss: '#6366f1',
  },
  symbolsearch: {
    gameId: 'symbolsearch',
    gameName: 'Rapid Symbol Coding & Search',
    primaryRegionName: 'Primary & Secondary Visual Cortex (V1-V4)',
    primaryLobe: 'occipital',
    targetRegionName: 'Parieto-Frontal Motor Response Hub',
    targetLobe: 'parietal',
    neurotransmitter: 'Glutamate & Dopamine',
    cellularEffect: 'High-Speed Feature Extraction & Rapid Motor Translation',
    colorHex: 0x10b981,
    colorCss: '#10b981',
  },
  strooptask: {
    gameId: 'strooptask',
    gameName: 'Clinical Stroop Inhibition Probe',
    primaryRegionName: 'Anterior Cingulate Cortex (ACC)',
    primaryLobe: 'frontal',
    targetRegionName: 'Dorsolateral Prefrontal Inhibitory Axis',
    targetLobe: 'frontal',
    neurotransmitter: 'Norepinephrine & Dopamine',
    cellularEffect: 'Interference Suppression & High-Demand Attentional Gating',
    colorHex: 0x06b6d4,
    colorCss: '#06b6d4',
  },
  kids: {
    gameId: 'kids',
    gameName: 'Junior Multi-Modal Brain Zone',
    primaryRegionName: 'Cerebellar Hemispheres & Sensorimotor Axis',
    primaryLobe: 'cerebellum',
    targetRegionName: 'Prefrontal Playful Cognition Network',
    targetLobe: 'frontal',
    neurotransmitter: 'Dopamine & Serotonin',
    cellularEffect: 'Early Neural Myelination & Cross-Modal Plasticity',
    colorHex: 0xec4899,
    colorCss: '#ec4899',
  },
  auditorypitch: {
    gameId: 'auditorypitch',
    gameName: 'Auditory Pitch Discrimination',
    primaryRegionName: 'Superior Temporal Gyrus & Auditory Cortex (A1)',
    primaryLobe: 'temporal',
    targetRegionName: 'Inferior Colliculus & Tonotopic Core',
    targetLobe: 'temporal',
    neurotransmitter: 'Acetylcholine & Glutamate',
    cellularEffect: 'Tonotopic Frequency Limen & Micro-Tonal Distinction',
    colorHex: 0x06b6d4,
    colorCss: '#06b6d4',
  },
  inhibitionimpulse: {
    gameId: 'inhibitionimpulse',
    gameName: 'Inhibition Impulse Control',
    primaryRegionName: 'Ventrolateral Prefrontal Cortex (vlPFC)',
    primaryLobe: 'frontal',
    targetRegionName: 'Subthalamic Nucleus & Basal Ganglia Hyperdirect Axis',
    targetLobe: 'frontal',
    neurotransmitter: 'Dopamine & Norepinephrine',
    cellularEffect: 'Motor Action Cancellation & Prepotent Response Gating',
    colorHex: 0xef4444,
    colorCss: '#ef4444',
  },
  complexpattern: {
    gameId: 'complexpattern',
    gameName: 'Complex Pattern Recognition',
    primaryRegionName: 'Rostrolateral Prefrontal Cortex (rlPFC)',
    primaryLobe: 'frontal',
    targetRegionName: 'Inferior Parietal Intraparietal Relational Axis',
    targetLobe: 'parietal',
    neurotransmitter: 'Dopamine & Acetylcholine',
    cellularEffect: 'Hierarchical Multi-Relational Synthesis & Rule Induction',
    colorHex: 0x8b5cf6,
    colorCss: '#8b5cf6',
  },
};

interface SynapticBrain3DProps {
  currentBPI?: number;
  currentTier?: number;
  unlockedTodayLevel?: number;
  activeGame?: string;
  theme?: 'playful' | 'neumorphic' | 'highcontrast';
  lastCompletedGame?: {
    gameId: string;
    gameTitle?: string;
    score?: number;
    timestamp: number;
  } | null;
  onLaunchGame?: (gameId: string) => void;
  onOpenWhyThisGame?: (gameId: string) => void;
}

export interface LobeGameDetail {
  id: string;
  name: string;
  domain: string;
  metricLabel: string;
}

interface LobeInfo {
  id: string;
  name: string;
  color: string;
  hex: number;
  games: string[];
  gameDetails: LobeGameDetail[];
  neurotransmitter: string;
  role: string;
  densityPercent: number;
}

const LOBE_DEFINITIONS: Record<string, LobeInfo> = {
  frontal: {
    id: 'frontal',
    name: 'Prefrontal Cortex & Frontal Lobe',
    color: '#00f5ff',
    hex: 0x00f5ff,
    games: ['Stroop Interference', 'Task Switcher', 'Task Matrix', "Raven's Matrix", 'Clinical Stroop Probe'],
    gameDetails: [
      { id: 'stroop', name: 'Stroop Color Clash', domain: 'Inhibitory Control & Selective Focus', metricLabel: '< 390ms Latency' },
      { id: 'taskswitcher', name: 'Cognitive Task Switcher', domain: 'Rule Set-Shifting & Flexibility', metricLabel: 'Zero Switch Cost' },
      { id: 'taskmatrix', name: 'Logical Gate Matrix', domain: 'Deductive Boolean Reasoning', metricLabel: 'Tier 5 Matrix' },
      { id: 'matrixreasoning', name: "Raven's Matrix Reasoning", domain: 'Fluid Intelligence (Gf) Abstraction', metricLabel: 'Beta +1.2 Pattern' },
      { id: 'strooptask', name: 'Clinical Stroop Probe', domain: 'High-Demand Attentional Inhibition', metricLabel: 'Dynamic IRT EF' },
    ],
    neurotransmitter: 'Dopamine (Executive Drive)',
    role: 'Cognitive flexibility, set-shifting, working memory manipulation & inhibitory control.',
    densityPercent: 88,
  },
  parietal: {
    id: 'parietal',
    name: 'Parietal Lobe (Spatial & Math)',
    color: '#d946ef',
    hex: 0xd946ef,
    games: ['Task Matrix', 'Spatial Orientation', 'Dual N-Back', 'Adaptive Spatial Grid'],
    gameDetails: [
      { id: 'spatialorientation', name: 'Spatial 3D Orientation', domain: 'Mental Rotation & 3D Coordinates', metricLabel: '94% Angle Match' },
      { id: 'nback', name: 'Dual N-Back Sprint', domain: 'Executive Buffer Manipulation', metricLabel: '2-Back Multi-Modal' },
      { id: 'taskmatrix', name: 'Logical Gate Matrix', domain: 'Spatial Pattern Inductive Logic', metricLabel: 'High Working Span' },
      { id: 'spatialgrid', name: 'Adaptive Spatial Grid', domain: 'Spatial Working Memory Capacity (WMC)', metricLabel: 'Level 5 Span' },
    ],
    neurotransmitter: 'Norepinephrine (Alertness & Attention)',
    role: 'Visuospatial coordinate transformation, mental rotation & quantitative processing.',
    densityPercent: 82,
  },
  temporal: {
    id: 'temporal',
    name: 'Temporal Lobe & Hippocampus',
    color: '#10b981',
    hex: 0x10b981,
    games: ['Memory Grid', 'Word Synapse', 'Adaptive Spatial Grid'],
    gameDetails: [
      { id: 'memory', name: 'Memory Grid Matrix', domain: 'Visuospatial Working Memory Span', metricLabel: 'Level 4 Span' },
      { id: 'wordsynapse', name: 'Word Synapse Sprint', domain: 'Semantic Retrieval & Fluency', metricLabel: '14 Synapses/min' },
      { id: 'spatialgrid', name: 'Adaptive Spatial Grid', domain: 'Hippocampal Memory Consolidation', metricLabel: 'Coordinate Trace' },
    ],
    neurotransmitter: 'Acetylcholine (Synaptic Encoding)',
    role: 'Episodic memory consolidation, lexical retrieval & semantic neural networks.',
    densityPercent: 79,
  },
  occipital: {
    id: 'occipital',
    name: 'Occipital Lobe (Visual Processing)',
    color: '#f59e0b',
    hex: 0xf59e0b,
    games: ['Speed Match', 'Rapid Symbol Search', 'Spatial 3D Orientation'],
    gameDetails: [
      { id: 'speedmatch', name: 'Saccadic Speed Match', domain: 'Perceptual Speed & Visual Discrimination', metricLabel: '320ms Rapid Scan' },
      { id: 'symbolsearch', name: 'Rapid Symbol Search', domain: 'Digit-Symbol Coding & Processing Speed (Gs)', metricLabel: '480ms Match' },
      { id: 'spatialorientation', name: 'Spatial 3D Orientation', domain: 'Visual Coordinate Transformation', metricLabel: '94% Precision' },
    ],
    neurotransmitter: 'Glutamate (Fast Sensory Transmission)',
    role: 'Ultra-fast visual feature discrimination, edge detection & spatial contrast.',
    densityPercent: 91,
  },
  cerebellum: {
    id: 'cerebellum',
    name: 'Cerebellum & Brainstem Axis',
    color: '#f43f5e',
    hex: 0xf43f5e,
    games: ['Parent-Child Duo Sync', 'Junior Brain Zone'],
    gameDetails: [
      { id: 'coop', name: 'Parent-Child Duo Sync', domain: 'Social Inter-Brain Synchrony', metricLabel: '98% Coupled Timing' },
      { id: 'kids', name: 'Junior Brain Zone', domain: 'Sensorimotor & Early Plasticity Play', metricLabel: 'Multimodal Fun' },
    ],
    neurotransmitter: 'GABA (Motor Timing & Inhibition)',
    role: 'Micro-timing coordination, motor error correction & dual-player synchrony.',
    densityPercent: 85,
  },
};

export const SynapticBrain3D: React.FC<SynapticBrain3DProps> = ({
  currentBPI = 680,
  currentTier = 5,
  unlockedTodayLevel = 2,
  activeGame = 'stroop',
  theme = 'neumorphic',
  lastCompletedGame = null,
  onLaunchGame,
  onOpenWhyThisGame,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedLobe, setSelectedLobe] = useState<string>('frontal');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [activeSynapseCount, setActiveSynapseCount] = useState<number>(1420);

  // Active Firing State
  const [activeFiringPathway, setActiveFiringPathway] = useState<GameSynapticPathway | null>(null);
  const [firingRemainingSeconds, setFiringRemainingSeconds] = useState<number>(0);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const brainGroupRef = useRef<THREE.Group | null>(null);
  const firingEffectsGroupRef = useRef<THREE.Group | null>(null);
  const firingLightRef = useRef<THREE.PointLight | null>(null);
  const lobePointsRef = useRef<Record<string, THREE.Vector3[]>>({
    frontal: [],
    parietal: [],
    temporal: [],
    occipital: [],
    cerebellum: [],
  });

  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pulseParticlesRef = useRef<Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; t: number; speed: number }>>([]);
  const firingPulsesRef = useRef<Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; t: number; speed: number }>>([]);

  // Initialize WebGL Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 540;

    // Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    const baseDistance = aspect < 1 ? 28 / aspect : 28;
    camera.position.set(0, 0, baseDistance);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Root Brain Transformation Group - Centered and scaled 1.7x
    const brainGroup = new THREE.Group();
    brainGroup.position.set(0, 0.2, 0); // Center brain's geometric mass to origin (0, 0, 0)
    brainGroup.scale.set(1.7, 1.7, 1.7); // 1.7x bigger than the baseline scale
    scene.add(brainGroup);
    brainGroupRef.current = brainGroup;

    // Firing Effects Dedicated Group
    const firingEffectsGroup = new THREE.Group();
    brainGroup.add(firingEffectsGroup);
    firingEffectsGroupRef.current = firingEffectsGroup;

    // Ambient & Point Lighting calibrated for 1.7x model
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x00f5ff, 2.5, 75);
    pointLight.position.set(17, 22, 22);
    scene.add(pointLight);

    const secondaryLight = new THREE.PointLight(0xd946ef, 2.5, 75);
    secondaryLight.position.set(-17, -17, 22);
    scene.add(secondaryLight);

    // Dynamic Firing Flash Light
    const firingLight = new THREE.PointLight(0xffffff, 0, 60);
    firingLight.position.set(0, 0, 16);
    scene.add(firingLight);
    firingLightRef.current = firingLight;

    // 1. GENERATE ANATOMICAL BRAIN POINT CLOUD (Neurons)
    const particleCount = 2200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const lobePoints: Record<string, THREE.Vector3[]> = {
      frontal: [],
      parietal: [],
      temporal: [],
      occipital: [],
      cerebellum: [],
    };

    let idx = 0;
    for (let i = 0; i < particleCount; i++) {
      const hemisphere = Math.random() > 0.5 ? 1 : -1;
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(Math.random() * 2 - 1);

      let rx = 5.2 + (Math.random() - 0.5) * 1.2;
      let ry = 4.6 + (Math.random() - 0.5) * 1.0;
      let rz = 6.4 + (Math.random() - 0.5) * 1.4;

      let x = rx * Math.sin(v) * Math.cos(u) * 0.85;
      let y = ry * Math.sin(v) * Math.sin(u) * 0.9;
      let z = rz * Math.cos(v);

      x = x + hemisphere * 0.9;

      const gyriNoise = Math.sin(x * 1.8) * Math.cos(y * 1.8) * Math.sin(z * 1.4) * 0.45;
      x += gyriNoise * 0.5;
      y += gyriNoise * 0.5;
      z += gyriNoise * 0.5;

      if (y < -2.2) {
        y *= 0.75;
        x *= 0.8;
      }

      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;

      let lobeKey = 'frontal';
      let lobeColor = new THREE.Color(LOBE_DEFINITIONS.frontal.hex);

      if (z > 1.8) {
        lobeKey = 'frontal';
        lobeColor = new THREE.Color(LOBE_DEFINITIONS.frontal.hex);
      } else if (y > 1.0 && z <= 1.8 && z >= -2.0) {
        lobeKey = 'parietal';
        lobeColor = new THREE.Color(LOBE_DEFINITIONS.parietal.hex);
      } else if (y <= 1.0 && y >= -2.5 && z <= 1.5 && z >= -2.0) {
        lobeKey = 'temporal';
        lobeColor = new THREE.Color(LOBE_DEFINITIONS.temporal.hex);
      } else if (z < -2.0 && y > -1.5) {
        lobeKey = 'occipital';
        lobeColor = new THREE.Color(LOBE_DEFINITIONS.occipital.hex);
      } else {
        lobeKey = 'cerebellum';
        lobeColor = new THREE.Color(LOBE_DEFINITIONS.cerebellum.hex);
      }

      lobePoints[lobeKey].push(new THREE.Vector3(x, y, z));

      colors[idx] = lobeColor.r;
      colors[idx + 1] = lobeColor.g;
      colors[idx + 2] = lobeColor.b;

      sizes[i] = Math.random() * 0.25 + 0.12;
      idx += 3;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.35,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, particleMaterial);
    brainGroup.add(particles);

    lobePointsRef.current = lobePoints;

    // 2. BASELINE AXON TRACTS
    const pathwayGroup = new THREE.Group();
    brainGroup.add(pathwayGroup);

    const pathwayPairs = [
      { from: 'frontal', to: 'parietal', color: 0x00f5ff },
      { from: 'frontal', to: 'temporal', color: 0x10b981 },
      { from: 'parietal', to: 'occipital', color: 0xf59e0b },
      { from: 'temporal', to: 'parietal', color: 0xd946ef },
      { from: 'cerebellum', to: 'frontal', color: 0xf43f5e },
      { from: 'occipital', to: 'frontal', color: 0x38bdf8 },
      { from: 'temporal', to: 'cerebellum', color: 0xec4899 },
    ];

    const pulseList: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; t: number; speed: number }> = [];

    pathwayPairs.forEach((pair) => {
      const fromList = lobePoints[pair.from];
      const toList = lobePoints[pair.to];
      if (!fromList?.length || !toList?.length) return;

      const tractCount = 4;
      for (let t = 0; t < tractCount; t++) {
        const start = fromList[Math.floor(Math.random() * fromList.length)];
        const end = toList[Math.floor(Math.random() * toList.length)];

        const mid = new THREE.Vector3()
          .addVectors(start, end)
          .multiplyScalar(0.5)
          .multiplyScalar(0.7);

        const curve = new THREE.CatmullRomCurve3([start, mid, end]);
        const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.035, 6, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: pair.color,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
        });
        const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
        pathwayGroup.add(tubeMesh);

        // Action potential pulse
        const pulseGeo = new THREE.SphereGeometry(0.1, 6, 6);
        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          blending: THREE.AdditiveBlending,
        });
        const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
        pulseMesh.position.copy(start);
        pathwayGroup.add(pulseMesh);

        pulseList.push({
          mesh: pulseMesh,
          curve,
          t: Math.random(),
          speed: 0.005 + Math.random() * 0.008,
        });
      }
    });

    pulseParticlesRef.current = pulseList;

    // Mouse Controls
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current || !brainGroupRef.current) return;
      const deltaX = e.clientX - previousMousePositionRef.current.x;
      const deltaY = e.clientY - previousMousePositionRef.current.y;

      brainGroupRef.current.rotation.y += deltaX * 0.008;
      brainGroupRef.current.rotation.x += deltaY * 0.008;

      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    // Touch Support
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDraggingRef.current = true;
        previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || !brainGroupRef.current || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - previousMousePositionRef.current.x;
      const deltaY = e.touches[0].clientY - previousMousePositionRef.current.y;

      brainGroupRef.current.rotation.y += deltaX * 0.01;
      brainGroupRef.current.rotation.x += deltaY * 0.01;

      previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onTouchEnd = () => {
      isDraggingRef.current = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    domElement.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // Animation Loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (brainGroupRef.current && isRotating && !isDraggingRef.current) {
        brainGroupRef.current.rotation.y += 0.0035;
      }

      // Animate baseline pulses
      pulseList.forEach((pulse) => {
        pulse.t += pulse.speed;
        if (pulse.t > 1) pulse.t = 0;
        const pos = pulse.curve.getPoint(pulse.t);
        pulse.mesh.position.copy(pos);
      });

      // Animate high-speed firing pulses
      firingPulsesRef.current.forEach((fp) => {
        fp.t += fp.speed;
        if (fp.t > 1) fp.t = 0;
        const pos = fp.curve.getPoint(fp.t);
        fp.mesh.position.copy(pos);
      });

      renderer.render(scene, camera);
    };

    animate();

    const onDoubleClick = () => {
      triggerHaptic('tap');
      if (brainGroupRef.current) {
        brainGroupRef.current.rotation.set(0, 0, 0);
      }
    };

    domElement.addEventListener('dblclick', onDoubleClick);

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const newWidth = container.clientWidth || 600;
      const newHeight = container.clientHeight || 540;
      const newAspect = newWidth / newHeight;
      cameraRef.current.aspect = newAspect;
      const distance = newAspect < 1 ? 28 / newAspect : 28;
      cameraRef.current.position.set(0, 0, distance);
      cameraRef.current.lookAt(0, 0, 0);
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      domElement.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.dispose();
      geometry.dispose();
      particleMaterial.dispose();
    };
  }, []);

  // Trigger high-intensity synaptic firing between mapped regions
  const triggerSynapticFiring = (gameKey: string) => {
    const pathway = GAME_SYNAPTIC_MAPPINGS[gameKey] || GAME_SYNAPTIC_MAPPINGS.memory;
    const firingGroup = firingEffectsGroupRef.current;
    const lobePoints = lobePointsRef.current;

    if (!firingGroup || !lobePoints) return;

    triggerHaptic('levelUp');
    setActiveFiringPathway(pathway);
    setSelectedLobe(pathway.primaryLobe);
    setFiringRemainingSeconds(4);

    // 1. Clear previous firing effects
    while (firingGroup.children.length > 0) {
      firingGroup.remove(firingGroup.children[0]);
    }
    firingPulsesRef.current = [];

    const fromList = lobePoints[pathway.primaryLobe];
    const toList = lobePoints[pathway.targetLobe];

    if (!fromList?.length || !toList?.length) return;

    // 2. Light flare
    if (firingLightRef.current) {
      firingLightRef.current.color = new THREE.Color(pathway.colorHex);
      firingLightRef.current.intensity = 5;
      setTimeout(() => {
        if (firingLightRef.current) firingLightRef.current.intensity = 0;
      }, 3500);
    }

    // 3. Spawn 12 radiant glowing axon beams between regions
    const newFiringPulses: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; t: number; speed: number }> = [];

    for (let i = 0; i < 12; i++) {
      const start = fromList[Math.floor(Math.random() * fromList.length)];
      const end = toList[Math.floor(Math.random() * toList.length)];

      const mid = new THREE.Vector3()
        .addVectors(start, end)
        .multiplyScalar(0.5)
        .multiplyScalar(0.65);

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);

      // Glowing Tube Mesh
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.09, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: pathway.colorHex,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      firingGroup.add(tubeMesh);

      // High-Velocity Traveling Action Potentials
      const pulseGeo = new THREE.SphereGeometry(0.22, 8, 8);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        blending: THREE.AdditiveBlending,
      });
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
      pulseMesh.position.copy(start);
      firingGroup.add(pulseMesh);

      newFiringPulses.push({
        mesh: pulseMesh,
        curve,
        t: Math.random(),
        speed: 0.02 + Math.random() * 0.025, // 3-4x faster than ambient pulses
      });
    }

    // 4. Spark Particle Explosion at Primary Hub (e.g. Hippocampus)
    const sparkCount = 180;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkCenter = fromList[Math.floor(Math.random() * fromList.length)] || new THREE.Vector3(0, 0, 0);

    for (let s = 0; s < sparkCount; s++) {
      sparkPos[s * 3] = sparkCenter.x + (Math.random() - 0.5) * 2.5;
      sparkPos[s * 3 + 1] = sparkCenter.y + (Math.random() - 0.5) * 2.5;
      sparkPos[s * 3 + 2] = sparkCenter.z + (Math.random() - 0.5) * 2.5;
    }

    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.35,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
    });
    const sparkMesh = new THREE.Points(sparkGeo, sparkMat);
    firingGroup.add(sparkMesh);

    firingPulsesRef.current = newFiringPulses;

    // Smoothly rotate toward the firing lobe
    if (brainGroupRef.current) {
      if (pathway.primaryLobe === 'temporal') brainGroupRef.current.rotation.set(0.2, Math.PI / 2, 0);
      else if (pathway.primaryLobe === 'frontal') brainGroupRef.current.rotation.set(0.1, 0, 0);
      else if (pathway.primaryLobe === 'parietal') brainGroupRef.current.rotation.set(0.4, 0, 0);
      else if (pathway.primaryLobe === 'occipital') brainGroupRef.current.rotation.set(0.1, Math.PI, 0);
      else if (pathway.primaryLobe === 'cerebellum') brainGroupRef.current.rotation.set(-0.4, Math.PI, 0);
    }
  };

  // Auto-trigger when a completed game prop is passed
  useEffect(() => {
    if (lastCompletedGame?.gameId) {
      triggerSynapticFiring(lastCompletedGame.gameId);
    }
  }, [lastCompletedGame?.timestamp]);

  // Countdown timer for active firing state
  useEffect(() => {
    if (firingRemainingSeconds <= 0) {
      setActiveFiringPathway(null);
      return;
    }

    const timer = setInterval(() => {
      setFiringRemainingSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [firingRemainingSeconds]);

  // Update Synapse count based on BPI
  useEffect(() => {
    setActiveSynapseCount(Math.round(currentBPI * 2.15));
  }, [currentBPI]);

  const activeLobe = LOBE_DEFINITIONS[selectedLobe] || LOBE_DEFINITIONS.frontal;

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-6 space-y-5 shadow-2xl relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div
        className="absolute top-0 right-1/4 w-72 h-72 rounded-full blur-[100px] pointer-events-none opacity-25 transition-all duration-700"
        style={{ backgroundColor: activeFiringPathway ? activeFiringPathway.colorCss : activeLobe.color }}
      />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4 relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Brain className="w-5 h-5 text-cyan-400 animate-pulse" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>3D Synaptic Brain Model</span>
              <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded-full uppercase font-bold">
                Real-Time Firing &amp; LTP
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Interactive cortical map visualizing live synaptic action potentials and regional myelination.
          </p>
        </div>

        {/* HUD Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              triggerHaptic('tap');
              if (brainGroupRef.current) {
                brainGroupRef.current.rotation.set(0, 0, 0);
              }
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer shadow-sm"
            title="Center 3D brain model and reset orientation"
          >
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Center Brain (1.7x)</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('tap');
              setIsRotating(!isRotating);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
              isRotating
                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
            <span>{isRotating ? 'Auto-Orbit: ON' : 'Orbit: Paused'}</span>
          </button>

          <div className="text-right px-3 py-1 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[9px] font-mono text-slate-400 block uppercase">Active Synapses</span>
            <span className="text-xs font-mono font-black text-cyan-400">
              {activeSynapseCount.toLocaleString()} / 2,500
            </span>
          </div>
        </div>
      </div>

      {/* 3D WebGL Canvas Stage - Centered & 1.7x Enhanced Viewport */}
      <div className="relative w-full h-[540px] sm:h-[600px] rounded-3xl bg-gradient-to-b from-slate-900/80 via-slate-950 to-black border border-slate-800/80 overflow-hidden cursor-grab active:cursor-grabbing flex items-center justify-center shadow-2xl">
        <div ref={mountRef} className="w-full h-full flex items-center justify-center" />

        {/* Drag Hint Overlay & 1.7x Scale Badge */}
        <div className="absolute bottom-3 left-3 bg-slate-950/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-800 text-[10px] font-mono text-slate-300 pointer-events-none flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>👆 Drag to rotate • Double-click to center • <strong>1.7x Zoom Centered</strong></span>
        </div>

        {/* Synaptic Firing Live Banner Alert */}
        {activeFiringPathway && (
          <div className="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-md bg-slate-950/90 backdrop-blur-md p-3.5 rounded-2xl border-2 border-emerald-500/60 text-white shadow-2xl space-y-1.5 animate-in slide-in-from-top duration-300 z-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Zap className="w-4 h-4 fill-current animate-bounce" />
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 font-mono">
                  Synaptic Firing Triggered ({firingRemainingSeconds}s)
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                +24% Myelination
              </span>
            </div>

            <p className="text-xs font-bold text-white">
              {activeFiringPathway.gameName} stimulated{' '}
              <span className="text-emerald-300 underline underline-offset-2">
                {activeFiringPathway.primaryRegionName}
              </span>
            </p>

            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-300">
              <span>Path: {activeFiringPathway.primaryLobe.toUpperCase()}</span>
              <ArrowRight className="w-3 h-3 text-emerald-400" />
              <span>{activeFiringPathway.targetLobe.toUpperCase()}</span>
              <span className="text-slate-500">·</span>
              <span className="text-amber-300 font-bold">{activeFiringPathway.neurotransmitter}</span>
            </div>
          </div>
        )}

        {/* Live Pathway Neurotransmitter Indicator */}
        <div className="absolute top-3 right-3 bg-slate-950/85 backdrop-blur-md p-3 rounded-2xl border border-slate-800 max-w-[210px] text-right pointer-events-none space-y-1 shadow-lg">
          <span className="text-[9px] font-mono text-slate-400 uppercase block font-bold">
            Cortical Region
          </span>
          <div className="flex items-center justify-end gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full animate-ping"
              style={{ backgroundColor: activeLobe.color }}
            />
            <span className="text-xs font-black text-white">{activeLobe.name.split(' ')[0]}</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 block font-semibold">
            {activeLobe.densityPercent}% Synaptic Density
          </span>
        </div>
      </div>

      {/* SYNAPTIC FIRING TESTER BUTTONS (Game -> Brain Region Mappings) */}
      <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider font-mono text-white">
              Animate Synaptic Firing by Game Module:
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Click any module to trigger glowing axon beams &amp; regional LTP
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {[
            { id: 'memory', label: '🧠 Memory ➔ Hippocampus', color: 'text-emerald-400' },
            { id: 'stroop', label: '⚡ Stroop ➔ Prefrontal', color: 'text-cyan-400' },
            { id: 'nback', label: '🎯 Dual N-Back ➔ Parietal', color: 'text-fuchsia-400' },
            { id: 'speedmatch', label: '👁️ Speed Match ➔ Occipital', color: 'text-amber-400' },
            { id: 'taskswitcher', label: '🔄 Switcher ➔ Frontal', color: 'text-sky-400' },
            { id: 'taskmatrix', label: '🧩 Matrix ➔ Frontoparietal', color: 'text-teal-400' },
            { id: 'wordsynapse', label: '📖 Word Synapse ➔ Temporal', color: 'text-green-400' },
            { id: 'spatialorientation', label: '📐 Spatial 3D ➔ Precuneus', color: 'text-purple-400' },
            { id: 'matrixreasoning', label: '🔮 Raven Matrix ➔ Fluid Gf', color: 'text-violet-400' },
            { id: 'spatialgrid', label: '🌐 Spatial Grid ➔ Parietal WMC', color: 'text-indigo-400' },
            { id: 'symbolsearch', label: '🔣 Symbol Search ➔ Occipital Gs', color: 'text-emerald-300' },
            { id: 'strooptask', label: '🎯 Stroop Probe ➔ Prefrontal EF', color: 'text-cyan-300' },
            { id: 'auditorypitch', label: '🎵 Pitch ➔ Auditory A1 (Ga)', color: 'text-cyan-400' },
            { id: 'inhibitionimpulse', label: '🛑 Go/No-Go ➔ vlPFC & STN', color: 'text-red-400' },
            { id: 'complexpattern', label: '🧬 Pattern ➔ Frontoparietal', color: 'text-purple-300' },
            { id: 'coop', label: '🤝 Co-Op ➔ Cerebellum', color: 'text-rose-400' },
            { id: 'kids', label: '🎈 Kids Zone ➔ Sensorimotor', color: 'text-pink-400' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => triggerSynapticFiring(item.id)}
              className="px-3 py-2 bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl text-left text-xs font-bold font-mono transition-all flex items-center justify-between cursor-pointer group"
            >
              <span className={`truncate ${item.color}`}>{item.label}</span>
              <Sparkles className="w-3 h-3 text-slate-500 group-hover:text-amber-400 shrink-0 ml-1" />
            </button>
          ))}
        </div>
      </div>

      {/* Lobe Selection Tabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>Inspect Cortical Lobes &amp; Neurochemistry:</span>
          </span>
          <span className="text-[11px] font-mono text-cyan-400">
            Current Tier {currentTier} • BPI {currentBPI}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {Object.values(LOBE_DEFINITIONS).map((lobe) => {
            const isSelected = selectedLobe === lobe.id;
            return (
              <button
                key={lobe.id}
                onClick={() => {
                  triggerHaptic('tap');
                  setSelectedLobe(lobe.id);
                  if (brainGroupRef.current) {
                    if (lobe.id === 'frontal') brainGroupRef.current.rotation.set(0.1, 0, 0);
                    else if (lobe.id === 'occipital') brainGroupRef.current.rotation.set(0.1, Math.PI, 0);
                    else if (lobe.id === 'temporal') brainGroupRef.current.rotation.set(0.2, Math.PI / 2, 0);
                    else if (lobe.id === 'parietal') brainGroupRef.current.rotation.set(0.5, 0, 0);
                    else if (lobe.id === 'cerebellum') brainGroupRef.current.rotation.set(-0.5, Math.PI, 0);
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-2 shadow-lg'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
                style={{
                  borderColor: isSelected ? lobe.color : undefined,
                  boxShadow: isSelected ? `0 0 15px ${lobe.color}25` : undefined,
                }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: lobe.color }}
                  />
                  <span className="text-xs font-black text-white truncate">
                    {lobe.name.split(' ')[0]}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {lobe.densityPercent}% density
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Lobe Deep Dive Card */}
      <div
        className="p-4 rounded-2xl border transition-all space-y-3 bg-slate-900/60"
        style={{ borderColor: `${activeLobe.color}40` }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <div
              className="w-3.5 h-3.5 rounded-full"
              style={{ backgroundColor: activeLobe.color }}
            />
            <h4 className="text-sm font-bold text-white">{activeLobe.name}</h4>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-amber-300 font-bold">
            🧪 {activeLobe.neurotransmitter}
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{activeLobe.role}</p>

        {/* Interactive Functional Games for This Lobe */}
        <div className="space-y-2 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-cyan-400 font-bold uppercase flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Train This Anatomical Lobe ({activeLobe.gameDetails.length} Modules):</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Direct Launch &amp; Psychometric Analysis
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeLobe.gameDetails.map((game) => (
              <div
                key={game.id}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-start justify-between gap-1.5">
                    <h5 className="text-xs font-black text-white">{game.name}</h5>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-emerald-400 font-bold shrink-0">
                      {game.metricLabel}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                    {game.domain}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-1">
                  {onOpenWhyThisGame && (
                    <button
                      onClick={() => onOpenWhyThisGame(game.id)}
                      className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] font-mono text-slate-300 hover:text-white transition-all flex items-center gap-1 cursor-pointer"
                      title="Learn clinical paradigm & real-world transfer"
                    >
                      <Info className="w-3 h-3 text-cyan-400" />
                      <span>Why?</span>
                    </button>
                  )}

                  {onLaunchGame && (
                    <button
                      onClick={() => {
                        triggerHaptic('correct');
                        onLaunchGame(game.id);
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-[10px] uppercase font-mono tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer shadow active:scale-95"
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>Train Lobe</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-800/60 text-[11px] font-mono text-slate-400">
          <span>
            Targeted Neuro-Transmitter:{' '}
            <strong className="text-amber-300">{activeLobe.neurotransmitter}</strong>
          </span>
          <span>
            Regional Myelination Rate:{' '}
            <strong className="text-emerald-400">
              +{Math.round((currentBPI / 1000) * 18)}% Acceleration
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};

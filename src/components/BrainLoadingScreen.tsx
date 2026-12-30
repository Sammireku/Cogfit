import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Brain } from 'lucide-react';

interface BrainLoadingScreenProps {
  /** Progress from 0 to 100:
   *  0–38%  (~1.9s): 1,600 neurons fire inward from every screen edge to form the brain.
   *  38–100% (~3.1s): Assembled brain rotates, glows, and fires synaptic pulses.
   */
  progress: number;
  /** Optional short label beneath the progress bar */
  label?: string;
}

const LOBE_COLORS = {
  frontal: 0x00f5ff,
  parietal: 0xd946ef,
  temporal: 0x10b981,
  occipital: 0xf59e0b,
  cerebellum: 0xf43f5e,
};

type LobeKey = keyof typeof LOBE_COLORS;

/**
 * Full-viewport Three.js 3D brain loader modeled after Insights' SynapticBrain3D.
 * 1,600 neurons + luminous streak trails rush inward from the actual edges of
 * the screen (~1.9s) to assemble the cortex, then the living brain illuminates
 * and fires synaptic pulses (~3.1s) before transitioning to the homepage.
 */
export const BrainLoadingScreen: React.FC<BrainLoadingScreenProps> = ({
  progress,
  label = 'Forming neural pathways…',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(progress);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    progressRef.current = Math.max(0, Math.min(100, progress));
  }, [progress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationId = 0;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const aspect = width / height;

      const scene = new THREE.Scene();

      // Keep the assembled brain cleanly sized across desktop & narrow mobile viewports
      const camera = new THREE.PerspectiveCamera(46, aspect, 0.1, 300);
      const getCameraZ = (a: number) => (a < 0.75 ? 36 : a < 1.1 ? 30 : 27);
      camera.position.set(0, 0, getCameraZ(aspect));
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const brainGroup = new THREE.Group();
      brainGroup.scale.set(1.06, 1.06, 1.06);
      scene.add(brainGroup);

      // Lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambient);

      const cyanLight = new THREE.PointLight(0x00f5ff, 2.2, 80);
      cyanLight.position.set(16, 16, 20);
      scene.add(cyanLight);

      const violetLight = new THREE.PointLight(0xd946ef, 2.2, 80);
      violetLight.position.set(-16, -12, 20);
      scene.add(violetLight);

      const flashLight = new THREE.PointLight(0xffffff, 0, 60);
      flashLight.position.set(0, 0, 10);
      scene.add(flashLight);

      // Compute viewport-aware outer spawn bounds so neurons literally start at screen edges
      const getEdgeSpawnPoint = () => {
        const halfV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const halfH = halfV * camera.aspect;
        const edge = Math.floor(Math.random() * 4);
        const pad = 1.08 + Math.random() * 0.25; // slightly beyond screen edge
        const zDepth = (Math.random() - 0.5) * 26;

        let x = 0;
        let y = 0;
        if (edge === 0) {
          // Top edge
          x = (Math.random() * 2 - 1) * halfH * pad;
          y = halfV * pad;
        } else if (edge === 1) {
          // Bottom edge
          x = (Math.random() * 2 - 1) * halfH * pad;
          y = -halfV * pad;
        } else if (edge === 2) {
          // Left edge
          x = -halfH * pad;
          y = (Math.random() * 2 - 1) * halfV * pad;
        } else {
          // Right edge
          x = halfH * pad;
          y = (Math.random() * 2 - 1) * halfV * pad;
        }

        // Convert to brainGroup local-friendly radial vector
        return new THREE.Vector3(x / 1.06, y / 1.06, zDepth);
      };

      // 1. 1,600 ANATOMICAL CORTICAL NEURONS — launched from actual screen edges
      const particleCount = 1600;
      const geometry = new THREE.BufferGeometry();
      const currentPositions = new Float32Array(particleCount * 3);
      const targetPositions = new Float32Array(particleCount * 3);
      const startPositions = new Float32Array(particleCount * 3);
      const swirlAxes = new Float32Array(particleCount * 3);
      const startDelays = new Float32Array(particleCount);
      const colors = new Float32Array(particleCount * 3);
      const baseColors = new Float32Array(particleCount * 3);

      const lobePoints: Record<LobeKey, THREE.Vector3[]> = {
        frontal: [],
        parietal: [],
        temporal: [],
        occipital: [],
        cerebellum: [],
      };

      for (let i = 0; i < particleCount; i++) {
        // Target coordinate inside the 3D cortical lobes
        const hemisphere = Math.random() > 0.5 ? 1 : -1;
        const u = Math.random() * Math.PI * 2;
        const v = Math.acos(Math.random() * 2 - 1);

        const rx = 5.0 + (Math.random() - 0.5) * 1.1;
        const ry = 4.4 + (Math.random() - 0.5) * 0.9;
        const rz = 6.1 + (Math.random() - 0.5) * 1.2;

        let tx = rx * Math.sin(v) * Math.cos(u) * 0.85 + hemisphere * 0.85;
        let ty = ry * Math.sin(v) * Math.sin(u) * 0.9;
        let tz = rz * Math.cos(v);

        const gyri = Math.sin(tx * 1.8) * Math.cos(ty * 1.8) * Math.sin(tz * 1.4) * 0.42;
        tx += gyri * 0.5;
        ty += gyri * 0.5;
        tz += gyri * 0.5;

        if (ty < -2.1) {
          ty *= 0.75;
          tx *= 0.82;
        }

        const idx = i * 3;
        targetPositions[idx] = tx;
        targetPositions[idx + 1] = ty;
        targetPositions[idx + 2] = tz;

        // Spawn along the four viewport edges
        const sp = getEdgeSpawnPoint();
        startPositions[idx] = sp.x;
        startPositions[idx + 1] = sp.y;
        startPositions[idx + 2] = sp.z;

        currentPositions[idx] = sp.x;
        currentPositions[idx + 1] = sp.y;
        currentPositions[idx + 2] = sp.z;

        // Organic curved inward swirl vector
        const dir = new THREE.Vector3(tx - sp.x, ty - sp.y, tz - sp.z).normalize();
        const randUp = new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() - 0.5
        ).normalize();
        const perp = new THREE.Vector3().crossVectors(dir, randUp).normalize();
        const swirlAmp = 1.4 + Math.random() * 3.2;
        swirlAxes[idx] = perp.x * swirlAmp;
        swirlAxes[idx + 1] = perp.y * swirlAmp;
        swirlAxes[idx + 2] = perp.z * swirlAmp;

        // Slight stagger so the 1,600 neurons stream smoothly inward across the 1–2s window
        startDelays[i] = Math.random() * 0.24;

        let lobeKey: LobeKey = 'frontal';
        if (tz > 1.8) lobeKey = 'frontal';
        else if (ty > 1.0 && tz <= 1.8 && tz >= -2.0) lobeKey = 'parietal';
        else if (ty <= 1.0 && ty >= -2.5 && tz <= 1.5 && tz >= -2.0) lobeKey = 'temporal';
        else if (tz < -2.0 && ty > -1.5) lobeKey = 'occipital';
        else lobeKey = 'cerebellum';

        lobePoints[lobeKey].push(new THREE.Vector3(tx, ty, tz));

        const col = new THREE.Color(LOBE_COLORS[lobeKey]);
        baseColors[idx] = col.r;
        baseColors[idx + 1] = col.g;
        baseColors[idx + 2] = col.b;

        colors[idx] = col.r;
        colors[idx + 1] = col.g;
        colors[idx + 2] = col.b;
      }

      const posAttr = new THREE.BufferAttribute(currentPositions, 3);
      const colorAttr = new THREE.BufferAttribute(colors, 3);
      geometry.setAttribute('position', posAttr);
      geometry.setAttribute('color', colorAttr);

      const particleMaterial = new THREE.PointsMaterial({
        size: 0.44,
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const particles = new THREE.Points(geometry, particleMaterial);
      brainGroup.add(particles);

      // 2. FULL-SCREEN INWARD NEURON STREAKS (light trails sweeping in from screen edges)
      const streakCount = 140;
      const streakGeo = new THREE.BufferGeometry();
      const streakPositions = new Float32Array(streakCount * 2 * 3);
      const streakColors = new Float32Array(streakCount * 2 * 3);
      const streakMeta: Array<{
        start: THREE.Vector3;
        end: THREE.Vector3;
        offset: number;
        speed: number;
      }> = [];
      const lobeKeys: LobeKey[] = ['frontal', 'parietal', 'temporal', 'occipital', 'cerebellum'];

      for (let s = 0; s < streakCount; s++) {
        const start = getEdgeSpawnPoint();
        const key = lobeKeys[s % lobeKeys.length];
        const list = lobePoints[key];
        const end =
          list.length > 0
            ? list[Math.floor(Math.random() * list.length)].clone()
            : new THREE.Vector3(0, 0, 0);

        streakMeta.push({
          start,
          end,
          offset: Math.random() * 0.48,
          speed: 1.15 + Math.random() * 0.5,
        });

        const c = new THREE.Color(LOBE_COLORS[key]);
        const sIdx = s * 6;
        streakColors[sIdx] = c.r * 0.15;
        streakColors[sIdx + 1] = c.g * 0.15;
        streakColors[sIdx + 2] = c.b * 0.15;
        streakColors[sIdx + 3] = Math.min(1, c.r + 0.6);
        streakColors[sIdx + 4] = Math.min(1, c.g + 0.6);
        streakColors[sIdx + 5] = Math.min(1, c.b + 0.6);
      }

      const streakPosAttr = new THREE.BufferAttribute(streakPositions, 3);
      streakGeo.setAttribute('position', streakPosAttr);
      streakGeo.setAttribute('color', new THREE.BufferAttribute(streakColors, 3));

      const streakMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const streaks = new THREE.LineSegments(streakGeo, streakMat);
      brainGroup.add(streaks);

      // 3. AXON PATHWAY TRACTS & TRAVELING SYNAPTIC PULSES (ignite for the ~3.1s live brain phase)
      const pathwayGroup = new THREE.Group();
      brainGroup.add(pathwayGroup);

      const pathwayPairs: Array<{ from: LobeKey; to: LobeKey; color: number }> = [
        { from: 'frontal', to: 'parietal', color: 0x00f5ff },
        { from: 'frontal', to: 'temporal', color: 0x10b981 },
        { from: 'parietal', to: 'occipital', color: 0xf59e0b },
        { from: 'temporal', to: 'parietal', color: 0xd946ef },
        { from: 'cerebellum', to: 'frontal', color: 0xf43f5e },
        { from: 'occipital', to: 'frontal', color: 0x38bdf8 },
        { from: 'temporal', to: 'cerebellum', color: 0xec4899 },
      ];

      const tractMaterials: THREE.MeshBasicMaterial[] = [];
      const pulseList: Array<{
        mesh: THREE.Mesh;
        mat: THREE.MeshBasicMaterial;
        curve: THREE.CatmullRomCurve3;
        t: number;
        speed: number;
      }> = [];

      pathwayPairs.forEach((pair) => {
        const fromList = lobePoints[pair.from];
        const toList = lobePoints[pair.to];
        if (!fromList.length || !toList.length) return;

        for (let t = 0; t < 4; t++) {
          const start = fromList[Math.floor(Math.random() * fromList.length)];
          const end = toList[Math.floor(Math.random() * toList.length)];
          const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.35);

          const curve = new THREE.CatmullRomCurve3([start, mid, end]);
          const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.05, 6, false);
          const tubeMat = new THREE.MeshBasicMaterial({
            color: pair.color,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          tractMaterials.push(tubeMat);
          pathwayGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

          const pulseGeo = new THREE.SphereGeometry(0.18, 8, 8);
          const pulseMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
          pulseMesh.position.copy(start);
          pathwayGroup.add(pulseMesh);

          pulseList.push({
            mesh: pulseMesh,
            mat: pulseMat,
            curve,
            t: Math.random(),
            speed: 0.014 + Math.random() * 0.02,
          });
        }
      });

      brainGroup.rotation.y = -0.35;
      brainGroup.rotation.x = 0.14;

      const clock = new THREE.Clock();

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        const norm = progressRef.current / 100; // 0 -> 1 over 5 seconds

        // 0.00 -> 0.38 (~1.9s): neurons rush inward from screen edges to form the brain
        // 0.38 -> 1.00 (~3.1s): formed living brain orbits, glows, and fires synaptic pulses
        const formEnd = 0.38;
        const formGlobal = Math.min(1, norm / formEnd);
        const activePhase = Math.max(0, Math.min(1, (norm - formEnd) / (1 - formEnd)));

        // Smooth rotation — keep front steady during edge-entry then glide into orbital showcase
        brainGroup.rotation.y += 0.004 + activePhase * 0.016;
        const breathe =
          formGlobal < 1
            ? 1.0
            : 1.06 + Math.sin(elapsed * 3.1) * 0.035 + Math.exp(-activePhase * 6) * 0.09;
        brainGroup.scale.set(breathe, breathe, breathe);

        const pArr = posAttr.array as Float32Array;
        const cArr = colorAttr.array as Float32Array;

        // Luminous burst flash as the 1,600 neurons lock into the cortex
        const arrivalFlash = Math.max(0, Math.exp(-Math.pow((norm - formEnd) / 0.075, 2)));

        for (let i = 0; i < particleCount; i++) {
          const delay = startDelays[i];
          const local = Math.max(0, Math.min(1, (formGlobal - delay) / (1 - delay)));
          // Crisp acceleration inward that snaps smoothly onto the target lobe
          const eased = 1 - Math.pow(1 - local, 3.0);
          const swirlFactor = Math.sin(local * Math.PI) * (1 - local * 0.45);

          const idx = i * 3;
          pArr[idx] =
            startPositions[idx] +
            (targetPositions[idx] - startPositions[idx]) * eased +
            swirlAxes[idx] * swirlFactor;
          pArr[idx + 1] =
            startPositions[idx + 1] +
            (targetPositions[idx + 1] - startPositions[idx + 1]) * eased +
            swirlAxes[idx + 1] * swirlFactor;
          pArr[idx + 2] =
            startPositions[idx + 2] +
            (targetPositions[idx + 2] - startPositions[idx + 2]) * eased +
            swirlAxes[idx + 2] * swirlFactor;

          const shimmer = 0.8 + 0.2 * Math.sin(elapsed * 6.0 + i * 0.09);
          const brightness = (0.48 + 0.52 * eased + arrivalFlash * 0.72) * shimmer;

          cArr[idx] = Math.min(1, baseColors[idx] * brightness + arrivalFlash * 0.45);
          cArr[idx + 1] = Math.min(1, baseColors[idx + 1] * brightness + arrivalFlash * 0.45);
          cArr[idx + 2] = Math.min(1, baseColors[idx + 2] * brightness + arrivalFlash * 0.5);
        }

        posAttr.needsUpdate = true;
        colorAttr.needsUpdate = true;
        particleMaterial.size = 0.44 - formGlobal * 0.07 + arrivalFlash * 0.14;

        // Update edge-to-center light streaks during the 1.9s convergence
        const sArr = streakPosAttr.array as Float32Array;
        const streakOpacity = Math.max(0, 1 - Math.max(0, (norm - 0.28) / 0.16));
        streakMat.opacity = streakOpacity * 0.92;

        if (streakOpacity > 0.01) {
          for (let s = 0; s < streakCount; s++) {
            const m = streakMeta[s];
            const headT = Math.max(0, Math.min(1, (norm / formEnd) * m.speed - m.offset * 0.3));
            const tailT = Math.max(0, headT - 0.18);
            const sIdx = s * 6;

            sArr[sIdx] = m.start.x + (m.end.x - m.start.x) * tailT;
            sArr[sIdx + 1] = m.start.y + (m.end.y - m.start.y) * tailT;
            sArr[sIdx + 2] = m.start.z + (m.end.z - m.start.z) * tailT;

            sArr[sIdx + 3] = m.start.x + (m.end.x - m.start.x) * headT;
            sArr[sIdx + 4] = m.start.y + (m.end.y - m.start.y) * headT;
            sArr[sIdx + 5] = m.start.z + (m.end.z - m.start.z) * headT;
          }
          streakPosAttr.needsUpdate = true;
        }

        // Ignite axon tracts & traveling pulses for the remaining ~3.1s live showcase
        const synapseGlow = Math.max(0, Math.min(1, (norm - 0.3) / 0.14));
        const tractOpacity = synapseGlow * (0.6 + arrivalFlash * 0.35);
        for (let m = 0; m < tractMaterials.length; m++) {
          tractMaterials[m].opacity = tractOpacity;
        }

        for (let p = 0; p < pulseList.length; p++) {
          const item = pulseList[p];
          item.mat.opacity = synapseGlow * 0.98;
          item.t = (item.t + item.speed * (1 + arrivalFlash * 0.7)) % 1;
          item.curve.getPointAt(item.t, item.mesh.position);
          const pulseScale = 0.85 + 0.55 * Math.sin(elapsed * 9 + p);
          item.mesh.scale.setScalar(pulseScale);
        }

        cyanLight.intensity = 1.9 + synapseGlow * 2.0;
        violetLight.intensity = 1.9 + synapseGlow * 2.0;
        flashLight.intensity = arrivalFlash * 5.0;

        renderer?.render(scene, camera);
      };

      animate();

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const a = w / h;
        camera.aspect = a;
        camera.position.z = getCameraZ(a);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
        geometry.dispose();
        particleMaterial.dispose();
        streakGeo.dispose();
        streakMat.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((mat) => mat.dispose());
            else obj.material?.dispose();
          }
        });
        renderer?.dispose();
      };
    } catch {
      setWebglFailed(true);
      return () => {
        cancelAnimationFrame(animationId);
        renderer?.dispose();
      };
    }
  }, []);

  const clamped = Math.round(Math.max(0, Math.min(100, progress)));

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-between py-12 sm:py-16 px-4 pointer-events-none">
      {/* Full-viewport WebGL canvas so neurons truly fire in from every screen edge */}
      {!webglFailed ? (
        <div
          ref={mountRef}
          className="fixed inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />
      ) : (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          <Brain className="w-28 h-28 text-[#818CF8] animate-pulse" />
        </div>
      )}

      {/* Atmospheric center nebula glow behind the forming brain */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-gradient-to-tr from-[#635BFF]/25 via-[#00F5FF]/15 to-[#D946EF]/25 blur-3xl pointer-events-none transition-opacity duration-500"
        style={{ opacity: 0.22 + (clamped / 100) * 0.72 }}
      />

      {/* Top spacer slot keeps progress cleanly anchored at bottom while logo badge sits in AppSplashAndLoader */}
      <div className="h-8" />

      {/* Minimal luminous progress bar */}
      <div className="relative z-10 w-64 sm:w-72 space-y-2 text-center">
        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden backdrop-blur-sm">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#635BFF] via-[#00F5FF] to-[#10B981] transition-[width] duration-100 ease-linear shadow-[0_0_12px_rgba(0,245,255,0.45)]"
            style={{ width: `${clamped}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-[#C7C5E8] truncate">{label}</span>
          <span className="text-white tabular-nums shrink-0 ml-2">{clamped}%</span>
        </div>
      </div>
    </div>
  );
};

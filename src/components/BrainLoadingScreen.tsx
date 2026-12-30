import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Brain } from 'lucide-react';

interface BrainLoadingScreenProps {
  /** Progress from 0 to 100:
   *  0–52%  : Neurons fire inward from every 3D direction to assemble the brain.
   *  52–100%: Assembled brain rotates, glows, and fires synaptic pulses (~2s).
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
 * Centered Three.js 3D brain modeled after Insights' SynapticBrain3D.
 * First fires neurons inward from every 3D direction (with luminous streaks)
 * to assemble the cortex, then illuminates and animates the living brain
 * with traveling synaptic pulses for ~2 seconds before transitioning home.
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
      const width = container.clientWidth || 320;
      const height = container.clientHeight || 320;

      const scene = new THREE.Scene();

      // Pull camera back slightly so converging outer neurons sweep visibly from every edge
      const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 250);
      camera.position.set(0, 0, 27);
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
      brainGroup.scale.set(1.08, 1.08, 1.08);
      scene.add(brainGroup);

      // Lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambient);

      const cyanLight = new THREE.PointLight(0x00f5ff, 2.2, 65);
      cyanLight.position.set(14, 15, 18);
      scene.add(cyanLight);

      const violetLight = new THREE.PointLight(0xd946ef, 2.2, 65);
      violetLight.position.set(-14, -12, 18);
      scene.add(violetLight);

      const flashLight = new THREE.PointLight(0xffffff, 0, 50);
      flashLight.position.set(0, 0, 8);
      scene.add(flashLight);

      // 1. ANATOMICAL CORTICAL NEURONS — start scattered across a full 3D sphere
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
        // Anatomical brain target coordinate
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

        // Outer spherical start coordinate firing inward from every direction
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const radius = 17 + Math.random() * 20;
        const sx = radius * Math.sin(phi) * Math.cos(theta);
        const sy = radius * Math.sin(phi) * Math.sin(theta);
        const sz = radius * Math.cos(phi);

        startPositions[idx] = sx;
        startPositions[idx + 1] = sy;
        startPositions[idx + 2] = sz;

        currentPositions[idx] = sx;
        currentPositions[idx + 1] = sy;
        currentPositions[idx + 2] = sz;

        // Gentle perpendicular swirl offset for organic converging arcs
        const dir = new THREE.Vector3(tx - sx, ty - sy, tz - sz).normalize();
        const randUp = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        const perp = new THREE.Vector3().crossVectors(dir, randUp).normalize();
        const swirlAmp = 1.2 + Math.random() * 2.8;
        swirlAxes[idx] = perp.x * swirlAmp;
        swirlAxes[idx + 1] = perp.y * swirlAmp;
        swirlAxes[idx + 2] = perp.z * swirlAmp;

        // Staggered arrival so neurons stream continuously toward the center
        startDelays[i] = Math.random() * 0.28;

        // Assign lobe color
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
        size: 0.42,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const particles = new THREE.Points(geometry, particleMaterial);
      brainGroup.add(particles);

      // 2. INWARD NEURON STREAKS (light trails firing toward the center during formation)
      const streakCount = 110;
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
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        const radius = 19 + Math.random() * 14;
        const start = new THREE.Vector3(
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        );
        const key = lobeKeys[s % lobeKeys.length];
        const list = lobePoints[key];
        const end =
          list.length > 0
            ? list[Math.floor(Math.random() * list.length)].clone()
            : new THREE.Vector3(0, 0, 0);

        streakMeta.push({
          start,
          end,
          offset: Math.random() * 0.65,
          speed: 1.15 + Math.random() * 0.55,
        });

        const c = new THREE.Color(LOBE_COLORS[key]);
        const sIdx = s * 6;
        // Bright white head leading into the brain, colored fading tail behind
        streakColors[sIdx] = c.r * 0.2;
        streakColors[sIdx + 1] = c.g * 0.2;
        streakColors[sIdx + 2] = c.b * 0.2;
        streakColors[sIdx + 3] = Math.min(1, c.r + 0.55);
        streakColors[sIdx + 4] = Math.min(1, c.g + 0.55);
        streakColors[sIdx + 5] = Math.min(1, c.b + 0.55);
      }

      const streakPosAttr = new THREE.BufferAttribute(streakPositions, 3);
      streakGeo.setAttribute('position', streakPosAttr);
      streakGeo.setAttribute('color', new THREE.BufferAttribute(streakColors, 3));

      const streakMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const streaks = new THREE.LineSegments(streakGeo, streakMat);
      brainGroup.add(streaks);

      // 3. AXON PATHWAY TRACTS & TRAVELING SYNAPTIC PULSES (ignite once formed)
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
          const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.048, 6, false);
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
            speed: 0.015 + Math.random() * 0.02,
          });
        }
      });

      brainGroup.rotation.y = -0.4;
      brainGroup.rotation.x = 0.14;

      const clock = new THREE.Clock();

      const animate = () => {
        animationId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        const norm = progressRef.current / 100; // 0 -> 1

        // Formation phase: 0.00 -> 0.52 | Living brain phase: 0.52 -> 1.00
        const formEnd = 0.52;
        const formGlobal = Math.min(1, norm / formEnd);
        const activePhase = Math.max(0, Math.min(1, (norm - formEnd) / (1 - formEnd)));

        // Rotation accelerates smoothly once formed so the living 3D brain shines
        brainGroup.rotation.y += 0.006 + activePhase * 0.014;
        const breathe =
          formGlobal < 1
            ? 1.02
            : 1.06 + Math.sin(elapsed * 3.4) * 0.035 + Math.exp(-activePhase * 6) * 0.08;
        brainGroup.scale.set(breathe, breathe, breathe);

        // Update converging neuron particle positions & colors
        const pArr = posAttr.array as Float32Array;
        const cArr = colorAttr.array as Float32Array;

        // Arrival burst flash right as formation hits 100%
        const arrivalFlash = Math.max(0, Math.exp(-Math.pow((norm - formEnd) / 0.085, 2)));

        for (let i = 0; i < particleCount; i++) {
          const delay = startDelays[i];
          const local = Math.max(0, Math.min(1, (formGlobal - delay) / (1 - delay)));
          // Fast inward rush that snaps cleanly onto the cortical surface
          const eased = 1 - Math.pow(1 - local, 3.2);
          const swirlFactor = Math.sin(local * Math.PI) * (1 - local * 0.4);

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
          const brightness =
            (0.45 + 0.55 * eased + arrivalFlash * 0.7) * shimmer;

          cArr[idx] = Math.min(1, baseColors[idx] * brightness + arrivalFlash * 0.45);
          cArr[idx + 1] = Math.min(1, baseColors[idx + 1] * brightness + arrivalFlash * 0.45);
          cArr[idx + 2] = Math.min(1, baseColors[idx + 2] * brightness + arrivalFlash * 0.5);
        }

        posAttr.needsUpdate = true;
        colorAttr.needsUpdate = true;
        particleMaterial.size = 0.42 - formGlobal * 0.05 + arrivalFlash * 0.14;

        // Update inward meteor-like neuron streaks during formation
        const sArr = streakPosAttr.array as Float32Array;
        const streakOpacity = Math.max(0, 1 - Math.max(0, (norm - 0.36) / 0.22));
        streakMat.opacity = streakOpacity * 0.9;

        if (streakOpacity > 0.01) {
          for (let s = 0; s < streakCount; s++) {
            const m = streakMeta[s];
            const headT = Math.max(0, Math.min(1, ((norm / formEnd) * m.speed) - m.offset * 0.35));
            const tailT = Math.max(0, headT - 0.16);
            const sIdx = s * 6;

            // Tail point
            sArr[sIdx] = m.start.x + (m.end.x - m.start.x) * tailT;
            sArr[sIdx + 1] = m.start.y + (m.end.y - m.start.y) * tailT;
            sArr[sIdx + 2] = m.start.z + (m.end.z - m.start.z) * tailT;

            // Head point
            sArr[sIdx + 3] = m.start.x + (m.end.x - m.start.x) * headT;
            sArr[sIdx + 4] = m.start.y + (m.end.y - m.start.y) * headT;
            sArr[sIdx + 5] = m.start.z + (m.end.z - m.start.z) * headT;
          }
          streakPosAttr.needsUpdate = true;
        }

        // Ignite axon tracts & rushing pulses as soon as brain forms
        const synapseGlow = Math.max(0, Math.min(1, (norm - 0.4) / 0.18));
        const tractOpacity = synapseGlow * (0.58 + arrivalFlash * 0.32);
        for (let m = 0; m < tractMaterials.length; m++) {
          tractMaterials[m].opacity = tractOpacity;
        }

        for (let p = 0; p < pulseList.length; p++) {
          const item = pulseList[p];
          item.mat.opacity = synapseGlow * 0.98;
          item.t = (item.t + item.speed * (1 + arrivalFlash * 0.8)) % 1;
          item.curve.getPointAt(item.t, item.mesh.position);
          const pulseScale = 0.85 + 0.55 * Math.sin(elapsed * 9 + p);
          item.mesh.scale.setScalar(pulseScale);
        }

        // Dynamic lights + formation burst flash
        cyanLight.intensity = 1.8 + synapseGlow * 1.9;
        violetLight.intensity = 1.8 + synapseGlow * 1.9;
        flashLight.intensity = arrivalFlash * 4.5;

        renderer?.render(scene, camera);
      };

      animate();

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 320;
        const h = container.clientHeight || 320;
        camera.aspect = w / h;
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
    <div className="flex flex-col items-center justify-center gap-4 px-4 w-full">
      {/* Large open viewport so converging neurons fly freely from every edge */}
      <div className="relative flex items-center justify-center w-full">
        <div
          className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#635BFF]/25 via-[#00F5FF]/15 to-[#D946EF]/25 blur-3xl pointer-events-none transition-opacity duration-500"
          style={{ opacity: 0.25 + (clamped / 100) * 0.7 }}
        />

        <div className="relative w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] flex items-center justify-center">
          {!webglFailed ? (
            <div ref={mountRef} className="w-full h-full" aria-hidden="true" />
          ) : (
            <div className="flex items-center justify-center w-full h-full">
              <Brain className="w-28 h-28 text-[#818CF8] animate-pulse" />
            </div>
          )}
        </div>
      </div>

      {/* Minimal label + luminous progress bar */}
      <div className="w-60 sm:w-72 space-y-2 text-center -mt-4">
        <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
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

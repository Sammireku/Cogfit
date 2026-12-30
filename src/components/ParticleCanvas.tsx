import React, { useEffect, useRef } from 'react';

interface ParticleCanvasProps {
  streakCount: number;
  isActive: boolean;
}

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  streakCount,
  isActive
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 400);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 400);

    // Resize handler
    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || 400;
      height = canvas.height = canvas.parentElement?.clientHeight || 400;
    };
    window.addEventListener('resize', handleResize);

    // Initialize flow particles
    interface FlowParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }

    const particles: FlowParticle[] = [];
    const maxParticles = Math.min(50, 20 + streakCount * 4);

    for (let i = 0; i < maxParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (0.4 + streakCount * 0.15),
        vy: (Math.random() - 0.5) * (0.4 + streakCount * 0.15),
        size: Math.random() * 3 + 1,
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Interpolate background glow from deep violet (relaxed) to turquoise (hyperfocus)
      const focusRatio = Math.min(1.0, streakCount / 8);
      const glowColor = `rgba(${Math.round(15 + focusRatio * 10)}, ${Math.round(15 + focusRatio * 150)}, ${Math.round(40 + focusRatio * 200)}, 0.08)`;

      ctx.fillStyle = glowColor;
      ctx.fillRect(0, 0, width, height);

      // Render flow particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap edges safely
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        // Particle color shifts towards turquoise at higher streaks
        const pColor = focusRatio > 0.4 ? `rgba(6, 182, 212, ${p.alpha})` : `rgba(168, 85, 247, ${p.alpha})`;
        ctx.fillStyle = pColor;
        ctx.fill();
      });

      // Connections if active focus streak is building
      if (streakCount >= 3) {
        ctx.strokeStyle = `rgba(6, 182, 212, ${Math.min(0.12, streakCount * 0.015)})`;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
            if (dist < 75) {
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    if (isActive) {
      render();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [streakCount, isActive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 rounded-3xl opacity-60"
    />
  );
};

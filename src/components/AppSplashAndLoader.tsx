import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainLoadingScreen } from './BrainLoadingScreen';

/**
 * Shared brand logo paths sourced from the uploaded Cogfit logo.
 */
export const APP_LOGO_FULL_SRC = '/assets/aistudio/Gemini_Generated_Image__2__f492b6c3.png';
export const APP_LOGO_MARK_SRC = '/cogfit-logo-mark.png';

interface AppSplashAndLoaderProps {
  /** Called once the splash -> 3D brain loading sequence finishes */
  onComplete?: () => void;
  /** Splash duration (ms) showing the logo on a crisp white background */
  splashDurationMs?: number;
  /** 3D brain neural loading duration (ms) */
  loadingDurationMs?: number;
}

const LOADING_MESSAGES = [
  'Gathering neurons…',
  'Forming neural cortex…',
  'Igniting synaptic pathways…',
  'Ready to train.',
];

export const AppSplashAndLoader: React.FC<AppSplashAndLoaderProps> = ({
  onComplete,
  splashDurationMs = 950,
  loadingDurationMs = 4200,
}) => {
  const [phase, setPhase] = useState<'splash' | 'loading' | 'done'>('splash');
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const splashTimer = window.setTimeout(() => {
      setPhase('loading');
    }, splashDurationMs);

    return () => window.clearTimeout(splashTimer);
  }, [splashDurationMs]);

  useEffect(() => {
    if (phase !== 'loading') return;

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / loadingDurationMs);
      // Linear progress: 0–52% (~2.2s) neuron convergence -> 52–100% (~2.0s) live brain animation
      setProgress(ratio * 100);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => {
          setPhase('done');
          onComplete?.();
        }, 180);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, loadingDurationMs, onComplete]);

  const messageIdx =
    progress < 30 ? 0 : progress < 52 ? 1 : progress < 92 ? 2 : 3;

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          key="cogfit-startup-overlay"
          initial={{ opacity: 1 }}
          animate={{
            backgroundColor: phase === 'splash' ? '#FFFFFF' : '#0B0920',
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center select-none overflow-hidden"
          role="status"
          aria-live="polite"
        >
          {/* Subtle atmospheric radial glow solely during the 3D brain loading phase */}
          {phase === 'loading' && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(99,91,255,0.22) 0%, rgba(11,9,32,0) 58%)',
              }}
            />
          )}

          <AnimatePresence mode="wait">
            {phase === 'splash' ? (
              <motion.div
                key="splash-logo"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex flex-col items-center justify-center gap-2 px-6"
              >
                <img
                  src={APP_LOGO_FULL_SRC}
                  alt="Cogfit"
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                />
                <p className="text-xs font-semibold tracking-wide text-[#7C7B99] -mt-3">
                  Adaptive Brain Training
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="brain-loader"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex flex-col items-center justify-center gap-4"
              >
                <div className="flex items-center gap-2">
                  <img
                    src={APP_LOGO_MARK_SRC}
                    alt="Cogfit"
                    className="w-7 h-7 object-contain"
                  />
                  <span className="text-sm font-extrabold tracking-tight text-white/95">
                    cogfit
                  </span>
                </div>
                <BrainLoadingScreen
                  progress={progress}
                  label={LOADING_MESSAGES[messageIdx]}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

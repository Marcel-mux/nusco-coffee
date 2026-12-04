'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_EDITORIAL } from '@/components/MotionPrimitives';

const PRELOADER_DURATION_MS = 1350;
const REDUCED_MOTION_DURATION_MS = 220;
const HOLD_AT_100_MS = 160;

interface PreloaderProps {
  onExitStart?: () => void;
}

export function Preloader({ onExitStart }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const onExitStartRef = useRef(onExitStart);

  useEffect(() => {
    onExitStartRef.current = onExitStart;
  }, [onExitStart]);

  useEffect(() => {
    if (!visible) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [visible]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReducedMotion ? REDUCED_MOTION_DURATION_MS : PRELOADER_DURATION_MS;

    let rafId = 0;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // Smooth ease-out curve so progress glides naturally to 100%
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        holdTimer = setTimeout(() => {
          setVisible(false);
          onExitStartRef.current?.();
        }, prefersReducedMotion ? 0 : HOLD_AT_100_MS);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nusco-preloader"
          role="status"
          aria-live="polite"
          aria-label="Memuat nusco"
          initial={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            transition: { duration: 0.72, ease: EASE_EDITORIAL },
          }}
          className="bg-arch-grid fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ground px-6 text-primary"
        >
          {/* Ambient crema glow pulsing behind the logo */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: [0.35, 0.72, 0.45], scale: [0.92, 1.08, 1] }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="pointer-events-none absolute h-64 w-80 rounded-full bg-[radial-gradient(circle,rgba(229,154,56,0.28)_0%,rgba(229,154,56,0.06)_52%,transparent_74%)] blur-3xl sm:h-72 sm:w-96"
          />

          <motion.div
            exit={{
              opacity: 0,
              y: -28,
              scale: 0.97,
              transition: { duration: 0.42, ease: EASE_EDITORIAL },
            }}
            className="relative z-10 flex flex-col items-center"
          >
            {/* Wave & Bean expressive logo mark (exact 381x218 ratio) */}
            <div className="relative aspect-[381/218] w-24 sm:w-28">
              {/* Layer 1: Flowing "n" wave draws left-to-right */}
              <motion.div
                initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0, y: 10 }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.06, ease: EASE_EDITORIAL }}
                className="absolute inset-0"
              >
                <Image
                  src="/nusco-hero-wave.png"
                  alt=""
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  priority
                  className="nusco-logo-img object-contain drop-shadow-[0_6px_22px_rgba(196,122,27,0.2)] dark:drop-shadow-[0_6px_22px_rgba(229,154,56,0.22)]"
                />
              </motion.div>

              {/* Layer 2: Coffee bean drops in & bounces playfully into the cradle */}
              <motion.div
                initial={{ opacity: 0, y: -32, rotate: -28, scale: 0.65 }}
                animate={{
                  opacity: 1,
                  y: [null, 2, -12, 0, -4, 0],
                  rotate: [null, 6, -8, 3, -1, 0],
                  scale: [null, 1.06, 0.96, 1.02, 1, 1],
                }}
                transition={{
                  duration: 0.85,
                  delay: 0.34,
                  times: [0, 0.32, 0.56, 0.76, 0.9, 1],
                  ease: 'easeOut',
                }}
                style={{ transformOrigin: '78% 36%' }}
                className="absolute inset-0"
              >
                <Image
                  src="/nusco-hero-bean.png"
                  alt=""
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  priority
                  className="nusco-logo-img object-contain drop-shadow-[0_8px_26px_rgba(196,122,27,0.24)] dark:drop-shadow-[0_8px_26px_rgba(243,179,92,0.3)]"
                />
              </motion.div>
            </div>

            {/* Wordmark "nusco" rises cleanly out of mask */}
            <div className="mt-3 overflow-hidden pb-0.5">
              <motion.div
                initial={{ y: '115%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.62, delay: 0.36, ease: EASE_EDITORIAL }}
              >
                <Image
                  src="/nusco-wordmark-transparent.png"
                  alt="nusco"
                  width={735}
                  height={133}
                  priority
                  className="nusco-logo-img h-auto w-32 object-contain sm:w-40"
                />
              </motion.div>
            </div>

            {/* Tagline "COFFEE • MORE" */}
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 0.85, y: 0, scale: 1 }}
              transition={{ duration: 0.52, delay: 0.52, ease: EASE_EDITORIAL }}
              className="mt-1.5"
            >
              <Image
                src="/nusco-tagline-transparent.png"
                alt="COFFEE • MORE"
                width={530}
                height={26}
                priority
                className="nusco-logo-img h-auto w-24 object-contain sm:w-28"
              />
            </motion.div>

            {/* Thin progress bar + tabular mono counter */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="mt-8 flex w-48 flex-col items-center gap-2.5 sm:w-56"
            >
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent via-accent-hover to-primary transition-[width] duration-75 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-secondary">
                <span>Brewing</span>
                <span className="tabular-nums text-accent">
                  {String(progress).padStart(2, '0')}%
                </span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

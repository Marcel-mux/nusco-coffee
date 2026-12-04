'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { motion, useAnimationControls } from 'framer-motion';
import { EASE_EDITORIAL } from '@/components/MotionPrimitives';
import { useSound } from '@/components/SoundProvider';

interface NuscoAnimatedLogoProps {
  ready?: boolean;
}

export function NuscoAnimatedLogo({ ready = true }: NuscoAnimatedLogoProps) {
  const [hovered, setHovered] = useState(false);
  const beanBounceControls = useAnimationControls();
  const { playHotPour } = useSound();

  const triggerBeanBounce = useCallback(() => {
    playHotPour();
    beanBounceControls.stop();
    void beanBounceControls.start({
      y: [0, -24, 0, -11, 0, -4, 0],
      rotate: [0, -10, 6, -5, 2, 0, 0],
      scaleX: [1, 0.93, 1.09, 0.96, 1.04, 0.99, 1],
      scaleY: [1, 1.09, 0.9, 1.05, 0.96, 1.01, 1],
      transition: {
        duration: 0.72,
        times: [0, 0.24, 0.46, 0.64, 0.78, 0.9, 1],
        ease: 'easeInOut',
      },
    });
  }, [beanBounceControls, playHotPour]);

  return (
    <div
      data-cursor="BOUNCE"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={triggerBeanBounce}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerBeanBounce();
        }
      }}
      aria-label="nusco animated logo"
      className="group relative flex cursor-pointer select-none flex-col items-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-4 focus-visible:ring-offset-ground"
    >
      {/* Warm ambient aura behind the animated "n" mark */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: hovered ? 0.72 : [0.32, 0.54, 0.32],
          scale: hovered ? 1.12 : [0.95, 1.05, 0.95],
        }}
        transition={
          hovered
            ? { duration: 0.4, ease: EASE_EDITORIAL }
            : { duration: 5.8, repeat: Infinity, ease: 'easeInOut' }
        }
        className="pointer-events-none absolute -top-6 h-44 w-64 rounded-full bg-[radial-gradient(circle,rgba(229,154,56,0.28)_0%,rgba(229,154,56,0.06)_50%,transparent_72%)] blur-2xl sm:h-52 sm:w-80"
      />

      {/* Animated "n" wave + bouncing coffee bean (exact 381x218 aspect ratio) */}
      <div className="relative aspect-[381/218] w-24 sm:w-28 md:w-32">
        {/* Layer 1: Flowing "n" wave draws in smoothly once and stays steady on tap */}
        <motion.div
          initial={{
            clipPath: 'inset(0% 100% 0% 0%)',
            opacity: 0,
            y: 12,
          }}
          animate={
            ready
              ? {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  opacity: 1,
                  y: 0,
                }
              : {
                  clipPath: 'inset(0% 100% 0% 0%)',
                  opacity: 0,
                  y: 12,
                }
          }
          transition={{
            duration: 0.95,
            delay: 0.12,
            ease: EASE_EDITORIAL,
          }}
          className="absolute inset-0"
        >
          <motion.div
            animate={{
              y: hovered ? -2 : [0, -3, 0],
            }}
            transition={
              hovered
                ? { type: 'spring', stiffness: 260, damping: 18 }
                : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative h-full w-full"
          >
            <Image
              src="/nusco-hero-wave.png"
              alt=""
              fill
              sizes="(max-width: 640px) 144px, 192px"
              className="nusco-logo-img object-contain drop-shadow-[0_6px_22px_rgba(196,122,27,0.18)] dark:drop-shadow-[0_6px_22px_rgba(229,154,56,0.18)]"
              priority
            />
          </motion.div>
        </motion.div>

        {/* Layer 2: Coffee bean drops into the "n" cradle and bounces on touch/click */}
        <motion.div
          initial={{ opacity: 0, y: -24, rotate: -26, scale: 0.68 }}
          animate={
            ready
              ? { opacity: 1, y: 0, rotate: 0, scale: 1 }
              : { opacity: 0, y: -24, rotate: -26, scale: 0.68 }
          }
          transition={{
            type: 'spring',
            stiffness: 180,
            damping: 15,
            delay: 0.5,
          }}
          style={{ transformOrigin: '78% 36%' }}
          className="absolute inset-0"
        >
          <motion.div
            animate={beanBounceControls}
            style={{ transformOrigin: '76% 42%' }}
            className="relative h-full w-full"
          >
            <motion.div
              style={{ transformOrigin: '78% 36%' }}
              animate={
                hovered
                  ? { y: -6, rotate: 9, scale: 1.06 }
                  : { y: [0, -5.5, 0], rotate: [0, 4, -2, 0], scale: 1 }
              }
              transition={
                hovered
                  ? { type: 'spring', stiffness: 280, damping: 16 }
                  : { duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }
              }
              className="relative h-full w-full"
            >
              <Image
                src="/nusco-hero-bean.png"
                alt=""
                fill
                sizes="(max-width: 640px) 144px, 192px"
                className="nusco-logo-img object-contain drop-shadow-[0_8px_26px_rgba(196,122,27,0.22)] dark:drop-shadow-[0_8px_26px_rgba(243,179,92,0.28)]"
                priority
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Wordmark "nusco" rises smoothly out of mask */}
      <div className="mt-3 overflow-hidden pb-0.5">
        <motion.div
          initial={{ y: '115%', opacity: 0 }}
          animate={ready ? { y: '0%', opacity: 1 } : { y: '115%', opacity: 0 }}
          transition={{ duration: 0.72, delay: 0.58, ease: EASE_EDITORIAL }}
        >
          <Image
            src="/nusco-wordmark-transparent.png"
            alt="nusco"
            width={735}
            height={133}
            className="nusco-logo-img h-auto w-36 object-contain sm:w-44 md:w-48"
            priority
          />
        </motion.div>
      </div>

      {/* Tagline "COFFEE • MORE" glides in cleanly */}
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.96 }}
        animate={
          ready ? { opacity: 0.88, y: 0, scale: 1 } : { opacity: 0, y: 10, scale: 0.96 }
        }
        transition={{ duration: 0.65, delay: 0.78, ease: EASE_EDITORIAL }}
        className="mt-2"
      >
        <Image
          src="/nusco-tagline-transparent.png"
          alt="COFFEE • MORE"
          width={530}
          height={26}
          className="nusco-logo-img h-auto w-24 object-contain sm:w-28 md:w-32"
          priority
        />
      </motion.div>
    </div>
  );
}

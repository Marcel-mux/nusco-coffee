'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, MapPin } from 'lucide-react';
import { NuscoAnimatedLogo } from '@/components/NuscoAnimatedLogo';
import {
  EASE_EDITORIAL,
  MagneticButton,
  RevealParagraph,
  SplitText,
} from '@/components/MotionPrimitives';

interface HeroSectionProps {
  ready?: boolean;
}

export function HeroSection({ ready = true }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const logoScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.92]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-28 pb-20"
    >
      {/* Masked architectural grid so persistent crema fluid shines cleanly */}
      <div
        aria-hidden="true"
        className="bg-arch-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,color-mix(in_srgb,var(--ground)_48%,transparent)_95%)]"
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center"
      >
        {/* Eyebrow Pill */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={
            ready
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 16, scale: 0.96 }
          }
          transition={{ duration: 0.65, delay: ready ? 0.12 : 0, ease: EASE_EDITORIAL }}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-black/10 bg-surface/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-primary/85 backdrop-blur-md sm:gap-2.5 sm:px-4 sm:text-[11px] sm:tracking-[0.22em] dark:border-white/10 dark:bg-[#111114]/70"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
          <span className="whitespace-nowrap">Project DPR 2 · Kawasan Legislatif IKN</span>
        </motion.div>

        {/* Animated Transparent "n" Wave + Floating Bean + Wordmark */}
        <motion.div style={{ scale: logoScale }} className="relative mb-6">
          <NuscoAnimatedLogo ready={ready} />
        </motion.div>

        {/* Masked Word-by-Word Hero Headline */}
        <SplitText
          as="h1"
          immediate
          enabled={ready}
          delay={0.32}
          stagger={0.055}
          text="From The Heart of Nusantara."
          className="max-w-3xl text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.03em] text-primary sm:text-4xl md:text-[2.75rem] md:leading-[1.1]"
        />

        {/* Sentence-by-Sentence Smooth Subtitle */}
        <RevealParagraph
          immediate
          enabled={ready}
          delay={0.62}
          sentences={[
            'Daily espresso, bright cold signatures, fresh teas, and warm comfort kitchen.',
            'Brewing every day at Project DPR 2 from morning until dusk.',
          ]}
          className="mt-4 max-w-xl text-sm leading-relaxed text-secondary sm:text-base"
        />

        {/* Magnetic CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.7, delay: ready ? 0.82 : 0, ease: EASE_EDITORIAL }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <div data-cursor="MENU">
            <MagneticButton
              href="#menu"
              className="group inline-flex items-center gap-2.5 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-on-accent transition-colors duration-300 hover:bg-accent hover:text-on-accent"
            >
              <span>Explore Menu</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </MagneticButton>
          </div>

          <div data-cursor="WITA">
            <MagneticButton
              href="#visit"
              className="inline-flex items-center gap-2.5 rounded-full border border-black/15 bg-surface/80 px-7 py-3.5 font-mono text-xs tracking-[0.14em] text-primary backdrop-blur-md transition-colors duration-300 hover:border-accent/50 hover:bg-surface-elevated dark:border-white/15 dark:bg-[#111114]/75 dark:hover:bg-[#18181D]"
            >
              <span>09:00 – 19:00 WITA</span>
            </MagneticButton>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator Hairline */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ delay: ready ? 1.15 : 0, duration: 0.8 }}
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-secondary/75">
          Scroll
        </span>
        <div className="relative h-9 w-px overflow-hidden bg-black/15 dark:bg-white/15">
          <motion.span
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-transparent via-accent to-transparent"
          />
        </div>
      </motion.div>
    </section>
  );
}

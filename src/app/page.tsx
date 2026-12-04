'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { BeamsCanvas } from '@/components/BeamsCanvas';
import { CustomCursor } from '@/components/CustomCursor';
import { HeroSection } from '@/components/HeroSection';
import { MenuSection } from '@/components/MenuSection';
import { Navbar } from '@/components/Navbar';
import { Preloader } from '@/components/Preloader';
import { SignaturesSection } from '@/components/SignaturesSection';
import { VisitSection } from '@/components/VisitSection';
import {
  RevealObject,
  ScrollHighlightManifesto,
  ScrollProgress,
} from '@/components/MotionPrimitives';

const TICKER_ITEMS = [
  'NUSCO · COFFEE • MORE',
  'PROJECT DPR 2 · KAWASAN LEGISLATIF IKN',
  'OPEN DAILY 09:00 – 19:00 WITA',
  'NUSCO CITRUS · BERRYCANO · MONT BLANC',
  'FROM THE HEART OF NUSANTARA',
];

export default function Home() {
  const [heroReady, setHeroReady] = useState(false);
  const handlePreloaderExit = useCallback(() => setHeroReady(true), []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ground text-primary">
      {/* Persistent dynamic crema fluid + roastery beams canvas */}
      <BeamsCanvas />

      {/* Subtle tactile film-grain layer */}
      <div
        aria-hidden="true"
        className="bg-roastery-grain pointer-events-none fixed inset-0 z-[1] opacity-[0.032] dark:opacity-[0.045]"
      />

      <CustomCursor />
      <Preloader onExitStart={handlePreloaderExit} />
      <ScrollProgress />
      <Navbar />

      <main className="relative z-10">
        {/* 00 · HERO */}
        <HeroSection ready={heroReady} />

        {/* KINETIC MARQUEE BAND */}
        <div className="relative overflow-hidden border-y border-black/[0.08] bg-surface/75 py-3.5 backdrop-blur-sm dark:border-white/[0.08] dark:bg-[#111114]/60">
          <div className="animate-marquee flex items-center gap-10 font-mono text-[11px] uppercase tracking-[0.26em] text-secondary">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
              <div key={idx} className="flex shrink-0 items-center gap-10">
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-accent" />
              </div>
            ))}
          </div>
        </div>

        {/* 01 · SCROLL-SCRUBBED MANIFESTO */}
        <section id="manifesto" className="relative mx-auto max-w-5xl px-6 py-28 sm:px-8 md:py-36">
          <RevealObject
            y={14}
            className="mb-8 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-accent"
          >
            <span>01 · From The Heart of Nusantara</span>
          </RevealObject>
          <ScrollHighlightManifesto text="Built for long site days, sharp mornings, and unhurried afternoon resets. Honest Indonesian coffee, chilled signatures, and warm comfort bowls—poured fresh at Project DPR 2." />
        </section>

        {/* 02 · INTERACTIVE LAYERED SIGNATURES */}
        <SignaturesSection />

        {/* 03 · INTERACTIVE MENU + BARISTA MOOD MATCHER */}
        <MenuSection />

        {/* 04 · VISIT, LIVE WITA SUN ARC & IKN RADAR */}
        <VisitSection />
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-black/[0.08] px-6 pt-12 pb-28 sm:px-8 sm:pb-24 dark:border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Image
              src="/nusco-mark-transparent.png"
              alt="nusco mark"
              width={381}
              height={218}
              className="nusco-logo-img h-3.5 w-auto object-contain opacity-90"
            />
            <span className="h-3 w-px bg-black/20 dark:bg-white/20" />
            <Image
              src="/nusco-wordmark-transparent.png"
              alt="nusco"
              width={735}
              height={133}
              className="nusco-logo-img h-2.5 w-auto object-contain opacity-90"
            />
            <span className="hidden h-4 w-px bg-black/15 sm:inline-block dark:bg-white/15" />
            <span className="hidden font-mono text-xs text-secondary sm:inline">
              From The Heart of Nusantara
            </span>
          </div>
          <p className="text-center font-mono text-xs text-secondary/85 sm:text-right">
            Project DPR 2, Kawasan Legislatif IKN · 09:00 – 19:00 WITA
          </p>
        </div>
      </footer>
    </div>
  );
}

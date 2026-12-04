'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Coffee, Flame, Snowflake, Sparkles } from 'lucide-react';
import { HeroSection } from '@/components/HeroSection';
import { MenuSection } from '@/components/MenuSection';
import { Navbar } from '@/components/Navbar';
import { Preloader } from '@/components/Preloader';
import { VisitSection } from '@/components/VisitSection';
import {
  RevealObject,
  RevealParagraph,
  ScrollHighlightManifesto,
  ScrollProgress,
  SplitText,
  SpotlightCard,
} from '@/components/MotionPrimitives';

const SIGNATURES = [
  {
    index: '01',
    name: 'Nusco Citrus',
    badge: 'NEW · HOT 20K / ICE 23K',
    icon: Flame,
    desc: 'Bright citrus zest lifted over crisp espresso. Engineered for warm Nusantara midday heat.',
    notes: ['Citrus Peel', 'Crisp Espresso', 'Clean Finish'],
  },
  {
    index: '02',
    name: 'Berrycano',
    badge: 'NEW · HOT 20K / ICE 23K',
    icon: Coffee,
    desc: 'Deep berry brightness layered into a sharp americano body—vibrant, juicy, and balanced.',
    notes: ['Dark Berry', 'Black Coffee', 'Refreshing'],
  },
  {
    index: '03',
    name: 'Mont Blanc',
    badge: 'NEW · ICE 28K',
    icon: Snowflake,
    desc: 'Velvety chilled cream crown resting over bold iced espresso with a silky aromatic finish.',
    notes: ['Cold Cream', 'Chilled Espresso', 'Silky Body'],
  },
];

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
      <Preloader onExitStart={handlePreloaderExit} />
      <ScrollProgress />
      <Navbar />

      <main>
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

        {/* 02 · NEW SIGNATURES SPOTLIGHT */}
        <section id="signatures" className="relative mx-auto max-w-6xl px-6 py-24 sm:px-8">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <RevealObject
                y={14}
                className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-accent"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>02 · New Signatures</span>
              </RevealObject>
              <SplitText
                as="h2"
                text="Three Fresh Pours to Try First."
                className="text-3xl font-semibold tracking-[-0.03em] text-primary sm:text-5xl"
              />
            </div>
            <RevealParagraph
              delay={0.12}
              sentences={['Our latest house creations—balanced for IKN’s climate and pace.']}
              className="max-w-sm text-sm leading-relaxed text-secondary"
            />
          </div>

          <div className="relative">
            {/* Soft warm ambient glow behind frosted signature cards */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 top-1/2 -z-10 h-64 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(196,122,27,0.14)_0%,transparent_70%)] blur-3xl dark:bg-[radial-gradient(ellipse_at_center,rgba(229,154,56,0.14)_0%,transparent_70%)]"
            />
            <div className="grid gap-6 md:grid-cols-3">
              {SIGNATURES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealObject key={item.name} delay={idx * 0.1} y={30}>
                    <a
                      href="#menu"
                      onClick={() => {
                        window.dispatchEvent(
                          new CustomEvent('nusco:select-menu', { detail: item.name })
                        );
                      }}
                      className="block h-full rounded-[24px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <SpotlightCard className="group flex h-full flex-col justify-between rounded-[24px] border border-black/10 bg-surface/65 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_8px_28px_rgba(22,20,18,0.05)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/45 hover:bg-surface/80 dark:border-white/12 dark:bg-[#111114]/55 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_36px_rgba(0,0,0,0.4)] dark:hover:bg-[#141419]/70">
                        <div className="relative z-10">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs text-secondary/75">{item.index}</span>
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-surface-elevated/80 text-accent backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:border-accent/40 dark:border-white/10 dark:bg-[#18181D]/75">
                              <Icon className="h-4 w-4" />
                            </span>
                          </div>

                          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                            {item.badge}
                          </p>
                          <h3 className="mt-2.5 text-2xl font-semibold tracking-[-0.02em] text-primary">
                            {item.name}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-secondary">{item.desc}</p>
                        </div>

                        <div className="relative z-10 mt-8">
                          <div className="mb-4 h-px w-full bg-gradient-to-r from-accent/40 via-black/10 to-transparent dark:via-white/10" />
                          <div className="flex min-h-[54px] flex-wrap content-start gap-2">
                            {item.notes.map((note) => (
                              <span
                                key={note}
                                className="rounded-full border border-black/[0.08] bg-surface-elevated/70 px-2.5 py-1 font-mono text-[10px] tracking-wide text-secondary backdrop-blur-sm dark:border-white/[0.08] dark:bg-[#18181D]/65"
                              >
                                {note}
                              </span>
                            ))}
                          </div>
                          <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-secondary transition-colors group-hover:text-accent">
                            <span>Order in Menu</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </div>
                        </div>
                      </SpotlightCard>
                    </a>
                  </RevealObject>
                );
              })}
            </div>
          </div>
        </section>

        {/* 03 · INTERACTIVE MENU */}
        <MenuSection />

        {/* 04 · VISIT & LIVE HOURS */}
        <VisitSection />
      </main>

      {/* FOOTER */}
      <footer className="border-t border-black/[0.08] px-6 pt-12 pb-28 sm:px-8 sm:pb-24 dark:border-white/[0.08]">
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

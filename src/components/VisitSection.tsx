'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Clock, Copy, ExternalLink, MapPin } from 'lucide-react';
import { copyToClipboard } from '@/lib/clipboard';
import {
  MagneticButton,
  RevealObject,
  RevealParagraph,
  SplitText,
  SpotlightCard,
} from '@/components/MotionPrimitives';

const ADDRESS = 'Project DPR 2, Kawasan Legislatif IKN';

function subscribeWitaClock(callback: () => void) {
  const id = setInterval(callback, 1000);
  return () => clearInterval(id);
}

function getWitaSnapshot() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const wita = new Date(utc + 8 * 3600000);
  const h = wita.getHours();
  const m = wita.getMinutes();
  const s = wita.getSeconds();
  const isOpen = h >= 9 && h < 19;
  const clock = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${isOpen ? '1' : '0'}|${clock}`;
}

function getServerWitaSnapshot() {
  return '1|--:--:--';
}

export function VisitSection() {
  const [copied, setCopied] = useState(false);
  const snapshot = useSyncExternalStore(
    subscribeWitaClock,
    getWitaSnapshot,
    getServerWitaSnapshot
  );
  const [openFlag, clock] = snapshot.split('|');
  const isOpen = openFlag === '1';

  const handleCopy = async () => {
    const ok = await copyToClipboard(ADDRESS);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="visit" className="relative mx-auto max-w-6xl px-6 py-28 sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-1/2 -z-10 h-72 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(196,122,27,0.14)_0%,transparent_70%)] blur-3xl dark:bg-[radial-gradient(ellipse_at_center,rgba(229,154,56,0.14)_0%,transparent_70%)]"
      />
      <RevealObject>
        <SpotlightCard className="rounded-[28px] border border-black/10 bg-surface/65 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_12px_36px_rgba(22,20,18,0.06)] backdrop-blur-2xl backdrop-saturate-150 sm:p-12 lg:p-14 dark:border-white/12 dark:bg-[#111114]/55 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_48px_rgba(0,0,0,0.45)]">
          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.22em] text-accent">
                04 · Visit Us
              </p>
              <SplitText
                as="h2"
                text="Project DPR 2, Kawasan Legislatif IKN"
                className="text-3xl font-semibold tracking-[-0.03em] text-primary sm:text-5xl sm:leading-[1.08]"
              />
              <RevealParagraph
                delay={0.18}
                sentences={[
                  'Drop by for a morning espresso before site rounds, a bright citrus reset at noon, or warm snacks before dusk.',
                ]}
                className="mt-5 max-w-lg text-sm leading-relaxed text-secondary sm:text-base"
              />

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <MagneticButton
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-black/[0.03] px-6 py-3 text-sm font-medium text-primary transition-colors hover:border-accent/50 hover:bg-black/[0.06] dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-status-open" />
                      <span>Address Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-secondary" />
                      <span>Copy Address</span>
                    </>
                  )}
                </MagneticButton>

                <MagneticButton
                  href="https://maps.google.com/?q=Kawasan+Legislatif+IKN"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent hover:text-on-accent"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Open Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="space-y-4 rounded-2xl border border-black/10 bg-ground/60 p-5 font-mono text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl sm:p-6 sm:text-sm dark:border-white/10 dark:bg-[#070709]/55 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4 dark:border-white/10">
                  <span className="shrink-0 text-[11px] uppercase tracking-wider text-secondary sm:text-xs">
                    Live IKN Time
                  </span>
                  <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isOpen
                          ? 'bg-status-open shadow-[0_0_8px_var(--status-open)]'
                          : 'bg-zinc-500'
                      }`}
                    />
                    <span className="text-primary">{clock} WITA</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4 dark:border-white/10">
                  <span className="flex shrink-0 items-center gap-1.5 text-[11px] uppercase tracking-wider text-secondary sm:gap-2 sm:text-xs">
                    <Clock className="h-3.5 w-3.5 text-accent" />
                    Daily Hours
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-primary">
                    09:00 – 19:00 WITA
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-black/10 pb-4 dark:border-white/10">
                  <span className="shrink-0 text-[11px] uppercase tracking-wider text-secondary sm:text-xs">
                    Status Now
                  </span>
                  <span
                    className={`shrink-0 whitespace-nowrap ${
                      isOpen ? 'font-semibold text-status-open' : 'text-secondary'
                    }`}
                  >
                    {isOpen ? 'Brewing Now' : 'Opens 09:00 WITA'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="shrink-0 text-[11px] uppercase tracking-wider text-secondary sm:text-xs">
                    District
                  </span>
                  <span className="text-right text-primary">Kawasan Legislatif IKN</span>
                </div>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </RevealObject>
    </section>
  );
}

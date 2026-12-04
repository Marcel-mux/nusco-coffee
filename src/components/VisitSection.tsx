'use client';

import { useState, useSyncExternalStore } from 'react';
import { Check, Clock, Copy, ExternalLink, MapPin } from 'lucide-react';
import { copyToClipboard } from '@/lib/clipboard';
import { useSound } from '@/components/SoundProvider';
import {
  MagneticButton,
  RevealObject,
  RevealParagraph,
  SplitText,
  SpotlightCard,
} from '@/components/MotionPrimitives';

const ADDRESS = 'Project DPR 2, Kawasan Legislatif IKN';
const OPEN_MIN = 9 * 60;
const CLOSE_MIN = 19 * 60;
const ARC_PATH_LENGTH = 250; // Semi-ellipse M 24 76 A 96 62 0 0 1 216 76 (~250.3px)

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
  const totalMins = h * 60 + m;
  const isOpen = totalMins >= OPEN_MIN && totalMins < CLOSE_MIN;
  const progress = Math.max(0, Math.min(1, (totalMins - OPEN_MIN) / (CLOSE_MIN - OPEN_MIN)));
  const remMins = isOpen ? CLOSE_MIN - totalMins : 0;
  const clock = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${isOpen ? '1' : '0'}|${clock}|${progress.toFixed(4)}|${remMins}`;
}

function getServerWitaSnapshot() {
  return '1|--:--:--|0.5000|300';
}

export function VisitSection() {
  const [copied, setCopied] = useState(false);
  const { playTap } = useSound();
  const snapshot = useSyncExternalStore(
    subscribeWitaClock,
    getWitaSnapshot,
    getServerWitaSnapshot
  );
  const [openFlag, clock, progressStr, remMinsStr] = snapshot.split('|');
  const isOpen = openFlag === '1';
  const progress = Number.parseFloat(progressStr) || 0;
  const remMins = Number.parseInt(remMinsStr, 10) || 0;
  const remH = Math.floor(remMins / 60);
  const remM = remMins % 60;

  // Point along semi-ellipse arc (cx=120, cy=76, rx=96, ry=60, angle PI -> 0)
  const angle = Math.PI * (1 - progress);
  const sunX = 120 + 96 * Math.cos(angle);
  const sunY = 76 - 60 * Math.sin(angle);
  const dashOffset = ARC_PATH_LENGTH * (1 - progress);

  const handleCopy = async () => {
    playTap();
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
        <SpotlightCard
          tilt
          className="rounded-[28px] border border-black/10 bg-surface/70 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_12px_36px_rgba(22,20,18,0.06)] backdrop-blur-2xl backdrop-saturate-150 sm:p-12 lg:p-14 dark:border-white/12 dark:bg-[#111114]/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_48px_rgba(0,0,0,0.45)]"
        >
          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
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

            <div className="space-y-4 lg:col-span-6">
              {/* Live WITA Sun Arc Card */}
              <div
                data-cursor="WITA"
                className="rounded-2xl border border-black/10 bg-ground/65 p-5 font-mono text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl sm:p-6 dark:border-white/10 dark:bg-[#070709]/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-secondary">
                    <Clock className="h-3.5 w-3.5 text-accent" />
                    Live WITA Sun Arc
                  </span>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isOpen
                          ? 'bg-status-open shadow-[0_0_8px_var(--status-open)]'
                          : 'bg-zinc-500'
                      }`}
                    />
                    <span className={isOpen ? 'font-semibold text-status-open' : 'text-secondary'}>
                      {isOpen
                        ? clock === '--:--:--'
                          ? 'Brewing Now'
                          : `Brewing · ${remH}j ${remM}m left`
                        : 'Opens 09:00 WITA'}
                    </span>
                  </div>
                </div>

                {/* SVG Sun Arc 09:00 -> 19:00 WITA */}
                <div className="mt-3 flex flex-col items-center">
                  <svg
                    viewBox="0 0 240 88"
                    fill="none"
                    aria-hidden="true"
                    className="h-24 w-full max-w-[290px] overflow-visible"
                  >
                    <defs>
                      <linearGradient id="nusco-sun-arc-grad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
                        <stop offset="50%" stopColor="var(--accent-hover)" />
                        <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.95" />
                      </linearGradient>
                    </defs>
                    {/* Horizon hairline */}
                    <line
                      x1="14"
                      y1="76"
                      x2="226"
                      y2="76"
                      className="stroke-black/15 dark:stroke-white/15"
                      strokeDasharray="3 3"
                    />
                    {/* Track */}
                    <path
                      d="M 24 76 A 96 60 0 0 1 216 76"
                      className="stroke-black/10 dark:stroke-white/12"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    {/* Active progress arc */}
                    <path
                      d="M 24 76 A 96 60 0 0 1 216 76"
                      stroke="url(#nusco-sun-arc-grad)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={ARC_PATH_LENGTH}
                      strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                    />
                    {/* Live Sun Orb */}
                    <circle
                      cx={sunX}
                      cy={sunY}
                      r="12"
                      className="fill-accent/20 transition-all duration-700"
                    />
                    <circle
                      cx={sunX}
                      cy={sunY}
                      r="4.8"
                      className="fill-primary stroke-accent transition-all duration-700"
                      strokeWidth="2"
                    />
                  </svg>

                  <div className="mt-1 flex w-full items-center justify-between text-[11px] text-secondary">
                    <span>09:00</span>
                    <span className="font-semibold tabular-nums text-primary">{clock} WITA</span>
                    <span>19:00</span>
                  </div>
                </div>
              </div>

              {/* Stylized Architectural Topographic Radar · Kawasan Legislatif IKN */}
              <div
                data-cursor="RADAR"
                className="overflow-hidden rounded-2xl border border-black/10 bg-ground/65 p-4 font-mono text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl sm:p-5 dark:border-white/10 dark:bg-[#070709]/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <div className="mb-3 flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-secondary">
                  <span>Kawasan Legislatif IKN</span>
                  <span className="text-accent">0°58&apos;S 116°42&apos;E</span>
                </div>

                <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-black/[0.08] bg-[radial-gradient(circle_at_50%_50%,rgba(196,122,27,0.12),transparent_72%)] dark:border-white/[0.08] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(229,154,56,0.14),rgba(7,7,9,0.75)_76%)]">
                  <svg viewBox="0 0 320 112" fill="none" className="h-full w-full" aria-hidden="true">
                    {/* Architectural contour rings */}
                    <ellipse
                      cx="160"
                      cy="56"
                      rx="132"
                      ry="44"
                      className="stroke-black/10 dark:stroke-white/[0.07]"
                      strokeWidth="1"
                    />
                    <ellipse
                      cx="160"
                      cy="56"
                      rx="88"
                      ry="30"
                      className="stroke-black/12 dark:stroke-white/[0.09]"
                      strokeWidth="1"
                    />
                    <ellipse
                      cx="160"
                      cy="56"
                      rx="46"
                      ry="16"
                      className="stroke-black/15 dark:stroke-white/[0.12]"
                      strokeWidth="1"
                    />
                    {/* Crosshair axes */}
                    <line
                      x1="160"
                      y1="6"
                      x2="160"
                      y2="106"
                      className="stroke-black/10 dark:stroke-white/[0.07]"
                    />
                    <line
                      x1="18"
                      y1="56"
                      x2="302"
                      y2="56"
                      className="stroke-black/10 dark:stroke-white/[0.07]"
                    />

                    {/* Rotating radar sweep */}
                    <g
                      className="animate-radar-spin"
                      style={{ transformOrigin: '160px 56px' }}
                    >
                      <path
                        d="M160 56 L236 22 A84 84 0 0 1 244 56 Z"
                        className="fill-accent/15"
                      />
                      <line
                        x1="160"
                        y1="56"
                        x2="244"
                        y2="56"
                        className="stroke-accent/55"
                        strokeWidth="1"
                      />
                    </g>

                    {/* Pulsing Project DPR 2 beacon */}
                    <circle
                      className="animate-beacon-ring stroke-accent"
                      cx="160"
                      cy="56"
                      r="7"
                      strokeWidth="1.3"
                    />
                    <circle cx="160" cy="56" r="4" className="fill-accent" />

                    {/* Coordinate pin callout */}
                    <text
                      x="174"
                      y="52"
                      className="fill-primary"
                      fontFamily="var(--font-mono), monospace"
                      fontSize="9.5"
                      fontWeight="600"
                      letterSpacing="0.08em"
                    >
                      NUSCO · PROJECT DPR 2
                    </text>
                    <text
                      x="174"
                      y="65"
                      className="fill-secondary"
                      fontFamily="var(--font-mono), monospace"
                      fontSize="8.5"
                    >
                      Daily 09:00 – 19:00 WITA
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </RevealObject>
    </section>
  );
}

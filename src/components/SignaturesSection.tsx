'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Plus, Sparkles } from 'lucide-react';
import {
  MOOD_PALETTES,
  useAtmosphere,
  type AtmosphereMood,
} from '@/components/AtmosphereContext';
import { useSound } from '@/components/SoundProvider';
import {
  EASE_EDITORIAL,
  RevealObject,
  RevealParagraph,
  SplitText,
  SpotlightCard,
} from '@/components/MotionPrimitives';

interface SignatureDrink {
  index: string;
  mood: AtmosphereMood;
  name: string;
  badge: string;
  badgeClass: string;
  quickAddPrice: number;
  quickAddVariant: 'Ice' | 'Hot';
  desc: string;
  notes: string[];
  accentRgb: string;
  spotlightRgba: string;
  profile: {
    acidity: number;
    body: number;
    sweetness: number;
  };
}

const SIGNATURES: SignatureDrink[] = [
  {
    index: '01',
    mood: 'citrus',
    name: 'Nusco Citrus',
    badge: 'NEW · HOT 20K / ICE 23K',
    badgeClass: 'text-[#B86C11] dark:text-[#E59A38]',
    quickAddPrice: 23,
    quickAddVariant: 'Ice',
    desc: 'Bright citrus zest lifted over crisp espresso. Engineered for warm Nusantara midday heat.',
    notes: ['Citrus Peel', 'Crisp Espresso', 'Clean Finish'],
    accentRgb: '229, 154, 56',
    spotlightRgba: 'rgba(229, 154, 56, 0.17)',
    profile: { acidity: 86, body: 58, sweetness: 64 },
  },
  {
    index: '02',
    mood: 'berry',
    name: 'Berrycano',
    badge: 'NEW · HOT 20K / ICE 23K',
    badgeClass: 'text-[#A92D4E] dark:text-[#EE7895]',
    quickAddPrice: 23,
    quickAddVariant: 'Ice',
    desc: 'Deep berry brightness layered into a sharp americano body—vibrant, juicy, and balanced.',
    notes: ['Dark Berry', 'Black Coffee', 'Refreshing'],
    accentRgb: '224, 90, 122',
    spotlightRgba: 'rgba(224, 90, 122, 0.17)',
    profile: { acidity: 78, body: 72, sweetness: 54 },
  },
  {
    index: '03',
    mood: 'blanc',
    name: 'Mont Blanc',
    badge: 'NEW · ICE 28K',
    badgeClass: 'text-[#8C6833] dark:text-[#EBD4AE]',
    quickAddPrice: 28,
    quickAddVariant: 'Ice',
    desc: 'Velvety chilled cream crown resting over bold iced espresso with a silky aromatic finish.',
    notes: ['Cold Cream', 'Chilled Espresso', 'Silky Body'],
    accentRgb: '214, 182, 130',
    spotlightRgba: 'rgba(235, 212, 174, 0.18)',
    profile: { acidity: 34, body: 92, sweetness: 82 },
  },
];

function LayeredDrinkGlass({ mood }: { mood: AtmosphereMood }) {
  if (mood === 'citrus') {
    return (
      <svg
        viewBox="0 0 80 96"
        fill="none"
        aria-hidden="true"
        className="h-24 w-20 overflow-visible transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-105"
      >
        <defs>
          <clipPath id="nusco-cup-citrus">
            <path d="M16 18 L64 18 L57.5 82 C57 86.2 53.8 88 49.5 88 L30.5 88 C26.2 88 23 86.2 22.5 82 Z" />
          </clipPath>
          <linearGradient id="nusco-citrus-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f9be55" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#c96b16" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="nusco-citrus-esp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#562f17" />
            <stop offset="100%" stopColor="#241207" />
          </linearGradient>
        </defs>
        <g clipPath="url(#nusco-cup-citrus)">
          <rect x="12" y="48" width="56" height="44" fill="url(#nusco-citrus-base)" />
          <path d="M12 27 Q40 32 68 27 L68 51 Q40 56 12 51 Z" fill="url(#nusco-citrus-esp)" />
          <ellipse cx="40" cy="27" rx="22" ry="4" fill="#e59a38" opacity="0.82" />
          {/* Citrus wheel */}
          <circle cx="50" cy="65" r="9" fill="#ffd885" opacity="0.88" />
          <circle cx="50" cy="65" r="6.4" fill="#e4841c" opacity="0.88" />
          <path d="M50 58.6 L50 71.4 M43.6 65 L56.4 65" stroke="#ffd885" strokeWidth="0.9" opacity="0.7" />
          {/* Bobbing translucent ice cubes */}
          <rect
            className="animate-bob-ice"
            x="24"
            y="31"
            width="12.5"
            height="12.5"
            rx="3"
            fill="rgba(255,255,255,0.22)"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="0.9"
          />
          <rect
            className="animate-bob-ice-delayed"
            x="41"
            y="35"
            width="11"
            height="11"
            rx="2.6"
            fill="rgba(255,255,255,0.18)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.9"
          />
        </g>
        <path
          d="M16 18 L64 18 L57.5 82 C57 86.2 53.8 88 49.5 88 L30.5 88 C26.2 88 23 86.2 22.5 82 Z"
          className="stroke-black/25 dark:stroke-white/35"
          strokeWidth="1.4"
        />
        <path
          d="M22.5 25 L26 78"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (mood === 'berry') {
    return (
      <svg
        viewBox="0 0 80 96"
        fill="none"
        aria-hidden="true"
        className="h-24 w-20 overflow-visible transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-105"
      >
        <defs>
          <clipPath id="nusco-cup-berry">
            <path d="M16 18 L64 18 L57.5 82 C57 86.2 53.8 88 49.5 88 L30.5 88 C26.2 88 23 86.2 22.5 82 Z" />
          </clipPath>
          <linearGradient id="nusco-berry-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d13b62" />
            <stop offset="100%" stopColor="#6a112a" />
          </linearGradient>
          <linearGradient id="nusco-berry-amer" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#321a11" />
            <stop offset="100%" stopColor="#160906" />
          </linearGradient>
        </defs>
        <g clipPath="url(#nusco-cup-berry)">
          <rect x="12" y="52" width="56" height="40" fill="url(#nusco-berry-base)" />
          <path
            d="M12 27 Q40 30 68 27 L68 57 Q40 62 12 55 Z"
            fill="url(#nusco-berry-amer)"
            opacity="0.93"
          />
          <ellipse cx="40" cy="27" rx="22" ry="3.8" fill="#ba734b" opacity="0.65" />
          {/* Ruby berry droplets */}
          <circle cx="32" cy="70" r="4" fill="#ff84a4" opacity="0.58" />
          <circle cx="48" cy="74" r="3" fill="#ff84a4" opacity="0.48" />
          <circle cx="40" cy="64" r="2.2" fill="#ffa3bc" opacity="0.45" />
          {/* Ice cubes */}
          <rect
            className="animate-bob-ice-delayed"
            x="26"
            y="31"
            width="12"
            height="12"
            rx="2.8"
            fill="rgba(255,255,255,0.2)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.9"
          />
          <rect
            className="animate-bob-ice"
            x="43"
            y="37"
            width="11"
            height="11"
            rx="2.6"
            fill="rgba(255,255,255,0.16)"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="0.9"
          />
        </g>
        <path
          d="M16 18 L64 18 L57.5 82 C57 86.2 53.8 88 49.5 88 L30.5 88 C26.2 88 23 86.2 22.5 82 Z"
          className="stroke-black/25 dark:stroke-white/35"
          strokeWidth="1.4"
        />
        <path
          d="M22.5 25 L26 78"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 80 96"
      fill="none"
      aria-hidden="true"
      className="h-24 w-20 overflow-visible transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-105"
    >
      <defs>
        <clipPath id="nusco-cup-blanc">
          <path d="M16 18 L64 18 L57.5 82 C57 86.2 53.8 88 49.5 88 L30.5 88 C26.2 88 23 86.2 22.5 82 Z" />
        </clipPath>
        <linearGradient id="nusco-blanc-esp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f2c18" />
          <stop offset="100%" stopColor="#190d07" />
        </linearGradient>
        <linearGradient id="nusco-blanc-cream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbf2" />
          <stop offset="100%" stopColor="#e3cca8" />
        </linearGradient>
      </defs>
      <g clipPath="url(#nusco-cup-blanc)">
        <rect x="12" y="42" width="56" height="50" fill="url(#nusco-blanc-esp)" />
        {/* Velvety cold cream crown */}
        <path
          className="animate-sway-cream"
          d="M12 23 Q27 18 40 22 Q53 26 68 22 L68 46 Q53 50 40 45 Q27 41 12 46 Z"
          fill="url(#nusco-blanc-cream)"
        />
        {/* Nutmeg / orange zest dust */}
        <circle cx="31" cy="30" r="1.25" fill="#8b5a2b" />
        <circle cx="42" cy="27" r="1.35" fill="#8b5a2b" />
        <circle cx="49" cy="32" r="1.1" fill="#8b5a2b" />
        <circle cx="36" cy="34" r="1" fill="#a86d36" />
        {/* Submerged ice */}
        <rect
          className="animate-bob-ice"
          x="30"
          y="55"
          width="12.5"
          height="12.5"
          rx="3"
          fill="rgba(255,255,255,0.13)"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="0.9"
        />
      </g>
      <path
        d="M16 18 L64 18 L57.5 82 C57 86.2 53.8 88 49.5 88 L30.5 88 C26.2 88 23 86.2 22.5 82 Z"
        className="stroke-black/25 dark:stroke-white/35"
        strokeWidth="1.4"
      />
      <path
        d="M22.5 25 L26 78"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SignaturesSection() {
  const { mood, setMood } = useAtmosphere();
  const { playIceClink } = useSound();
  const [addedName, setAddedName] = useState<string | null>(null);

  const activePalette = MOOD_PALETTES[mood];

  const handleQuickAdd = (e: React.MouseEvent, item: SignatureDrink) => {
    e.preventDefault();
    e.stopPropagation();
    setMood(item.mood);
    playIceClink();
    window.dispatchEvent(
      new CustomEvent('nusco:add-order', {
        detail: [
          {
            name: item.name,
            variant: item.quickAddVariant,
            price: item.quickAddPrice,
          },
        ],
      })
    );
    setAddedName(item.name);
    setTimeout(() => {
      setAddedName((curr) => (curr === item.name ? null : curr));
    }, 950);
  };

  return (
    <section id="signatures" className="relative mx-auto max-w-6xl px-6 py-24 sm:px-8">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <RevealObject
            y={14}
            className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-accent"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>02 · New Signatures</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-surface/75 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-secondary backdrop-blur-md dark:border-white/10 dark:bg-[#111114]/70">
              <span
                className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
                style={{ backgroundColor: activePalette.accentHexDark }}
              />
              <span>Mood · {activePalette.label}</span>
            </span>
          </RevealObject>
          <SplitText
            as="h2"
            text="Three Fresh Pours to Try First."
            className="text-3xl font-semibold tracking-[-0.03em] text-primary sm:text-5xl"
          />
        </div>
        <RevealParagraph
          delay={0.12}
          sentences={[
            'Our latest house creations—balanced for IKN’s climate and pace.',
            'Hover a pour to shift the room light.',
          ]}
          className="max-w-sm text-sm leading-relaxed text-secondary"
        />
      </div>

      <div className="relative">
        {/* Dynamic ambient aura behind frosted signature cards */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 top-1/2 -z-10 h-72 -translate-y-1/2 rounded-full blur-3xl transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse at center, rgba(${activePalette.darkRgb.join(', ')}, 0.18) 0%, transparent 70%)`,
          }}
        />

        <div className="grid gap-6 md:grid-cols-3">
          {SIGNATURES.map((item, idx) => {
            const isSelectedMood = mood === item.mood;
            const justAdded = addedName === item.name;
            return (
              <RevealObject key={item.name} delay={idx * 0.1} y={30}>
                <SpotlightCard
                  tilt
                  cursorLabel="TASTE"
                  spotlightColor={item.spotlightRgba}
                  onMouseEnter={() => setMood(item.mood)}
                  className={`group flex h-full flex-col justify-between rounded-[24px] border bg-surface/70 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_8px_28px_rgba(22,20,18,0.06)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 dark:bg-[#111114]/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_36px_rgba(0,0,0,0.45)] sm:p-7 ${
                    isSelectedMood
                      ? 'border-accent/55 dark:border-white/25'
                      : 'border-black/10 hover:border-accent/45 dark:border-white/12'
                  }`}
                >
                  <div className="relative z-10">
                    {/* Top Index + Quick Add Pill */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-secondary/75">{item.index}</span>
                      <motion.button
                        type="button"
                        data-cursor="+ ADD"
                        whileTap={{ scale: 0.92 }}
                        onClick={(e) => handleQuickAdd(e, item)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                          justAdded
                            ? 'border-status-open bg-status-open text-on-accent'
                            : 'border-black/10 bg-surface-elevated/85 text-primary hover:border-accent hover:bg-accent hover:text-on-accent dark:border-white/12 dark:bg-[#18181D]/85'
                        }`}
                      >
                        {justAdded ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>
                              {item.quickAddVariant} {item.quickAddPrice}K
                            </span>
                          </>
                        )}
                      </motion.button>
                    </div>

                    {/* Interactive Layered Drink Glass Stage */}
                    <div
                      onClick={() => {
                        setMood(item.mood);
                        playIceClink();
                      }}
                      className="relative mt-4 flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-black/[0.06] dark:border-white/[0.07]"
                      style={{
                        background: `radial-gradient(circle at 50% 62%, rgba(${item.accentRgb}, 0.2), rgba(7, 7, 9, 0.04) 76%)`,
                      }}
                    >
                      <LayeredDrinkGlass mood={item.mood} />
                    </div>

                    <p
                      className={`mt-5 font-mono text-[11px] uppercase tracking-[0.16em] ${item.badgeClass}`}
                    >
                      {item.badge}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-primary">
                      {item.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-secondary">{item.desc}</p>
                  </div>

                  {/* Tasting Profile Meters + Notes + Link */}
                  <div className="relative z-10 mt-6">
                    <div className="space-y-2 rounded-xl border border-black/[0.07] bg-ground/45 p-3 font-mono text-[10px] dark:border-white/[0.07] dark:bg-[#070709]/45">
                      {(
                        [
                          ['Acidity', item.profile.acidity],
                          ['Body', item.profile.body],
                          ['Sweet', item.profile.sweetness],
                        ] as const
                      ).map(([label, pct]) => (
                        <div key={label} className="grid grid-cols-[54px_1fr] items-center gap-2.5">
                          <span className="uppercase tracking-wider text-secondary">{label}</span>
                          <div className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${pct}%` }}
                              viewport={{ once: false, amount: 0.2 }}
                              transition={{ duration: 0.8, delay: 0.12 + idx * 0.06, ease: EASE_EDITORIAL }}
                              className="h-full rounded-full"
                              style={{
                                background: `linear-gradient(90deg, rgba(${item.accentRgb}, 0.55), rgb(${item.accentRgb}))`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.notes.map((note) => (
                        <span
                          key={note}
                          className="rounded-full border border-black/[0.08] bg-surface-elevated/70 px-2.5 py-1 font-mono text-[10px] tracking-wide text-secondary backdrop-blur-sm dark:border-white/[0.08] dark:bg-[#18181D]/65"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <a
                      href="#menu"
                      data-cursor="MENU"
                      onClick={() => {
                        setMood(item.mood);
                        playIceClink();
                        window.dispatchEvent(
                          new CustomEvent('nusco:select-menu', { detail: item.name })
                        );
                      }}
                      className="mt-4 flex items-center justify-between border-t border-black/[0.08] pt-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-secondary transition-colors hover:text-accent dark:border-white/[0.08]"
                    >
                      <span>See in Full Menu</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </SpotlightCard>
              </RevealObject>
            );
          })}
        </div>
      </div>
    </section>
  );
}

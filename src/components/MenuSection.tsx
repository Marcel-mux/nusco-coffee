'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Cloud,
  Coffee,
  Copy,
  Flame,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS, type MenuCategory, type MenuItem } from '@/data/menu';
import { copyToClipboard } from '@/lib/clipboard';
import { useAtmosphere, type AtmosphereMood } from '@/components/AtmosphereContext';
import { useSound } from '@/components/SoundProvider';
import {
  EASE_EDITORIAL,
  RevealObject,
  RevealParagraph,
  SplitText,
} from '@/components/MotionPrimitives';

type TempFilter = 'all' | 'hot' | 'ice';

interface OrderEntry {
  key: string;
  name: string;
  variant: 'Hot' | 'Ice' | 'Regular';
  price: number;
  qty: number;
}

interface MoodPairing {
  id: string;
  label: string;
  mood: AtmosphereMood;
  icon: typeof Sun;
  title: string;
  summary: string;
  items: Array<{ name: string; variant: 'Hot' | 'Ice' | 'Regular'; price: number }>;
}

const MOOD_PAIRINGS: MoodPairing[] = [
  {
    id: 'heat',
    label: 'Panas abis dari site',
    mood: 'citrus',
    icon: Sun,
    title: 'Nusco Citrus (Ice · 23K) + French Fries (20K)',
    summary: 'Asam segar citrus & espresso dingin buat reset panas siang IKN.',
    items: [
      { name: 'Nusco Citrus', variant: 'Ice', price: 23 },
      { name: 'French Fries', variant: 'Regular', price: 20 },
    ],
  },
  {
    id: 'focus',
    label: 'Butuh fokus pagi',
    mood: 'berry',
    icon: Zap,
    title: 'Berrycano (Hot · 20K) + Gyoza (20K)',
    summary: 'Body americano tajam dengan aroma dark berry biar langsung melek.',
    items: [
      { name: 'Berrycano', variant: 'Hot', price: 20 },
      { name: 'Gyoza', variant: 'Regular', price: 20 },
    ],
  },
  {
    id: 'chill',
    label: 'Creamy & santai sore',
    mood: 'blanc',
    icon: Cloud,
    title: 'Mont Blanc (Ice · 28K) + Mix Platter (35K)',
    summary: 'Velvety cold cream crown di atas espresso dingin buat ngobrol santai.',
    items: [
      { name: 'Mont Blanc', variant: 'Ice', price: 28 },
      { name: 'Mix Platter', variant: 'Regular', price: 35 },
    ],
  },
  {
    id: 'comfort',
    label: 'Klasik & nyaman',
    mood: 'citrus',
    icon: Coffee,
    title: 'Aren Latte (Ice · 23K) + Indomie (18K)',
    summary: 'Kombo andalan harian Project DPR 2—manis aren pas & hangat bikin kenyang.',
    items: [
      { name: 'Aren Latte', variant: 'Ice', price: 23 },
      { name: 'Indomie', variant: 'Regular', price: 18 },
    ],
  },
];

export function MenuSection() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Coffee');
  const [tempFilter, setTempFilter] = useState<TempFilter>('all');
  const [query, setQuery] = useState('');
  const [hasFiltered, setHasFiltered] = useState(false);
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderEntry[]>([]);
  const [trayOpen, setTrayOpen] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [activeMoodId, setActiveMoodId] = useState<string>('heat');
  const [addedPairingId, setAddedPairingId] = useState<string | null>(null);
  const { setMood } = useAtmosphere();
  const { playIceClink, playHotPour, playTap } = useSound();

  const activePairing =
    MOOD_PAIRINGS.find((p) => p.id === activeMoodId) ?? MOOD_PAIRINGS[0];
  const activePairingTotal = activePairing.items.reduce((sum, i) => sum + i.price, 0);

  const appendOrderEntries = useCallback(
    (entries: Array<{ name: string; variant: 'Hot' | 'Ice' | 'Regular'; price: number }>) => {
      setOrder((prev) => {
        const next = [...prev];
        for (const entry of entries) {
          const key = `${entry.name}-${entry.variant}`;
          const existingIdx = next.findIndex((e) => e.key === key);
          if (existingIdx >= 0) {
            next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + 1 };
          } else {
            next.push({
              key,
              name: entry.name,
              variant: entry.variant,
              price: entry.price,
              qty: 1,
            });
          }
        }
        return next;
      });
    },
    []
  );

  const categoryItems = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  const hasHotAndIce = useMemo(
    () =>
      categoryItems.some((item) => item.hot !== undefined) &&
      categoryItems.some((item) => item.ice !== undefined),
    [categoryItems]
  );

  const isBeverage =
    activeCategory === 'Coffee' || activeCategory === 'Non Coffee' || activeCategory === 'Tea';

  useEffect(() => {
    const onSelectItem = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      if (!name) return;
      setHasFiltered(true);
      setActiveCategory('Coffee');
      setTempFilter('all');
      setQuery(name);
    };
    const onAddOrder = (e: Event) => {
      const entries = (
        e as CustomEvent<Array<{ name: string; variant: 'Hot' | 'Ice' | 'Regular'; price: number }>>
      ).detail;
      if (!Array.isArray(entries) || entries.length === 0) return;
      appendOrderEntries(entries);
    };
    window.addEventListener('nusco:select-menu', onSelectItem);
    window.addEventListener('nusco:add-order', onAddOrder);
    return () => {
      window.removeEventListener('nusco:select-menu', onSelectItem);
      window.removeEventListener('nusco:add-order', onAddOrder);
    };
  }, [appendOrderEntries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (!q && item.category !== activeCategory) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return false;
      }
      if (!q && hasHotAndIce) {
        if (tempFilter === 'hot' && !item.hot) return false;
        if (tempFilter === 'ice' && !item.ice) return false;
      }
      return true;
    });
  }, [activeCategory, hasHotAndIce, query, tempFilter]);

  const addOrder = (item: MenuItem, variant: 'Hot' | 'Ice' | 'Regular', price: number) => {
    const key = `${item.name}-${variant}`;
    if (variant === 'Ice') {
      playIceClink();
    } else if (variant === 'Hot') {
      playHotPour();
    } else {
      playTap();
    }
    setJustAddedKey(key);
    setTimeout(() => {
      setJustAddedKey((curr) => (curr === key ? null : curr));
    }, 650);
    appendOrderEntries([{ name: item.name, variant, price }]);
  };

  const handleAddPairing = (pairing: MoodPairing) => {
    appendOrderEntries(pairing.items);
    const hasIce = pairing.items.some((i) => i.variant === 'Ice');
    if (hasIce) playIceClink();
    else playHotPour();
    setAddedPairingId(pairing.id);
    setTimeout(() => {
      setAddedPairingId((curr) => (curr === pairing.id ? null : curr));
    }, 1000);
  };

  const updateQty = (key: string, delta: number) => {
    setOrder((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
  };

  const totalItems = order.reduce((sum, e) => sum + e.qty, 0);
  const totalPrice = order.reduce((sum, e) => sum + e.price * e.qty, 0);

  const handleCopyOrder = async () => {
    const lines = [
      'Order nusco — Project DPR 2 IKN:',
      ...order.map(
        (e) =>
          `- ${e.qty}x ${e.name}${e.variant !== 'Regular' ? ` (${e.variant})` : ''} — ${e.price * e.qty}K`
      ),
      `Total: Rp ${(totalPrice * 1000).toLocaleString('id-ID')}`,
    ].join('\n');
    const ok = await copyToClipboard(lines);
    if (ok) {
      setCopiedOrder(true);
      setTimeout(() => setCopiedOrder(false), 2000);
    }
  };

  const getCount = (cat: MenuCategory) => MENU_ITEMS.filter((i) => i.category === cat).length;

  return (
    <section id="menu" className="relative mx-auto max-w-6xl px-6 py-28 sm:px-8">
      {/* Header */}
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <RevealObject y={14} className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            <span>03 · Daily Pour & Kitchen</span>
          </RevealObject>
          <SplitText
            as="h2"
            text="Crafted for Every Hour."
            className="text-3xl font-semibold tracking-[-0.03em] text-primary sm:text-5xl"
          />
        </div>
        <RevealParagraph
          delay={0.1}
          sentences={[
            'All prices in thousand IDR.',
            'Tap any price pill to build a quick order note.',
          ]}
          className="max-w-sm text-sm leading-relaxed text-secondary"
        />
      </div>

      {/* Barista Mood Matcher */}
      <RevealObject delay={0.08} className="mb-10">
        <div
          data-cursor="MATCH"
          className="rounded-3xl border border-black/10 bg-surface/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_10px_30px_rgba(22,20,18,0.05)] backdrop-blur-xl backdrop-saturate-150 sm:p-5 dark:border-white/12 dark:bg-[#111114]/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_12px_36px_rgba(0,0,0,0.4)]"
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
              <Flame className="h-3.5 w-3.5" />
              <span>Barista Mood Matcher</span>
            </span>
            <span className="font-mono text-[11px] text-secondary">
              Lagi butuh vibes apa sekarang?
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {MOOD_PAIRINGS.map((pairing) => {
              const Icon = pairing.icon;
              const selected = pairing.id === activePairing.id;
              return (
                <button
                  key={pairing.id}
                  type="button"
                  onClick={() => {
                    setActiveMoodId(pairing.id);
                    setMood(pairing.mood);
                    playTap();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    selected
                      ? 'border-accent bg-accent text-on-accent shadow-[0_6px_18px_rgba(229,154,56,0.28)]'
                      : 'border-black/10 bg-ground/60 text-secondary hover:border-accent/45 hover:text-primary dark:border-white/10 dark:bg-[#18181D]/70'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{pairing.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePairing.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
              className="mt-4 flex flex-col justify-between gap-3.5 rounded-2xl border border-black/[0.07] bg-ground/55 px-4 py-3.5 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#070709]/55"
            >
              <div>
                <p className="text-sm font-semibold text-primary">{activePairing.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-secondary">
                  {activePairing.summary}
                </p>
              </div>
              <motion.button
                type="button"
                data-cursor="+ ADD"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAddPairing(activePairing)}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  addedPairingId === activePairing.id
                    ? 'bg-status-open text-on-accent'
                    : 'bg-primary text-on-accent hover:bg-accent hover:text-on-accent'
                }`}
              >
                {addedPairingId === activePairing.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Pairing Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Pairing · {activePairingTotal}K</span>
                  </>
                )}
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>
      </RevealObject>

      {/* Controls Bar */}
      <RevealObject delay={0.12} className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {MENU_CATEGORIES.map((category) => {
            const active = !query.trim() && activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  playTap();
                  setHasFiltered(true);
                  setQuery('');
                  setActiveCategory(category);
                  setTempFilter('all');
                }}
                className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-transparent text-on-accent'
                    : 'border-black/10 bg-surface text-secondary hover:border-black/25 hover:text-primary dark:border-white/10 dark:bg-[#111114]/70 dark:hover:border-white/20'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeMenuTab"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                )}
                <span className="relative z-10">{category}</span>
                <span
                  className={`relative z-10 font-mono text-[11px] ${
                    active ? 'text-on-accent/70' : 'text-secondary/65'
                  }`}
                >
                  {getCount(category)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Temp Filter */}
        <div className="flex flex-wrap items-center gap-3">
          {hasHotAndIce && !query.trim() && (
            <div className="inline-flex rounded-full border border-black/10 bg-surface p-1 font-mono text-xs dark:border-white/10 dark:bg-[#111114]">
              {(['all', 'hot', 'ice'] as TempFilter[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setHasFiltered(true);
                    setTempFilter(t);
                  }}
                  className={`relative rounded-full px-3 py-1 uppercase transition-colors ${
                    tempFilter === t ? 'text-on-accent' : 'text-secondary hover:text-primary'
                  }`}
                >
                  {tempFilter === t && (
                    <motion.span
                      layoutId="tempPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <span className="relative z-10">{t}</span>
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setHasFiltered(true);
                setQuery(e.target.value);
              }}
              placeholder="Search menu..."
              aria-label="Search menu items"
              className="w-full rounded-full border border-black/10 bg-surface py-2 pr-8 pl-9 text-sm text-primary placeholder:text-secondary/60 focus:border-accent/60 focus:outline-none dark:border-white/10 dark:bg-[#111114]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-secondary hover:text-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </RevealObject>

      {/* Column Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.35 }}
        transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
        className="mb-2 flex items-center justify-between border-b border-black/10 pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-secondary/75 sm:px-3 dark:border-white/10"
      >
        <span>{query.trim() ? `Search results (${filtered.length})` : `${activeCategory} Selection`}</span>
        {(isBeverage && !query.trim()) ||
        (query.trim() && filtered.some((i) => i.hot !== undefined || i.ice !== undefined)) ? (
          <div className="flex shrink-0 gap-3 sm:gap-8">
            <span className="w-16 text-center">Hot</span>
            <span className="w-16 text-center">Ice</span>
          </div>
        ) : (
          <span className="w-20 text-right">Price</span>
        )}
      </motion.div>

      {/* Menu List */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeCategory}-${tempFilter}-${query.trim()}`}
          initial={hasFiltered ? { opacity: 0, y: 12 } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
        >
          {filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-secondary">
              {query.trim()
                ? `No menu items match “${query.trim()}”.`
                : `No ${tempFilter} items available in ${activeCategory}.`}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const showDual = item.hot !== undefined || item.ice !== undefined;
              const hotKey = `${item.name}-Hot`;
              const iceKey = `${item.name}-Ice`;
              const regKey = `${item.name}-Regular`;

              const rowRevealProps = {
                initial: { opacity: 0, y: 22, filter: 'blur(4px)' },
                whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
                viewport: { once: false, amount: 0.15 },
                transition: {
                  duration: hasFiltered ? 0.45 : 0.55,
                  delay: Math.min((idx % 5) * 0.045, 0.22),
                  ease: EASE_EDITORIAL,
                },
              };

              const lineRevealProps = {
                initial: { scaleX: 0, opacity: 0 },
                whileInView: { scaleX: 1, opacity: 1 },
                viewport: { once: false, amount: 0.15 },
                transition: {
                  duration: hasFiltered ? 0.5 : 0.65,
                  delay: Math.min((idx % 5) * 0.045, 0.22),
                  ease: EASE_EDITORIAL,
                },
              };

              return (
                <motion.div
                  key={`${item.category}-${item.name}`}
                  {...rowRevealProps}
                  className="group relative flex items-center justify-between gap-4 py-4 transition-colors duration-200 hover:bg-black/[0.025] sm:px-3 dark:hover:bg-white/[0.025]"
                >
                  {/* Animated hairline divider */}
                  <motion.span
                    aria-hidden="true"
                    {...lineRevealProps}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-black/[0.07] dark:bg-white/[0.07]"
                  />

                  {/* Hover left accent line */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[2px] scale-y-0 rounded-full bg-accent transition-transform duration-300 group-hover:scale-y-100"
                  />

                  <div className="flex min-w-0 items-center gap-3 pl-1">
                    <span className="hidden font-mono text-[11px] text-secondary/55 sm:inline">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-medium text-primary transition-transform duration-300 group-hover:translate-x-1.5 sm:text-lg">
                        {item.name}
                      </span>
                      {item.isNew && (
                        <span className="rounded-full border border-accent/40 bg-accent/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                          New
                        </span>
                      )}
                      {query.trim() && (
                        <span className="rounded-full border border-black/10 px-2 py-0.5 font-mono text-[10px] text-secondary dark:border-white/10">
                          {item.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {showDual ? (
                    <div className="flex shrink-0 items-center gap-3 sm:gap-8">
                      <div className="flex w-16 justify-center">
                        {item.hot ? (
                          <motion.button
                            type="button"
                            data-cursor="+ HOT"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => addOrder(item, 'Hot', item.hot!)}
                            title={`Add ${item.name} (Hot)`}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                              justAddedKey === hotKey
                                ? 'border-status-open bg-status-open text-on-accent'
                                : 'border-black/10 bg-surface text-secondary hover:border-accent/60 hover:bg-accent/15 hover:text-primary dark:border-white/10 dark:bg-[#111114]'
                            }`}
                          >
                            <span>{item.hot}K</span>
                            {justAddedKey === hotKey ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Plus className="h-3 w-3 opacity-60" />
                            )}
                          </motion.button>
                        ) : (
                          <span className="font-mono text-xs text-secondary/40">—</span>
                        )}
                      </div>

                      <div className="flex w-16 justify-center">
                        {item.ice ? (
                          <motion.button
                            type="button"
                            data-cursor="+ ICE"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => addOrder(item, 'Ice', item.ice!)}
                            title={`Add ${item.name} (Ice)`}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs font-medium transition-colors ${
                              justAddedKey === iceKey
                                ? 'border-status-open bg-status-open text-on-accent'
                                : 'border-black/15 bg-surface-elevated text-primary hover:border-accent hover:bg-accent hover:text-on-accent dark:border-white/15 dark:bg-[#18181D]'
                            }`}
                          >
                            <span>{item.ice}K</span>
                            {justAddedKey === iceKey ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Plus className="h-3 w-3 opacity-70" />
                            )}
                          </motion.button>
                        ) : (
                          <span className="font-mono text-xs text-secondary/40">—</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex w-20 shrink-0 justify-end">
                      {item.price ? (
                        <motion.button
                          type="button"
                          data-cursor="+ ADD"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => addOrder(item, 'Regular', item.price!)}
                          title={`Add ${item.name}`}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs font-medium transition-colors ${
                            justAddedKey === regKey
                              ? 'border-status-open bg-status-open text-on-accent'
                              : 'border-black/15 bg-surface-elevated text-primary hover:border-accent hover:bg-accent hover:text-on-accent dark:border-white/15 dark:bg-[#18181D]'
                          }`}
                        >
                          <span>{item.price}K</span>
                          {justAddedKey === regKey ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Plus className="h-3 w-3 opacity-70" />
                          )}
                        </motion.button>
                      ) : (
                        <span className="font-mono text-xs text-secondary/40">—</span>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </motion.div>
      </AnimatePresence>

      {/* Floating Quick Order Tray */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="fixed inset-x-4 bottom-5 z-40 mx-auto max-w-lg"
          >
            <div className="overflow-hidden rounded-3xl border border-accent/35 bg-surface/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_20px_50px_rgba(22,20,18,0.16)] backdrop-blur-2xl backdrop-saturate-150 dark:bg-[#111114]/70 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_60px_rgba(0,0,0,0.75)]">
              <AnimatePresence>
                {trayOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="border-b border-black/10 px-5 py-4 dark:border-white/10"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-xs uppercase tracking-wider text-accent">
                        Order Note
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOrder([]);
                          setTrayOpen(false);
                        }}
                        className="font-mono text-[11px] text-secondary hover:text-primary"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1" data-lenis-prevent>
                      {order.map((entry) => (
                        <div
                          key={entry.key}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-primary">{entry.name}</span>
                            {entry.variant !== 'Regular' && (
                              <span className="ml-2 font-mono text-[11px] text-secondary">
                                {entry.variant}
                              </span>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="font-mono text-xs text-secondary">
                              {entry.price * entry.qty}K
                            </span>
                            <div className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-surface-elevated p-0.5 dark:border-white/10 dark:bg-[#18181D]">
                              <button
                                type="button"
                                onClick={() => updateQty(entry.key, -1)}
                                className="rounded-full p-1 text-secondary hover:text-primary"
                                aria-label={`Decrease ${entry.name}`}
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-5 text-center font-mono text-xs text-primary">
                                {entry.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(entry.key, 1)}
                                className="rounded-full p-1 text-secondary hover:text-primary"
                                aria-label={`Increase ${entry.name}`}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setTrayOpen((o) => !o)}
                  className="flex items-center gap-3 text-left"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-on-accent">
                    <ShoppingBag className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {totalItems} {totalItems === 1 ? 'item' : 'items'} · {totalPrice}K
                    </p>
                    <p className="font-mono text-[11px] text-secondary">
                      {trayOpen ? 'Tap to minimize' : 'Tap to review list'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-accent transition-colors hover:bg-accent hover:text-on-accent"
                >
                  {copiedOrder ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Order</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

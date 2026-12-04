'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, VolumeX, X } from 'lucide-react';
import { EASE_EDITORIAL } from '@/components/MotionPrimitives';
import { useSound } from '@/components/SoundProvider';
import { useTheme } from '@/components/ThemeProvider';

const NAV_ITEMS = [
  { id: 'manifesto', label: 'Story' },
  { id: 'signatures', label: 'Signatures' },
  { id: 'menu', label: 'Menu' },
  { id: 'visit', label: 'Visit IKN' },
];

function subscribeWitaMinute(callback: () => void) {
  const id = setInterval(callback, 30000);
  return () => clearInterval(id);
}

function getWitaStateSnapshot() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const wita = new Date(utc + 8 * 3600000);
  const hour = wita.getHours();
  const mins = String(wita.getMinutes()).padStart(2, '0');
  const hrs = String(hour).padStart(2, '0');
  const isOpen = hour >= 9 && hour < 19;
  return `${isOpen ? '1' : '0'}|${hrs}:${mins} WITA`;
}

function getServerWitaSnapshot() {
  return '1|--:-- WITA';
}

export function Navbar() {
  const [docked, setDocked] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, mounted, toggleTheme } = useTheme();
  const { enabled: soundEnabled, toggleSound, playTap } = useSound();

  const snapshot = useSyncExternalStore(
    subscribeWitaMinute,
    getWitaStateSnapshot,
    getServerWitaSnapshot
  );
  const [openFlag, timeLabel] = snapshot.split('|');
  const isOpen = openFlag === '1';

  useEffect(() => {
    const onScroll = () => {
      setDocked(window.scrollY > 56);
      const scrollMid = window.scrollY + window.innerHeight * 0.35;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollMid) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex flex-col items-center px-4 pt-4">
      <motion.nav
        initial={{ y: -22, opacity: 0, filter: 'blur(6px)' }}
        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
        className={`flex w-full max-w-5xl items-center justify-between rounded-full border px-4 py-2 transition-all duration-500 sm:px-5 ${
          docked
            ? 'border-black/10 bg-surface/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_12px_36px_rgba(22,20,18,0.09)] backdrop-blur-2xl backdrop-saturate-150 dark:border-white/15 dark:bg-[#111114]/55 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_12px_40px_rgba(0,0,0,0.6)]'
            : 'border-black/[0.08] bg-surface/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/[0.08] dark:bg-[#070709]/35 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
        }`}
      >
        <a
          href="#top"
          onClick={() => setMobileOpen(false)}
          className="group flex shrink-0 items-center gap-2 py-0.5 transition-opacity hover:opacity-95"
          aria-label="nusco home"
        >
          <Image
            src="/nusco-mark-transparent.png"
            alt="nusco mark"
            width={381}
            height={218}
            className="nusco-logo-img h-3.5 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
            priority
          />
          <span
            aria-hidden="true"
            className="h-3 w-px bg-black/20 transition-colors duration-300 group-hover:bg-accent dark:bg-white/25"
          />
          <Image
            src="/nusco-wordmark-transparent.png"
            alt="nusco"
            width={735}
            height={133}
            className="nusco-logo-img h-2.5 w-auto shrink-0 object-contain"
            priority
          />
        </a>

        <div className="hidden items-center gap-1 sm:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'text-primary' : 'text-secondary hover:text-primary'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full border border-black/10 bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.07]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            data-cursor="SOUND"
            whileTap={{ scale: 0.92 }}
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute café ambience and SFX' : 'Enable café ambience and SFX'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Café SFX & Ambience ON' : 'Enable Café SFX & Ambience'}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[10px] uppercase tracking-wider transition-all ${
              soundEnabled
                ? 'border-accent/60 bg-accent/15 text-primary shadow-[0_0_16px_rgba(229,154,56,0.22)]'
                : 'border-black/10 bg-black/[0.03] text-secondary hover:border-accent/50 hover:text-primary dark:border-white/10 dark:bg-white/[0.04]'
            }`}
          >
            {soundEnabled ? (
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span className="animate-eq-1 h-full w-[2px] rounded-full bg-accent" />
                <span className="animate-eq-2 h-full w-[2px] rounded-full bg-accent" />
                <span className="animate-eq-3 h-full w-[2px] rounded-full bg-accent" />
              </span>
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">{soundEnabled ? 'SFX ON' : 'SFX'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              playTap();
              const rect = e.currentTarget.getBoundingClientRect();
              toggleTheme({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            aria-label={
              mounted && theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'
            }
            title={
              mounted && theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'
            }
            className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-black/[0.03] text-primary transition-colors hover:border-accent/50 hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mounted && theme === 'light' ? (
                <motion.span
                  key="moon"
                  initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                  className="flex items-center justify-center"
                >
                  <Moon className="h-3.5 w-3.5" />
                </motion.span>
              ) : (
                <motion.span
                  key="sun"
                  initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                  className="flex items-center justify-center"
                >
                  <Sun className="h-3.5 w-3.5 text-accent" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <a
            href="#visit"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-full border border-black/10 bg-black/[0.03] px-3 py-1.5 font-mono text-[11px] tracking-wider text-primary transition-colors hover:border-accent/40 hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.07]"
          >
            <span className="relative flex h-2 w-2">
              {isOpen && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-open opacity-65" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isOpen ? 'bg-status-open' : 'bg-zinc-500'
                }`}
              />
            </span>
            <span className="hidden sm:inline">
              {isOpen ? `OPEN · ${timeLabel}` : `CLOSED · ${timeLabel}`}
            </span>
            <span className="sm:hidden">{isOpen ? 'OPEN' : 'CLOSED'}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-black/[0.03] text-primary transition-colors hover:border-accent/50 hover:bg-black/[0.06] sm:hidden dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
          >
            {mobileOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="mt-2 w-full max-w-5xl rounded-2xl border border-black/10 bg-surface/75 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_16px_40px_rgba(22,20,18,0.12)] backdrop-blur-2xl backdrop-saturate-150 sm:hidden dark:border-white/15 dark:bg-[#111114]/70 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_48px_rgba(0,0,0,0.7)]"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-center text-sm font-medium transition-colors ${
                      active
                        ? 'bg-primary text-on-accent'
                        : 'text-secondary hover:bg-black/[0.04] hover:text-primary dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

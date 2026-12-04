'use client';

import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'dark' | 'light';

interface ToggleOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: Theme;
  mounted: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: (origin?: ToggleOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  mounted: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = 'nusco-theme';
const THEME_EVENT = 'nusco-theme-change';

function applyThemeClass(next: Theme) {
  const root = document.documentElement;
  if (next === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function getClientTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage read failure
  }
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getServerTheme(): Theme {
  return 'dark';
}

const emptySubscribe = () => () => {};

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const commitTheme = useCallback((next: Theme) => {
    applyThemeClass(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write failure
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      commitTheme(next);
    },
    [commitTheme]
  );

  const toggleTheme = useCallback(
    (origin?: ToggleOrigin) => {
      const next: Theme = getClientTheme() === 'dark' ? 'light' : 'dark';
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const doc = document as DocumentWithViewTransition;

      if (prefersReducedMotion) {
        commitTheme(next);
        return;
      }

      if (typeof doc.startViewTransition === 'function') {
        const x = origin?.x ?? window.innerWidth / 2;
        const y = origin?.y ?? 32;
        const maxRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        const transition = doc.startViewTransition(() => {
          flushSync(() => {
            commitTheme(next);
          });
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 560,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Ignore aborted view transitions on rapid clicks
          });
        return;
      }

      // Smooth CSS fallback for browsers without View Transitions API
      const root = document.documentElement;
      root.classList.add('theme-transitioning');
      commitTheme(next);
      window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 420);
    },
    [commitTheme]
  );

  return (
    <ThemeContext.Provider value={{ theme, mounted, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

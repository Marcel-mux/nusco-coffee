'use client';

import { useEffect, useRef, useState } from 'react';
import { useAtmosphere } from '@/components/AtmosphereContext';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const { palette } = useAtmosphere();

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let rafId = 0;
    let isShowing = false;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;

      const target = e.target as HTMLElement | null;
      const isInput = target?.closest('input, textarea, select');
      if (isInput) {
        if (isShowing) {
          isShowing = false;
          setVisible(false);
        }
        return;
      }

      if (!isShowing) {
        x = tx;
        y = ty;
        isShowing = true;
        setVisible(true);
      }

      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorEl?.dataset.cursor || null;
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onPointerLeave = () => {
      isShowing = false;
      setVisible(false);
      setLabel(null);
    };

    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[70] hidden transition-opacity duration-200 md:block ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`flex items-center justify-center rounded-full border transition-all duration-200 ${
          label
            ? 'translate-x-4 translate-y-4 border-accent/60 bg-surface/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-primary shadow-[0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-md dark:bg-[#111114]/85 dark:shadow-[0_8px_28px_rgba(0,0,0,0.55)]'
            : '-translate-x-1/2 -translate-y-1/2 h-7 w-7 border-accent/40 bg-accent/[0.06]'
        }`}
        style={
          label
            ? { borderColor: `color-mix(in srgb, ${palette.accentHexDark} 65%, transparent)` }
            : undefined
        }
      >
        {label}
      </div>
    </div>
  );
}

'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

export function BeamsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isDark = document.documentElement.classList.contains('dark');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let pointerX = width * 0.5;
    let pointerY = height * 0.38;
    let targetX = pointerX;
    let targetY = pointerY;
    let scrollOffset = 0;

    const beams = Array.from({ length: 8 }, (_, i) => ({
      ratio: (i + 0.5) / 8,
      width: 75 + (i % 3) * 58,
      speed: 0.00035 + (i % 4) * 0.00014,
      phase: i * 1.18,
      alpha: 0.032 + (i % 3) * 0.014,
      slant: 90 + (i % 2) * 55,
    }));

    const particles: Particle[] = Array.from({ length: 28 }, (_, i) => ({
      x: (((i * 97) % 100) / 100) * width,
      y: (((i * 53) % 100) / 100) * height,
      r: 0.8 + (i % 3) * 0.7,
      vy: -(0.12 + (i % 4) * 0.07),
      vx: ((i % 3) - 1) * 0.08,
      alpha: 0.14 + (i % 4) * 0.08,
      phase: i * 0.9,
    }));

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const onScroll = () => {
      scrollOffset = window.scrollY;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    const render = (time: number) => {
      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;

      ctx.clearRect(0, 0, width, height);

      // Ambient warm focal glow anchored near logo center + gentle pointer drift
      const cx = width * 0.5 + (pointerX - width * 0.5) * 0.18;
      const cy = height * 0.36 + (pointerY - height * 0.36) * 0.14 - scrollOffset * 0.12;
      const centerGlow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        Math.max(width, height) * 0.48
      );
      if (isDark) {
        centerGlow.addColorStop(0, 'rgba(229, 154, 56, 0.13)');
        centerGlow.addColorStop(0.38, 'rgba(180, 92, 22, 0.05)');
        centerGlow.addColorStop(1, 'rgba(7, 7, 9, 0)');
      } else {
        centerGlow.addColorStop(0, 'rgba(217, 142, 43, 0.16)');
        centerGlow.addColorStop(0.42, 'rgba(196, 122, 27, 0.06)');
        centerGlow.addColorStop(1, 'rgba(246, 242, 234, 0)');
      }
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, width, height);

      // Pointer spotlight ripple
      const pointerGlow = ctx.createRadialGradient(
        pointerX,
        pointerY,
        0,
        pointerX,
        pointerY,
        280
      );
      if (isDark) {
        pointerGlow.addColorStop(0, 'rgba(243, 179, 92, 0.08)');
        pointerGlow.addColorStop(1, 'rgba(7, 7, 9, 0)');
      } else {
        pointerGlow.addColorStop(0, 'rgba(196, 122, 27, 0.09)');
        pointerGlow.addColorStop(1, 'rgba(246, 242, 234, 0)');
      }
      ctx.fillStyle = pointerGlow;
      ctx.fillRect(0, 0, width, height);

      // Drifting diagonal light beams
      for (const beam of beams) {
        const sway = Math.sin(time * beam.speed + beam.phase) * 65;
        const bx = beam.ratio * width + sway + (pointerX - width * 0.5) * 0.035;
        const grad = ctx.createLinearGradient(bx, 0, bx - beam.slant, height);
        if (isDark) {
          grad.addColorStop(0, 'rgba(247, 245, 240, 0)');
          grad.addColorStop(0.45, `rgba(229, 154, 56, ${beam.alpha})`);
          grad.addColorStop(0.75, `rgba(247, 245, 240, ${beam.alpha * 0.45})`);
          grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
        } else {
          grad.addColorStop(0, 'rgba(253, 251, 247, 0)');
          grad.addColorStop(0.45, `rgba(196, 122, 27, ${beam.alpha * 1.15})`);
          grad.addColorStop(0.75, `rgba(140, 88, 24, ${beam.alpha * 0.4})`);
          grad.addColorStop(1, 'rgba(246, 242, 234, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + beam.width, 0);
        ctx.lineTo(bx + beam.width - beam.slant, height);
        ctx.lineTo(bx - beam.slant, height);
        ctx.closePath();
        ctx.fill();
      }

      // Floating warm ambient motes
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(time * 0.0008 + p.phase) * 0.12;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + p.phase);
        ctx.fillStyle = isDark
          ? `rgba(243, 179, 92, ${p.alpha * twinkle})`
          : `rgba(166, 100, 18, ${p.alpha * 0.9 * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    const onThemeMutation = () => {
      isDark = document.documentElement.classList.contains('dark');
      if (prefersReducedMotion) {
        render(0);
      }
    };
    observer.disconnect();
    const themeObserver = new MutationObserver(onThemeMutation);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      themeObserver.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

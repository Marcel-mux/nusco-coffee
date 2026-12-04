'use client';

import { useEffect, useRef } from 'react';
import { MOOD_PALETTES, useAtmosphere } from '@/components/AtmosphereContext';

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
  const { mood } = useAtmosphere();
  const moodRef = useRef(mood);
  const renderOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    moodRef.current = mood;
    renderOnceRef.current?.();
  }, [mood]);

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
    let scrollOffset = window.scrollY;
    let smoothScroll = scrollOffset;

    const initialPalette = MOOD_PALETTES[moodRef.current];
    const currentRgb: [number, number, number] = [
      ...(isDark ? initialPalette.darkRgb : initialPalette.lightRgb),
    ];

    const beams = Array.from({ length: 7 }, (_, i) => ({
      ratio: (i + 0.5) / 7,
      width: 78 + (i % 3) * 56,
      speed: 0.00032 + (i % 4) * 0.00013,
      phase: i * 1.18,
      alpha: 0.03 + (i % 3) * 0.013,
      slant: 92 + (i % 2) * 54,
    }));

    const particles: Particle[] = Array.from({ length: 30 }, (_, i) => ({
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
      pointerX += (targetX - pointerX) * 0.05;
      pointerY += (targetY - pointerY) * 0.05;
      smoothScroll += (scrollOffset - smoothScroll) * 0.08;

      const palette = MOOD_PALETTES[moodRef.current];
      const targetRgb = isDark ? palette.darkRgb : palette.lightRgb;
      const lerpFactor = prefersReducedMotion ? 1 : 0.045;
      currentRgb[0] += (targetRgb[0] - currentRgb[0]) * lerpFactor;
      currentRgb[1] += (targetRgb[1] - currentRgb[1]) * lerpFactor;
      currentRgb[2] += (targetRgb[2] - currentRgb[2]) * lerpFactor;

      const r = Math.round(currentRgb[0]);
      const g = Math.round(currentRgb[1]);
      const b = Math.round(currentRgb[2]);

      // Full vividness in Hero; softens cleanly as you scroll down into editorial sections
      const heroFactor = Math.max(0.38, 1 - (smoothScroll / Math.max(height, 600)) * 0.55);
      const beamStrength = Math.max(0.22, 1 - (smoothScroll / Math.max(height, 600)) * 0.78);

      ctx.clearRect(0, 0, width, height);

      // 1. Primary ambient crema glow anchored gently around focal area + pointer drift
      const cx = width * 0.5 + (pointerX - width * 0.5) * 0.2;
      const cy = height * 0.36 + (pointerY - height * 0.36) * 0.15;
      const centerGlow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        Math.max(width, height) * 0.52
      );
      const baseAlpha = (isDark ? 0.135 : 0.145) * heroFactor;
      centerGlow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${baseAlpha})`);
      centerGlow.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${baseAlpha * 0.34})`);
      centerGlow.addColorStop(1, isDark ? 'rgba(7, 7, 9, 0)' : 'rgba(246, 242, 234, 0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Secondary drifting crema cloud in lower right for editorial depth
      const cx2 = width * 0.76 - (pointerX - width * 0.5) * 0.1 + Math.cos(time * 0.00035) * 55;
      const cy2 = height * 0.72 + Math.sin(time * 0.0003) * 42;
      const sideGlow = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, Math.max(width, height) * 0.38);
      const sideAlpha = (isDark ? 0.085 : 0.095) * (0.65 + (1 - heroFactor) * 0.45);
      sideGlow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${sideAlpha})`);
      sideGlow.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${sideAlpha * 0.25})`);
      sideGlow.addColorStop(1, isDark ? 'rgba(7, 7, 9, 0)' : 'rgba(246, 242, 234, 0)');
      ctx.fillStyle = sideGlow;
      ctx.fillRect(0, 0, width, height);

      // 3. Soft pointer aura ripple
      const pointerGlow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 270);
      pointerGlow.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${isDark ? 0.075 : 0.08})`);
      pointerGlow.addColorStop(1, isDark ? 'rgba(7, 7, 9, 0)' : 'rgba(246, 242, 234, 0)');
      ctx.fillStyle = pointerGlow;
      ctx.fillRect(0, 0, width, height);

      // 4. Procedural swirling crema / steam ribbons
      const ptrNormX = pointerX / Math.max(width, 1);
      const ptrNormY = pointerY / Math.max(height, 1);
      const stepX = Math.max(36, Math.floor(width / 26));
      ctx.save();
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        const baseY = height * (0.24 + k * 0.26) - (smoothScroll * (0.04 + k * 0.015)) % (height * 0.4);
        for (let x = -40; x <= width + 40; x += stepX) {
          const wave =
            Math.sin(x * 0.0055 + time * (0.00055 + k * 0.00012) + k * 2.1) * 26 +
            Math.cos(x * 0.0032 - time * 0.00042 + ptrNormX * 2.8) * 18;
          const y = baseY + wave + (ptrNormY - 0.5) * 34;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const ribbonAlpha = (isDark ? 0.055 : 0.05) * (1 - k * 0.22) * heroFactor;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${ribbonAlpha})`;
        ctx.lineWidth = 44 - k * 10;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();

      // 5. Drifting diagonal roastery light beams (vivid in Hero, subtle down-page)
      for (const beam of beams) {
        const sway = Math.sin(time * beam.speed + beam.phase) * 65;
        const bx = beam.ratio * width + sway + (pointerX - width * 0.5) * 0.035;
        const grad = ctx.createLinearGradient(bx, 0, bx - beam.slant, height);
        const a = beam.alpha * beamStrength;
        if (isDark) {
          grad.addColorStop(0, 'rgba(247, 245, 240, 0)');
          grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${a})`);
          grad.addColorStop(0.75, `rgba(247, 245, 240, ${a * 0.35})`);
          grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
        } else {
          grad.addColorStop(0, 'rgba(253, 251, 247, 0)');
          grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${a * 1.1})`);
          grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, ${a * 0.35})`);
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

      // 6. Floating warm coffee-dust / aroma motes
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(time * 0.0008 + p.phase) * 0.12;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + p.phase);
        const moteAlpha = p.alpha * twinkle * (isDark ? 1 : 0.82) * heroFactor;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${moteAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    renderOnceRef.current = () => {
      if (prefersReducedMotion) render(0);
    };

    rafId = requestAnimationFrame(render);

    const onThemeMutation = () => {
      isDark = document.documentElement.classList.contains('dark');
      if (prefersReducedMotion) {
        render(0);
      }
    };

    const themeObserver = new MutationObserver(onThemeMutation);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      renderOnceRef.current = null;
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
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

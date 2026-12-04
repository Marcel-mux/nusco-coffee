'use client';

import { useEffect, useRef, useState } from 'react';

interface ContourRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function ContourReveal({ children, className = '', delay = 0 }: ContourRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.92) return;

    const rafId = requestAnimationFrame(() => setHidden(true));
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHidden(false);
          observer.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-item ${hidden ? 'is-hidden' : 'is-visible'} ${className}`}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}

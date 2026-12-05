'use client';

import { useEffect, useRef, useState } from 'react';
import { NUSCO_COPY } from '@/data/nusco';
import { ScrollReveal } from '@/components/ScrollReveal';

function StatCounter({
  value,
  decimals,
  suffix,
}: {
  value: number;
  decimals: number;
  suffix: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(() =>
    value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.unobserve(el);
        const start = performance.now();
        const duration = 1200;

        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const cur = value * eased;
          setDisplay(
            cur.toLocaleString('en-US', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })
          );
          if (t < 1) rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [value, decimals]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function FieldCraftSection() {
  return (
    <section className="craft-section" id="craft" aria-labelledby="craft-heading">
      <div className="container">
        <ScrollReveal>
          <p className="eyebrow mono soft-backdrop">{NUSCO_COPY.numbers.eyebrow}</p>
        </ScrollReveal>
        <ScrollReveal delay={0.05}>
          <h2 id="craft-heading" className="narrow soft-backdrop">
            {NUSCO_COPY.numbers.titleBefore} <em>{NUSCO_COPY.numbers.titleItalic}</em>{' '}
            {NUSCO_COPY.numbers.titleAfter}
          </h2>
        </ScrollReveal>

        <div className="stats">
          {NUSCO_COPY.numbers.stats.map((stat, idx) => (
            <ScrollReveal key={stat.label} className="stat" delay={idx * 0.07}>
              <div className="stat-num">
                <StatCounter
                  value={stat.value}
                  decimals={stat.decimals}
                  suffix={stat.suffix}
                />
              </div>
              <p>{stat.label}</p>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="pours-wrap" delay={0.12}>
          <span className="mono-label soft-backdrop">{NUSCO_COPY.numbers.logosLabel}</span>
          <ul className="pours-row">
            {NUSCO_COPY.numbers.logos.map((item) => (
              <li key={item.name} className={`pour-badge pour-${item.style}`}>
                {item.name}
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}

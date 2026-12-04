'use client';

import { useEffect, useRef, useState } from 'react';
import { CONTOUR_COPY } from '@/data/contour';
import { ContourReveal } from '@/components/ContourReveal';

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

export function ContourFieldSection() {
  return (
    <section className="numbers" id="craft" aria-labelledby="craft-heading">
      <div className="container">
        <ContourReveal>
          <p className="eyebrow mono scrim">{CONTOUR_COPY.numbers.eyebrow}</p>
        </ContourReveal>
        <ContourReveal delay={0.05}>
          <h2 id="craft-heading" className="narrow scrim">
            {CONTOUR_COPY.numbers.titleBefore} <em>{CONTOUR_COPY.numbers.titleItalic}</em>{' '}
            {CONTOUR_COPY.numbers.titleAfter}
          </h2>
        </ContourReveal>

        <div className="stats">
          {CONTOUR_COPY.numbers.stats.map((stat, idx) => (
            <ContourReveal key={stat.label} className="stat" delay={idx * 0.07}>
              <div className="stat-num">
                <StatCounter
                  value={stat.value}
                  decimals={stat.decimals}
                  suffix={stat.suffix}
                />
              </div>
              <p>{stat.label}</p>
            </ContourReveal>
          ))}
        </div>

        <ContourReveal className="logos-wrap" delay={0.12}>
          <span className="mono-label scrim">{CONTOUR_COPY.numbers.logosLabel}</span>
          <ul className="logos">
            {CONTOUR_COPY.numbers.logos.map((item) => (
              <li key={item.name} className={`logo logo-${item.style}`}>
                {item.name}
              </li>
            ))}
          </ul>
        </ContourReveal>
      </div>
    </section>
  );
}

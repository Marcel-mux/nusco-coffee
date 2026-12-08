'use client';

import { NUSCO_COPY, type TasteLayerKey } from '@/data/nusco';
import { ScrollReveal } from '@/components/ScrollReveal';

interface TasteLayersSectionProps {
  layers: Record<TasteLayerKey, boolean>;
  onToggle: (key: TasteLayerKey) => void;
}

export function TasteLayersSection({ layers, onToggle }: TasteLayersSectionProps) {
  const activeNames = NUSCO_COPY.layers.items
    .filter((item) => layers[item.key])
    .map((item) => item.name.split(' ')[0].toUpperCase());

  return (
    <section className="taste-section" id="layers" aria-labelledby="layers-heading">
      <div className="container taste-grid">
        <div className="taste-copy">
          <ScrollReveal>
            <p className="eyebrow mono">{NUSCO_COPY.layers.eyebrow}</p>
          </ScrollReveal>
          <ScrollReveal delay={0.05}>
            <h2 id="layers-heading">
              {NUSCO_COPY.layers.titleBefore} <em>{NUSCO_COPY.layers.titleItalic}</em>{' '}
              {NUSCO_COPY.layers.titleAfter}
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <p className="lede">{NUSCO_COPY.layers.sub}</p>
          </ScrollReveal>

          <div className="taste-list" id="taste-list">
            {NUSCO_COPY.layers.items.map((item, idx) => {
              const isOn = layers[item.key];
              return (
                <ScrollReveal key={item.key} delay={0.08 * idx}>
                  <div className={`taste-row ${isOn ? 'is-on' : ''}`}>
                    <span className="taste-idx mono">0{idx + 1}</span>
                    <div className="taste-body">
                      <div className="taste-head">
                        <span className={`swatch ${item.swatchClass}`} aria-hidden="true" />
                        <h3>{item.name}</h3>
                        <span className="mono-label">{item.tag}</span>
                      </div>
                      <p>{item.desc}</p>
                    </div>
                    <div className="switch-wrap">
                      <button
                        className="switch"
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        aria-label={`${item.name} layer`}
                        onClick={() => onToggle(item.key)}
                      >
                        <span className="switch-knob" />
                      </button>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>

        <ScrollReveal className="taste-legend" delay={0.14}>
          <div aria-live="polite" style={{ display: 'grid', gap: '8px' }}>
            <span className="mono-label">{NUSCO_COPY.layers.legendIdle}</span>
            <b className="mono" id="legend-active">
              {activeNames.length ? activeNames.join(' + ') : 'NONE'}
            </b>
            <div
              className="spectrum-bar"
              id="spectrum-bar"
              aria-hidden="true"
              data-roast={String(layers.roast)}
              data-citrus={String(layers.citrus)}
              data-comfort={String(layers.comfort)}
            />
            <div className="spectrum-labels mono" aria-hidden="true">
              <span>LIGHT</span>
              <span>BOLD</span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

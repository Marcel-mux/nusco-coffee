'use client';

import { CONTOUR_COPY, type LayerKey } from '@/data/contour';
import { ContourReveal } from '@/components/ContourReveal';

interface ContourLayersSectionProps {
  layers: Record<LayerKey, boolean>;
  onToggle: (key: LayerKey) => void;
}

export function ContourLayersSection({ layers, onToggle }: ContourLayersSectionProps) {
  const activeNames = CONTOUR_COPY.layers.items
    .filter((item) => layers[item.key])
    .map((item) => item.name.split(' ')[0].toUpperCase());

  return (
    <section className="layers" id="layers" aria-labelledby="layers-heading">
      <div className="container layers-grid">
        <div className="layers-copy">
          <ContourReveal>
            <p className="eyebrow mono">{CONTOUR_COPY.layers.eyebrow}</p>
          </ContourReveal>
          <ContourReveal delay={0.05}>
            <h2 id="layers-heading">
              {CONTOUR_COPY.layers.titleBefore} <em>{CONTOUR_COPY.layers.titleItalic}</em>{' '}
              {CONTOUR_COPY.layers.titleAfter}
            </h2>
          </ContourReveal>
          <ContourReveal delay={0.1}>
            <p className="lede">{CONTOUR_COPY.layers.sub}</p>
          </ContourReveal>

          <div className="layer-list" id="layer-list">
            {CONTOUR_COPY.layers.items.map((item, idx) => {
              const isOn = layers[item.key];
              return (
                <ContourReveal key={item.key} delay={0.08 * idx}>
                  <div className={`layer-row ${isOn ? 'is-on' : ''}`}>
                    <span className="layer-idx mono">0{idx + 1}</span>
                    <div className="layer-body">
                      <div className="layer-head">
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
                </ContourReveal>
              );
            })}
          </div>
        </div>

        <ContourReveal className="legend" delay={0.14}>
          <div aria-live="polite" style={{ display: 'grid', gap: '8px' }}>
            <span className="mono-label">{CONTOUR_COPY.layers.legendIdle}</span>
            <b className="mono" id="legend-active">
              {activeNames.length ? activeNames.join(' + ') : 'NONE'}
            </b>
            <div
              className="ramp"
              id="ramp"
              aria-hidden="true"
              data-terrain={String(layers.terrain)}
              data-sun={String(layers.sun)}
              data-grid={String(layers.grid)}
            />
            <div className="ramp-labels mono" aria-hidden="true">
              <span>LOW</span>
              <span>HIGH</span>
            </div>
          </div>
        </ContourReveal>
      </div>
    </section>
  );
}

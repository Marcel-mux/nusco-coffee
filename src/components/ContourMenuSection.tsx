'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MENU_CATEGORIES, type MenuCategory } from '@/data/menu';
import { CONTOUR_COPY, type LayerKey } from '@/data/contour';
import type { RankedMenuRow } from '@/components/ContourTerrainStage';
import { ContourReveal } from '@/components/ContourReveal';

export interface OrderItem {
  key: string;
  name: string;
  variant: 'Hot' | 'Ice' | 'Regular';
  price: number;
  qty: number;
}

export type CategoryFilter = 'Featured' | MenuCategory;

interface ContourMenuSectionProps {
  layers: Record<LayerKey, boolean>;
  allRows: RankedMenuRow[];
  visibleRows: RankedMenuRow[];
  activeCat: CategoryFilter;
  query: string;
  onChangeCat: (cat: CategoryFilter) => void;
  onChangeQuery: (q: string) => void;
  focusedId: string | null;
  onFocusRow: (id: string | null) => void;
  onAddOrder: (name: string, variant: 'Hot' | 'Ice' | 'Regular', price: number) => void;
}

const FILTER_TABS: CategoryFilter[] = ['Featured', ...MENU_CATEGORIES];

export function ContourMenuSection({
  layers,
  allRows,
  visibleRows,
  activeCat,
  query,
  onChangeCat,
  onChangeQuery,
  focusedId,
  onFocusRow,
  onAddOrder,
}: ContourMenuSectionProps) {
  const [justAddedKey, setJustAddedKey] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) {
        onFocusRow(null);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [onFocusRow]);

  const activeLayerLabels = CONTOUR_COPY.layers.items
    .filter((l) => layers[l.key])
    .map((l) => l.name.split(' ')[0].toUpperCase());

  const countFor = (tab: CategoryFilter) => {
    if (tab === 'Featured') return 10;
    return allRows.filter((r) => r.category === tab).length;
  };

  const triggerAdd = (
    e: React.MouseEvent,
    name: string,
    variant: 'Hot' | 'Ice' | 'Regular',
    price: number
  ) => {
    e.stopPropagation();
    const k = `${name}-${variant}`;
    onAddOrder(name, variant, price);
    setJustAddedKey(k);
    setTimeout(() => {
      setJustAddedKey((curr) => (curr === k ? null : curr));
    }, 650);
  };

  return (
    <section
      ref={sectionRef}
      className="sample"
      aria-labelledby="menu-heading"
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') onFocusRow(null);
      }}
    >
      {/* Open 3D Fly-Over Window over Nusantara terrain */}
      <div className="map-gap" aria-hidden="true">
        <span className="gap-label mono">{CONTOUR_COPY.sample.flyover}</span>
      </div>

      <div className="container" id="menu">
        <ContourReveal>
          <p className="eyebrow mono scrim">{CONTOUR_COPY.sample.eyebrow}</p>
        </ContourReveal>

        <div className="sec-head scrim">
          <ContourReveal>
            <h2 id="menu-heading">
              {CONTOUR_COPY.sample.titleBefore} <em>{CONTOUR_COPY.sample.titleItalic}</em>{' '}
              {CONTOUR_COPY.sample.titleAfter}
            </h2>
          </ContourReveal>
          <ContourReveal delay={0.08}>
            <p className="lede">{CONTOUR_COPY.sample.sub}</p>
          </ContourReveal>
        </div>

        <ContourReveal delay={0.1}>
          <div className="rank">
            {/* Telemetry & Scoring Bar */}
            <div className="rank-bar mono">
              <span>{CONTOUR_COPY.sample.region}</span>
              <span className="rank-scoring" aria-live="polite">
                <em>{CONTOUR_COPY.sample.scoring}</em>
                <b className={activeLayerLabels.length ? '' : 'is-empty'}>
                  {activeLayerLabels.length
                    ? activeLayerLabels.join(' + ')
                    : CONTOUR_COPY.sample.none}
                </b>
              </span>
            </div>

            {/* Category Filter + Search */}
            <div className="rank-controls">
              <div className="cat-pills" role="tablist" aria-label="Menu categories">
                {FILTER_TABS.map((tab) => {
                  const selected = !query.trim() && activeCat === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={`cat-pill ${selected ? 'is-active' : ''}`}
                      onClick={() => {
                        onChangeQuery('');
                        onChangeCat(tab);
                      }}
                    >
                      {tab} <span>{countFor(tab)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rank-search">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => onChangeQuery(e.target.value)}
                  placeholder="Search drink or snack..."
                  aria-label="Search menu"
                />
                {query && (
                  <button
                    type="button"
                    className="rank-search-clear"
                    aria-label="Clear search"
                    onClick={() => onChangeQuery('')}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Ranked Interactive Table */}
            <div className="rank-scroll">
              <div className="rank-table" role="table" aria-label="Ranked nusco menu">
                <div className="tr th" role="row">
                  <span role="columnheader" className="c0">
                    #
                  </span>
                  <span role="columnheader" className="c1">
                    Item
                  </span>
                  <span role="columnheader" className="c2-cat">
                    Category
                  </span>
                  <span role="columnheader" className="desktop-hot">
                    Hot
                  </span>
                  <span role="columnheader" className="desktop-ice">
                    Ice / Price
                  </span>
                  <span role="columnheader" className="mobile-prices">
                    Price
                  </span>
                  <span role="columnheader" className="c5-zone">
                    Tier
                  </span>
                  <span role="columnheader" className="c6-score">
                    Match
                  </span>
                </div>

                <div role="rowgroup">
                  {visibleRows.length === 0 ? (
                    <div
                      className="mono"
                      style={{
                        padding: '32px 20px',
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        color: 'var(--grey)',
                      }}
                    >
                      No menu items match &ldquo;{query.trim()}&rdquo;.
                    </div>
                  ) : (
                    visibleRows.map((row, idx) => {
                      const isTop = idx === 0 && row.score > 0;
                      const isFocused = focusedId === row.id;
                      const hotKey = `${row.name}-Hot`;
                      const iceKey = `${row.name}-Ice`;
                      const regKey = `${row.name}-Regular`;

                      return (
                        <motion.div
                          key={row.id}
                          layout="position"
                          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                          role="row"
                          data-id={row.id}
                          className={`tr${isTop ? ' is-top' : ''}${idx < 3 ? ' is-pin' : ''}${
                            isFocused ? ' is-focus' : ''
                          }`}
                          onPointerEnter={(e) => {
                            if (e.pointerType !== 'touch') onFocusRow(row.id);
                          }}
                          onClick={() => onFocusRow(focusedId === row.id ? null : row.id)}
                        >
                          <span role="cell" className="c0 mono">
                            {String(idx + 1).padStart(2, '0')}
                            {idx < 3 && <i className="pin" aria-hidden="true" />}
                          </span>

                          <span role="cell" className="c1">
                            <span className="c1-head">
                              <b className="mono">{row.name}</b>
                              {row.isNew && <span className="new-tag">New</span>}
                            </span>
                            <i>{row.note}</i>
                          </span>

                          <span role="cell" className="c2-cat mono" style={{ color: 'var(--grey)' }}>
                            {row.category}
                          </span>

                          {/* Desktop Hot Price Pill */}
                          <span role="cell" className="desktop-hot mono">
                            {row.hot !== undefined ? (
                              <button
                                type="button"
                                className={`price-btn ${justAddedKey === hotKey ? 'is-added' : ''}`}
                                aria-label={`Add ${row.name} Hot (${row.hot}K)`}
                                onClick={(e) => triggerAdd(e, row.name, 'Hot', row.hot!)}
                              >
                                {justAddedKey === hotKey ? '✓' : `${row.hot}K +`}
                              </button>
                            ) : (
                              <span className="price-dash">—</span>
                            )}
                          </span>

                          {/* Desktop Ice / Regular Price Pill */}
                          <span role="cell" className="desktop-ice mono">
                            {row.ice !== undefined ? (
                              <button
                                type="button"
                                className={`price-btn ${justAddedKey === iceKey ? 'is-added' : ''}`}
                                aria-label={`Add ${row.name} Ice (${row.ice}K)`}
                                onClick={(e) => triggerAdd(e, row.name, 'Ice', row.ice!)}
                              >
                                {justAddedKey === iceKey ? '✓' : `${row.ice}K +`}
                              </button>
                            ) : row.price !== undefined ? (
                              <button
                                type="button"
                                className={`price-btn ${justAddedKey === regKey ? 'is-added' : ''}`}
                                aria-label={`Add ${row.name} (${row.price}K)`}
                                onClick={(e) => triggerAdd(e, row.name, 'Regular', row.price!)}
                              >
                                {justAddedKey === regKey ? '✓' : `${row.price}K +`}
                              </button>
                            ) : (
                              <span className="price-dash">—</span>
                            )}
                          </span>

                          {/* Mobile Compact Price Pills */}
                          <span role="cell" className="mobile-prices">
                            {row.hot !== undefined && (
                              <button
                                type="button"
                                className={`price-btn ${justAddedKey === hotKey ? 'is-added' : ''}`}
                                aria-label={`Add ${row.name} Hot`}
                                onClick={(e) => triggerAdd(e, row.name, 'Hot', row.hot!)}
                              >
                                {justAddedKey === hotKey ? '✓' : `H ${row.hot}K`}
                              </button>
                            )}
                            {row.ice !== undefined && (
                              <button
                                type="button"
                                className={`price-btn ${justAddedKey === iceKey ? 'is-added' : ''}`}
                                aria-label={`Add ${row.name} Ice`}
                                onClick={(e) => triggerAdd(e, row.name, 'Ice', row.ice!)}
                              >
                                {justAddedKey === iceKey ? '✓' : `I ${row.ice}K`}
                              </button>
                            )}
                            {row.price !== undefined && (
                              <button
                                type="button"
                                className={`price-btn ${justAddedKey === regKey ? 'is-added' : ''}`}
                                aria-label={`Add ${row.name}`}
                                onClick={(e) => triggerAdd(e, row.name, 'Regular', row.price!)}
                              >
                                {justAddedKey === regKey ? '✓' : `${row.price}K +`}
                              </button>
                            )}
                          </span>

                          <span role="cell" className="c5-zone">
                            <span className={`zone zone-${row.badge.toLowerCase()}`}>
                              {row.badge}
                            </span>
                          </span>

                          <span role="cell" className="c6-score">
                            <span className="score-bar" aria-hidden="true">
                              <i style={{ transform: `scaleX(${(row.score || 0) / 100})` }} />
                            </span>
                            <b className="mono">{row.score || '–'}</b>
                          </span>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <p className="foot mono">{CONTOUR_COPY.sample.footnote}</p>
          </div>
        </ContourReveal>
      </div>
    </section>
  );
}

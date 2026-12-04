'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  CONTOUR_COPY,
  CONTOUR_MENU,
  scoreMenuItem,
  type LayerKey,
} from '@/data/contour';
import { copyToClipboard } from '@/lib/clipboard';
import { ContourFieldSection } from '@/components/ContourFieldSection';
import { ContourLayersSection } from '@/components/ContourLayersSection';
import {
  ContourMenuSection,
  type CategoryFilter,
  type OrderItem,
} from '@/components/ContourMenuSection';
import { ContourNav } from '@/components/ContourNav';
import { ContourOrderSection } from '@/components/ContourOrderSection';
import { ContourTerrainStage } from '@/components/ContourTerrainStage';

export default function Home() {
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    terrain: true,
    sun: false,
    grid: false,
  });
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState<CategoryFilter>('Coffee');
  const [query, setQuery] = useState('');
  const [formFocused, setFormFocused] = useState(false);
  const [order, setOrder] = useState<OrderItem[]>([]);
  const [dockExpanded, setDockExpanded] = useState(false);
  const [dockCopied, setDockCopied] = useState(false);
  const [orderSectionInView, setOrderSectionInView] = useState(false);

  useEffect(() => {
    const el = document.getElementById('order');
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setOrderSectionInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggleLayer = useCallback((key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const rankedRows = useMemo(() => {
    return CONTOUR_MENU.map((item, idx) => ({
      ...item,
      score: scoreMenuItem(item, layers),
      _idx: idx,
    }))
      .sort((a, b) => b.score - a.score || a._idx - b._idx)
      .map((entry) => {
        const { _idx, ...rest } = entry;
        void _idx;
        return rest;
      });
  }, [layers]);

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return rankedRows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.note.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q)
      );
    }
    if (activeCat === 'Featured') {
      return rankedRows.slice(0, 10);
    }
    return rankedRows.filter((r) => r.category === activeCat);
  }, [activeCat, query, rankedRows]);

  const addOrder = useCallback(
    (name: string, variant: 'Hot' | 'Ice' | 'Regular', price: number) => {
      const key = `${name}-${variant}`;
      setOrder((prev) => {
        const found = prev.find((e) => e.key === key);
        if (found) {
          return prev.map((e) => (e.key === key ? { ...e, qty: e.qty + 1 } : e));
        }
        return [...prev, { key, name, variant, price, qty: 1 }];
      });
    },
    []
  );

  const updateQty = useCallback((key: string, delta: number) => {
    setOrder((prev) =>
      prev
        .map((e) => (e.key === key ? { ...e, qty: e.qty + delta } : e))
        .filter((e) => e.qty > 0)
    );
  }, []);

  const totalItems = order.reduce((s, e) => s + e.qty, 0);
  const totalPrice = order.reduce((s, e) => s + e.price * e.qty, 0);

  const handleDockCopy = async () => {
    const lines = [
      'Order nusco — Project DPR 2 IKN:',
      ...order.map(
        (e) =>
          `- ${e.qty}x ${e.name}${e.variant !== 'Regular' ? ` (${e.variant})` : ''} — ${
            e.price * e.qty
          }K`
      ),
      `Total: Rp ${(totalPrice * 1000).toLocaleString('id-ID')}`,
    ].join('\n');
    const ok = await copyToClipboard(lines);
    if (ok) {
      setDockCopied(true);
      setTimeout(() => setDockCopied(false), 1800);
    }
  };

  return (
    <>
      <a className="skip-link" href="#top">
        Skip to content
      </a>

      {/* Live 200,000-point WebGL Nusantara fractal terrain + iso-lines + HUD */}
      <ContourTerrainStage
        layers={layers}
        rankedRows={visibleRows.length > 0 ? visibleRows : rankedRows}
        focusedId={focusedId}
        formFocused={formFocused}
        hasOrder={totalItems > 0 && !orderSectionInView}
      />

      {/* Floating Glass Pill Navbar */}
      <ContourNav orderCount={totalItems} />

      <main id="top">
        {/* OPENING HERO */}
        <section className="hero" aria-label="Hero">
          <div className="container hero-inner">
            <span className="chip mono">{CONTOUR_COPY.hero.eyebrow}</span>
            <h1>
              {CONTOUR_COPY.hero.headlineBefore}{' '}
              <em>{CONTOUR_COPY.hero.headlineItalic}</em>{' '}
              {CONTOUR_COPY.hero.headlineAfter}
            </h1>
            <p className="sub">{CONTOUR_COPY.hero.sub}</p>
            <div className="cta-row">
              <a className="pill solid" href="#menu">
                <span>{CONTOUR_COPY.hero.cta1}</span>
                <span className="arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
              <a className="pill ghost" href="#order">
                <span>{CONTOUR_COPY.hero.cta2}</span>
              </a>
            </div>
          </div>

          <div className="hero-foot mono" aria-hidden="true">
            <span className="hint">
              <i className="hint-line" />
              <span>{CONTOUR_COPY.hero.hintScroll}</span>
            </span>
            <span className="hint-scale">{CONTOUR_COPY.hero.hintScale}</span>
          </div>
        </section>

        {/* 01 / THREE LAYERS */}
        <ContourLayersSection layers={layers} onToggle={toggleLayer} />

        {/* DECK */}
        <div className="deck" id="deck">
          {/* 02 / DAILY POUR & MENU */}
          <ContourMenuSection
            layers={layers}
            allRows={rankedRows}
            visibleRows={visibleRows}
            activeCat={activeCat}
            query={query}
            onChangeCat={setActiveCat}
            onChangeQuery={setQuery}
            focusedId={focusedId}
            onFocusRow={setFocusedId}
            onAddOrder={addOrder}
          />

          {/* 03 / IN THE FIELD */}
          <ContourFieldSection />

          {/* 04 / VISIT & ORDER */}
          <ContourOrderSection
            order={order}
            onFormFocusChange={setFormFocused}
            onQuickAddSignature={() => addOrder('Nusco Citrus', 'Ice', 23)}
          />

          {/* FOOTER */}
          <footer className="footer" id="footer">
            <div className="container footer-grid">
              <div className="footer-brand">
                <a className="brand" href="#top" aria-label="nusco top">
                  <Image
                    src="/nusco-mark-transparent.png"
                    alt=""
                    width={381}
                    height={218}
                    style={{ height: '14px', width: 'auto' }}
                  />
                  <span className="brand-name">{CONTOUR_COPY.brand.name}</span>
                </a>
                <p>{CONTOUR_COPY.footer.note}</p>
              </div>

              <div className="footer-cols">
                {CONTOUR_COPY.footer.columns.map((col) => (
                  <div key={col.title}>
                    <h3 className="mono-label">{col.title}</h3>
                    <ul>
                      {col.links.map((link) => (
                        <li key={link.label}>
                          {'external' in link && link.external ? (
                            <a href={link.href} target="_blank" rel="noreferrer">
                              {link.label}
                            </a>
                          ) : (
                            <a href={link.href}>{link.label}</a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="container legal mono">
              <span>{CONTOUR_COPY.footer.legal}</span>
              <span>{CONTOUR_COPY.footer.coordLabel}</span>
            </div>
          </footer>
        </div>
      </main>

      {/* Floating Order Slip Dock (auto-hides when already inside Section 04 Order Form) */}
      {totalItems > 0 && !orderSectionInView && (
        <div className="order-dock" role="region" aria-label="Active order slip">
          {dockExpanded && (
            <div className="order-dock-body" data-lenis-prevent>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="mono-label" style={{ color: 'var(--accent)' }}>
                  ORDER SLIP
                </span>
                <button
                  type="button"
                  className="mono"
                  style={{ fontSize: '0.7rem', color: 'var(--grey)' }}
                  onClick={() => {
                    setOrder([]);
                    setDockExpanded(false);
                  }}
                >
                  Clear all
                </button>
              </div>
              {order.map((entry) => (
                <div
                  key={entry.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    fontSize: '0.84rem',
                  }}
                >
                  <span>
                    {entry.name}
                    {entry.variant !== 'Regular' ? (
                      <span className="mono" style={{ color: 'var(--grey)', marginLeft: '6px', fontSize: '0.72rem' }}>
                        {entry.variant}
                      </span>
                    ) : null}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="mono" style={{ color: 'var(--grey)', fontSize: '0.76rem' }}>
                      {entry.price * entry.qty}K
                    </span>
                    <div className="qty-ctrl mono" style={{ fontSize: '0.74rem' }}>
                      <button
                        type="button"
                        aria-label={`Decrease ${entry.name}`}
                        onClick={() => updateQty(entry.key, -1)}
                      >
                        −
                      </button>
                      <span style={{ minWidth: '18px', textAlign: 'center' }}>{entry.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${entry.name}`}
                        onClick={() => updateQty(entry.key, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="order-dock-bar">
            <button
              type="button"
              onClick={() => setDockExpanded((v) => !v)}
              style={{ textAlign: 'left', display: 'grid', gap: '1px' }}
            >
              <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 500 }}>
                {totalItems} {totalItems === 1 ? 'item' : 'items'} · {totalPrice}K
              </span>
              <span className="mono-label">
                {dockExpanded ? 'Tap to minimize' : 'Tap to review slip'}
              </span>
            </button>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button type="button" className="pill ghost sm" onClick={handleDockCopy}>
                <span>{dockCopied ? 'Copied ✓' : 'Copy'}</span>
              </button>
              <a href="#order" className="pill solid sm" onClick={() => setDockExpanded(false)}>
                <span>Pickup ↗</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

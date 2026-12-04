'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { CONTOUR_COPY } from '@/data/contour';

function subscribeWita(cb: () => void) {
  const id = setInterval(cb, 30000);
  return () => clearInterval(id);
}

function getWitaSnapshot() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const wita = new Date(utc + 8 * 3600000);
  const h = wita.getHours();
  const m = String(wita.getMinutes()).padStart(2, '0');
  const isOpen = h >= 9 && h < 19;
  return `${isOpen ? '1' : '0'}|${String(h).padStart(2, '0')}:${m} WITA`;
}

function getServerWitaSnapshot() {
  return '1|--:-- WITA';
}

export function ContourNav({ orderCount }: { orderCount: number }) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const snapshot = useSyncExternalStore(subscribeWita, getWitaSnapshot, getServerWitaSnapshot);
  const [openFlag, timeLabel] = snapshot.split('|');
  const isOpen = openFlag === '1';

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <header ref={navRef} className="nav">
      <nav className="nav-bar" aria-label="Primary">
        <a
          className="brand"
          href="#top"
          aria-label="nusco home"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/nusco-mark-transparent.png"
            alt=""
            width={381}
            height={218}
            priority
            style={{ height: '14px', width: 'auto' }}
          />
          <span className="brand-name">{CONTOUR_COPY.brand.name}</span>
        </a>

        <ul className="nav-links">
          {CONTOUR_COPY.nav.links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <a href="#order" className="wita-pill" aria-label="Live IKN operating status">
            <span className={`wita-dot ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />
            <span>{isOpen ? 'OPEN' : 'CLOSED'}</span>
            <span className="wita-pill-time">· {timeLabel}</span>
          </a>

          <a className="pill solid sm" href="#order">
            <span>
              {orderCount > 0 ? `${CONTOUR_COPY.nav.cta} (${orderCount})` : CONTOUR_COPY.nav.cta}
            </span>
          </a>

          <button
            ref={btnRef}
            className="menu-btn"
            type="button"
            aria-expanded={open}
            aria-controls="menu-panel"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </nav>

      <div className="menu-panel" id="menu-panel" hidden={!open}>
        {CONTOUR_COPY.nav.links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
            {link.label}
          </a>
        ))}
        <div
          className="mono"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px 6px',
            marginTop: '4px',
            borderTop: '1px solid var(--hair)',
            fontSize: '0.7rem',
            letterSpacing: '0.08em',
            color: 'color-mix(in srgb, var(--fg) 68%, var(--grey))',
          }}
        >
          <span className={`wita-dot ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />
          <span>{isOpen ? `OPEN · ${timeLabel}` : `CLOSED · ${timeLabel}`}</span>
        </div>
      </div>
    </header>
  );
}

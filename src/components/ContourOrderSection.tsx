'use client';

import { useRef, useState } from 'react';
import { copyToClipboard } from '@/lib/clipboard';
import { CONTOUR_COPY, IKN_ORIGIN } from '@/data/contour';
import type { OrderItem } from '@/components/ContourMenuSection';
import { ContourReveal } from '@/components/ContourReveal';

interface ContourOrderSectionProps {
  order: OrderItem[];
  onFormFocusChange: (focused: boolean) => void;
  onQuickAddSignature: () => void;
}

interface FieldErrors {
  name?: string;
  team?: string;
}

export function ContourOrderSection({
  order,
  onFormFocusChange,
  onQuickAddSignature,
}: ContourOrderSectionProps) {
  const [name, setName] = useState('');
  const [team, setTeam] = useState('');
  const [pickup, setPickup] = useState(CONTOUR_COPY.order.pickupWindows[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [copiedSlip, setCopiedSlip] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const teamRef = useRef<HTMLInputElement | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const totalItems = order.reduce((s, e) => s + e.qty, 0);
  const totalPrice = order.reduce((s, e) => s + e.price * e.qty, 0);

  const validate = (nextName = name, nextTeam = team): FieldErrors => {
    const errs: FieldErrors = {};
    if (nextName.trim().length < 2) errs.name = 'Please enter your name.';
    if (nextTeam.trim().length < 2) errs.team = 'Please enter your team or office.';
    return errs;
  };

  const handleCopyAddress = async () => {
    const ok = await copyToClipboard(IKN_ORIGIN.address);
    if (ok) {
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.name) {
      nameRef.current?.focus();
      return;
    }
    if (errs.team) {
      teamRef.current?.focus();
      return;
    }

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 420));

    const itemLines =
      order.length > 0
        ? order.map(
            (i) =>
              `- ${i.qty}x ${i.name}${i.variant !== 'Regular' ? ` (${i.variant})` : ''} — ${
                i.price * i.qty
              }K`
          )
        : ['- 1x Nusco Citrus (Ice) — 23K'];

    const finalTotal = order.length > 0 ? totalPrice : 23;

    const slip = [
      `ORDER NUSCO · ${IKN_ORIGIN.address}`,
      `Name: ${name.trim()} (${team.trim()})`,
      `Pickup: ${pickup}`,
      ...itemLines,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
      `Total: Rp ${(finalTotal * 1000).toLocaleString('id-ID')}`,
    ]
      .filter(Boolean)
      .join('\n');

    await copyToClipboard(slip);
    setReceipt(slip);
    setSubmitting(false);
    setCopiedSlip(true);
    setTimeout(() => setCopiedSlip(false), 2200);
    requestAnimationFrame(() => successHeadingRef.current?.focus());
  };

  return (
    <section className="demo" id="order" aria-labelledby="order-heading">
      <div className="container demo-grid">
        <div className="demo-copy scrim">
          <ContourReveal>
            <p className="eyebrow mono">{CONTOUR_COPY.order.eyebrow}</p>
          </ContourReveal>
          <ContourReveal delay={0.05}>
            <h2 id="order-heading">
              {CONTOUR_COPY.order.titleBefore} <em>{CONTOUR_COPY.order.titleItalic}</em>{' '}
              {CONTOUR_COPY.order.titleAfter}
            </h2>
          </ContourReveal>
          <ContourReveal delay={0.1}>
            <p className="lede">{CONTOUR_COPY.order.sub}</p>
          </ContourReveal>

          <ContourReveal delay={0.14}>
            <ol className="steps">
              {CONTOUR_COPY.order.steps.map((step, idx) => (
                <li key={step}>
                  <span className="mono">0{idx + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </ContourReveal>

          <ContourReveal delay={0.18}>
            <div className="cta-row">
              <a
                className="pill solid"
                href={IKN_ORIGIN.mapsUrl}
                target="_blank"
                rel="noreferrer"
              >
                <span>Open Google Maps</span>
                <span className="arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
              <button type="button" className="pill ghost" onClick={handleCopyAddress}>
                <span>{copiedAddr ? 'Address copied ✓' : 'Copy IKN address'}</span>
              </button>
            </div>
          </ContourReveal>
        </div>

        <ContourReveal delay={0.12}>
          <div
            className="demo-card"
            id="demo-card"
            onFocus={() => onFormFocusChange(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                onFormFocusChange(false);
              }
            }}
          >
            {receipt ? (
              <div className="success" aria-live="polite">
                <svg
                  viewBox="0 0 48 48"
                  width="44"
                  height="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <circle cx="24" cy="24" r="20" />
                  <circle cx="24" cy="24" r="12" opacity=".5" />
                  <path d="M17 24.5l5 5 9-11" stroke="var(--accent)" strokeWidth="2.4" />
                </svg>
                <h3 ref={successHeadingRef} tabIndex={-1}>
                  {CONTOUR_COPY.order.successTitle}
                </h3>
                <p>{CONTOUR_COPY.order.successBody}</p>
                <pre className="receipt-pre">{receipt}</pre>
                <div className="cta-row" style={{ marginTop: '8px' }}>
                  <button
                    type="button"
                    className="pill solid sm"
                    onClick={async () => {
                      const ok = await copyToClipboard(receipt);
                      if (ok) {
                        setCopiedSlip(true);
                        setTimeout(() => setCopiedSlip(false), 2000);
                      }
                    }}
                  >
                    <span>{copiedSlip ? 'Copied to clipboard ✓' : 'Copy slip again'}</span>
                  </button>
                  <button
                    type="button"
                    className="pill ghost sm"
                    onClick={() => setReceipt(null)}
                  >
                    <span>Edit order</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {/* Attached Order Items Summary */}
                <div className="order-preview-box">
                  <div className="order-preview-row">
                    <span className="mono-label">ORDER SLIP</span>
                    <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>
                      {totalItems > 0 ? `${totalItems} item(s) · ${totalPrice}K` : 'Default: Nusco Citrus 23K'}
                    </span>
                  </div>
                  {order.length > 0 ? (
                    order.map((item) => (
                      <div key={item.key} className="order-preview-row mono" style={{ fontSize: '0.76rem' }}>
                        <span>
                          {item.qty}× {item.name}
                          {item.variant !== 'Regular' ? ` (${item.variant})` : ''}
                        </span>
                        <span style={{ color: 'var(--grey)' }}>{item.price * item.qty}K</span>
                      </div>
                    ))
                  ) : (
                    <div className="order-preview-row" style={{ fontSize: '0.78rem', color: 'var(--grey)' }}>
                      <span>Tap items in Section 02 or quick-add our signature pour.</span>
                      <button
                        type="button"
                        className="price-btn"
                        onClick={onQuickAddSignature}
                        style={{ flexShrink: 0 }}
                      >
                        + Citrus 23K
                      </button>
                    </div>
                  )}
                </div>

                <div className={`field ${errors.name ? 'has-error' : ''}`}>
                  <label htmlFor="f-name">Full name</label>
                  <input
                    ref={nameRef}
                    id="f-name"
                    name="name"
                    autoComplete="name"
                    placeholder="e.g. Marcel"
                    value={name}
                    aria-invalid={errors.name ? 'true' : 'false'}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors(validate(e.target.value, team));
                    }}
                    onBlur={() => setErrors((prev) => ({ ...prev, name: validate().name }))}
                  />
                  {errors.name && (
                    <span className="err" role="alert">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className={`field ${errors.team ? 'has-error' : ''}`}>
                  <label htmlFor="f-team">Team / Office</label>
                  <input
                    ref={teamRef}
                    id="f-team"
                    name="team"
                    autoComplete="organization"
                    placeholder="e.g. Project DPR 2 · Site Engineering"
                    value={team}
                    aria-invalid={errors.team ? 'true' : 'false'}
                    onChange={(e) => {
                      setTeam(e.target.value);
                      if (errors.team) setErrors(validate(name, e.target.value));
                    }}
                    onBlur={() => setErrors((prev) => ({ ...prev, team: validate().team }))}
                  />
                  {errors.team && (
                    <span className="err" role="alert">
                      {errors.team}
                    </span>
                  )}
                </div>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="f-pickup">Pickup window (WITA)</label>
                    <select
                      id="f-pickup"
                      name="pickup"
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                    >
                      {CONTOUR_COPY.order.pickupWindows.map((win) => (
                        <option key={win} value={win}>
                          {win}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="f-notes">Ice / Milk notes</label>
                    <input
                      id="f-notes"
                      name="notes"
                      placeholder="e.g. Less ice, Oatside"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>

                <button className="pill solid submit" type="submit" disabled={submitting}>
                  <span>{submitting ? 'Preparing slip…' : 'Confirm & copy order slip'}</span>
                  <b className="arrow" aria-hidden="true">
                    ↗
                  </b>
                </button>
                <p className="foot mono">{CONTOUR_COPY.order.privacy}</p>
              </form>
            )}
          </div>
        </ContourReveal>
      </div>
    </section>
  );
}

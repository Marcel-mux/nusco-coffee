---
version: "alpha"
name: nusco-coffee
description: Editorial dark-roast interactive design system for nusco — COFFEE • MORE at Kawasan Legislatif IKN.
colors:
  ground: "#070709"
  surface: "#111114"
  surface-elevated: "#18181D"
  border: "#27272E"
  primary: "#F7F5F0"
  secondary: "#A6A49E"
  accent: "#E59A38"
  accent-hover: "#F3B35C"
  on-accent: "#070709"
  status-open: "#34D399"
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 4.5rem
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -0.035em
  h2:
    fontFamily: Plus Jakarta Sans
    fontSize: 3rem
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: -0.03em
  h3:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.375rem
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.02em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 1.125rem
    fontWeight: 400
    lineHeight: 1.65
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  mono-label:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.18em
rounded:
  sm: 8px
  md: 16px
  lg: 24px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  section: 112px
components:
  page-shell:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.primary}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: 14px
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
  button-accent-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: 14px
  card-signature:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.lg}"
    padding: 28px
  card-elevated:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 20px
  divider-hairline:
    backgroundColor: "{colors.border}"
  badge-status-open:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.status-open}"
    rounded: "{rounded.pill}"
    padding: 6px
  pill-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.pill}"
    padding: 10px
---

## Overview

Architectural Dark Roastery meets Kinetic Editorial Motion. The visual language of **nusco — COFFEE • MORE** balances deep obsidian grounds with warm crema-gold illumination, inspired by precision interactive sites (`antislop.ai.id`) while grounded in hospitality at Project DPR 2, Kawasan Legislatif IKN.

## Colors

- **Ground (`#070709`):** Deep obsidian canvas; lets transparent white brand marks and subtle ambient light beams breathe without rectangular edges.
- **Surface (`#111114`) & Surface Elevated (`#18181D`):** Layered architectural cards with crisp 1px borders (`#27272E`).
- **Primary (`#F7F5F0`):** Warm parchment white for headlines, transparent logo mark, and primary text.
- **Secondary (`#A6A49E`):** Warm neutral gray for descriptions, metadata, and inactive controls.
- **Accent (`#E59A38`):** Roasted crema amber for active indicators, interactive highlights, `NEW` badges, and pointer-tracked spotlight illumination.

## Typography

- **Plus Jakarta Sans** carries display headlines, menu titles, and body copy with tight editorial tracking (`-0.035em` on display).
- **JetBrains Mono** carries live WITA hours, prices (`20K / 23K`), index numbers (`01`, `02`), and location metadata for tactile menu clarity.

## Layout

- Centered `max-w-6xl` editorial container with equal left and right gutters (`24px` mobile, `32px` desktop).
- One clear focal moment per viewport: Full-bleed Hero → Kinetic Brand Manifesto / Marquee → New Signatures Spotlight → Interactive Menu Explorer → Visit & Live WITA Card → Footer.

## Elevation & Depth

- Depth comes from subtle hairline borders, radial cursor-following spotlight glows inside interactive cards, and gentle scroll-linked parallax rather than heavy drop shadows.

## Shapes

- Pill radii (`999px`) for navigation bars, CTAs, category filters, and live status badges.
- Generous `24px` radii for signature cards and the Visit IKN panel.

## Motion & Micro-interaction

- **Lenis smooth scroll** drives vertical flow with organic inertia and a top scroll-progress hairline.
- **Word-by-word masked text reveals** (`overflow: hidden` + `translateY(110%)` -> `0%`, staggered per word/line) animate every headline, manifesto sentence, and section title smoothly into view.
- **Object choreography:** Logo floats in seamlessly with soft radial back-glow (zero rectangular box); cards stagger with subtle spring lift, 3D-free pointer-tracked radial light sheen, and magnetic button feel.
- **Interactive Menu:** Animated spring `layoutId` pill indicator, search/filter + Hot/Ice highlight, staggered row entrances, and interactive tap-to-add quick order tray / copyable order summary.
- Respect `prefers-reduced-motion` cleanly where appropriate while keeping full fluidity by default.

## Voice & Content Strategy

- Direct, warm, unpretentious Nusantara specialty coffee voice. No generic corporate fluff. Real prices and items from the nusco menu.

## Components

- **Navbar** → `@src/components/Navbar.tsx` — Docking glass pill header with transparent logo mark and live WITA status.
- **Kinetic Text & Scroll Reveal** → `@src/components/MotionPrimitives.tsx` — `SplitText`, `RevealLine`, `ScrollProgress`, `MagneticButton`, `SpotlightCard`.
- **BeamsCanvas** → `@src/components/BeamsCanvas.tsx` — Ambient warm light beams + subtle coffee-dust motes responding to pointer and scroll.
- **MenuSection** → `@src/components/MenuSection.tsx` — Interactive categorized menu with animated tabs, temperature filter, live price rows, and order-list builder.

## Do's and Don'ts

- **Do** always render the transparent-alpha logo (`nusco-logo-transparent.png`) so it merges seamlessly with the obsidian ground and light beams.
- **Do** animate every sentence and major visual object with smooth masked reveals and spring physics.
- **Don't** place solid black rectangular logo assets over non-matching dark surfaces.
- **Don't** use jarring bounce animations or cluttered neon gradients.

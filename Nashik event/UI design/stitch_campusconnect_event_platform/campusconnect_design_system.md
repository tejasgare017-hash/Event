---
name: "CampusConnect Design System"
description: "Modern, clean academic event discovery and registration system built on an 8px grid with Violet, Light Slate, Dark Navy, Emerald, and Coral accents."
---

## Overview

CampusConnect is a modern, clean campus event discovery and registration platform designed for university students. The interface feels welcoming, energetic, and effortlessly organized—balancing academic clarity with the excitement of student clubs, hackathons, and workshops.

The visual direction follows a **Clean Modern** style: generous whitespace on a Light Slate canvas (`#F8FAFC`), crisp white card surfaces with subtle hairline borders, high-contrast Dark Navy typography (`#111827`), and purposeful Violet (`#6D5EF8`) primary actions paired with Emerald Green (`#10B981`) for confirmed registrations and Coral (`#F97360`) for full-capacity alerts.

## Colors

The color system preserves the exact CampusConnect brand and semantic palette while providing accessible tonal containers and text pairs from the generated tonal spreads.

- **Brand & Surface Tokens:** `violet` (`#6D5EF8`) anchors primary actions and active navigation states; `light-slate` (`#F8FAFC`) forms the page canvas; `dark-navy` (`#111827`) carries primary headings and body copy; `slate` (`#475569`) supports secondary metadata.
- **Status Tokens:** `emerald-green` (`#10B981`) signals confirmed registrations and available capacity; `coral` (`#F97360`) signals full-capacity warnings and urgent alerts.
- **Mode Handling:** CampusConnect is a light-mode-first web application. Surface tiers step cleanly from `light-slate` (`#F8FAFC`) to pure white cards (`#FFFFFF`) and soft violet-tinted containers (`#F3EEFF`) for pills and badges.

```yaml
colors:
  violet: "#6D5EF8"
  light-slate: "#F8FAFC"
  dark-navy: "#111827"
  slate: "#475569"
  emerald-green: "#10B981"
  coral: "#F97360"
  primary: "#6D5EF8"
  on-primary: "#FFFFFF"
  primary-container: "#F3EEFF"
  on-primary-container: "#2600A1"
  primary-hover: "#5543DF"
  surface: "#F8FAFC"
  surface-container: "#FFFFFF"
  surface-container-low: "#F1F5F9"
  surface-container-high: "#E2E8F0"
  on-surface: "#111827"
  on-surface-variant: "#475569"
  outline: "#CBD5E1"
  outline-variant: "#E2E8F0"
  success: "#10B981"
  on-success: "#002113"
  success-container: "#ECFDF5"
  on-success-container: "#005236"
  warning: "#F97360"
  on-warning: "#410000"
  warning-container: "#FFEDEA"
  on-warning-container: "#872015"
  disabled-bg: "#E2E8F0"
  disabled-text: "#475569"
```

## Typography

CampusConnect pairs **Mulish** for geometric, friendly, high-impact headings with **Instrument Sans** for crisp, highly legible UI labels and event descriptions, and **Source Code Pro** for tabular event times and seat counts.

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Mulish"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Fixed-Max-Width Grid** (`1200px` max container width) on desktop (`1280px`) with a 12-column structure (3-column card grid for the Event Catalog) that collapses cleanly to 2 columns on tablet and 1 column on mobile (`390px`). All spacing adheres strictly to an **8px grid** (`8px`, `16px`, `24px`, `32px`), with `4px` for tight icon-to-label gaps and `48px` for major section breaks.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on clean **tonal surface separation and low-contrast hairline outlines** (`1px solid #E2E8F0`) rather than heavy drop shadows. Cards sit on `#FFFFFF` over the `#F8FAFC` Light Slate background with a subtle `shadow-sm` ambient lift on hover, keeping the interface airy, structured, and scannable.

## Shapes

Corner radii communicate interactivity and containment: **12px (`md`)** for event cards, detail containers, and confirmation cards; **8px (`DEFAULT`)** for all buttons, search inputs, and icon badges; and **full (`9999px`)** for category filter chips, status pills, and the student email pill.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Button hovers, filter chip toggles, and card border highlights transition in `150ms` using `ease-out`, while status feedback and surface entrances settle in `200ms`. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, encouraging, and student-friendly—never bureaucratic. Example: *"Find your next campus experience."* instead of *"Browse University Event Listings."*
- **Capitalization:** Title Case for navigation links, event titles, and button labels (`Explore Events`, `View Details`, `Register Now`); sentence case for descriptions and status messages (`Registration is full`).
- **Terminology:** Consistently use *Event*, *Seats left*, *Register*, and *My Registrations*.
- **Numbers & Dates:** Format dates cleanly (`Apr 12, 2025` or `12 Nov` as specified) and seat counts with tabular numerals (`8 seats left`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`

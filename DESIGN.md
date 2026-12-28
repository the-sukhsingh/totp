---
name: TOTP Caliber 6238
description: Watchmaker specification-sheet workbench for live RFC 6238 TOTP generation, byte tracing, and 2FA verification.
colors:
  ground-vellum: "#F6F5F0"
  sheet-alabaster: "#FAF9F6"
  paper-white: "#FFFFFF"
  inset-stone: "#EFECE3"
  ink-obsidian: "#111318"
  ink-slate: "#52555E"
  ink-muted: "#686C77"
  rule-stone: "#D5D2C8"
  rule-hairline: "#E6E3DA"
  cobalt-primary: "#1D4ED8"
  cobalt-hover: "#1E40AF"
  cobalt-dark-text: "#60A5FA"
  amber-signal: "#B45309"
  amber-dark-signal: "#F59E0B"
  status-ok: "#15803D"
  status-err: "#B91C1C"
  dark-ground: "#0D0F13"
  dark-sheet: "#14171D"
  dark-paper: "#191D25"
  dark-ink: "#F4F3EE"
  dark-rule: "#2A2F3A"
typography:
  headline:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section-title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  mono-dial:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "1.9375rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.04em"
  mono-data:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0em"
  mono-micro:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt-primary}"
    textColor: "{colors.paper-white}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
    textColor: "{colors.paper-white}"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "6px 12px"
  tab-active:
    backgroundColor: "{colors.cobalt-primary}"
    textColor: "{colors.paper-white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 8px"
  input-field:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-obsidian}"
    typography: "{typography.mono-data}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  sheet-panel:
    backgroundColor: "{colors.sheet-alabaster}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: TOTP Caliber 6238

## Overview
**Creative North Star: "The Horology Specification Sheet"**

TOTP Caliber 6238 treats cryptographic time-keeping like a Swiss watchmaker's movement sheet: disciplined drafting proportions, crisp hairline rules, and a single shared clock mechanism driving every pane on screen. Instead of disconnected marketing cards or soft consumer shadows, hierarchy comes strictly from tabular typography, tonal sheet shifts, and calibrated cobalt and amber accents.

The interface rejects generic rounded SaaS cards, decorative eyebrow kickers, drop shadows, and glowing terminal tropes. Every surface reads as an operational instrument where the live chronometer dial, the byte-level RFC 6238 trace, and the 2FA verifier operate in lockstep.

**Key Characteristics:**
- Zero-radius architectural sheets bounded by 1px hairline rules
- 60-tick horological chronometer dial synchronized with adjacent `T−1 | T | T+1` time buckets
- Strict tonal separation between warm vellum drafting surfaces (light) and midnight watchbench surfaces (dark)
- Blueprint cobalt reserved for active state and primary actions; caliber amber reserved for offset bytes and expiring intervals

## Colors

Color does real structural and diagnostic work: neutral grounds carry the sheet, blueprint cobalt marks active computation and primary actions, and caliber amber signals timing boundaries and truncation offsets.

### Primary
- **Blueprint Cobalt** (`#1D4ED8`): Active chronometer arc, active pipeline stage tab, dynamic truncation 4-byte slice, and primary verification buttons.
- **Cobalt Hover** (`#1E40AF`): Hover fill for primary buttons in light mode.
- **Cobalt Dark Text** (`#60A5FA`): High-contrast text links and active counter labels on dark surfaces.

### Secondary
- **Caliber Amber** (`#B45309` light / `#F59E0B` dark): Highlights the final HMAC offset byte (`hash[last]`), frozen clock state, and the final 5 seconds of a time step.

### Neutral
- **Ground Vellum** (`#F6F5F0` light / `#0D0F13` dark): Base viewport canvas behind drafting sheets.
- **Sheet Alabaster** (`#FAF9F6` light / `#14171D` dark): Chronometer and 2FA verifier sheet surfaces.
- **Paper White** (`#FFFFFF` light / `#191D25` dark): High-clarity working surface for the RFC 6238 trace sheet and form inputs.
- **Ink Obsidian** (`#111318` light / `#F4F3EE` dark): Primary headings, tabular codes, and specification values.
- **Ink Slate** (`#52555E` light / `#A6ACB8` dark): Secondary explanations, spec labels, and navigation links.
- **Rule Stone** (`#D5D2C8` light / `#2A2F3A` dark): 1px structural borders and dial bezel strokes.

### Named Rules
**The Signal Restraint Rule.** Blueprint cobalt and caliber amber never decorate static labels; they appear only on live timing states, selected RFC 6238 slice bytes, and actionable controls.

**The Adaptive Ink Rule.** On dark-mode amber cells (`#F59E0B`), text switches to obsidian ink (`#111318`) so hex byte values always maintain high legibility.

## Typography

**Display / Body / Mono Fonts:** `Schibsted Grotesk` for all UI headings, controls, and explanations paired strictly with `JetBrains Mono` (`tabular-nums`) for TOTP codes, Base32 keys, Unix counters, and hex byte matrices.

### Hierarchy
- **Headline** (`600`, `1.625rem`, `1.2` line-height, `-0.02em` tracking): Pipeline trace title (`How TOTP Computes Your Code`).
- **Section Title** (`600`, `1.125rem`, `1.3` line-height, `-0.01em` tracking): 2FA verifier header (`Enroll & Verify 2FA`).
- **Body** (`400`, `0.875rem`, `1.6` line-height, `68ch` max measure): Concise stage explanations and policy descriptions.
- **Label** (`500`, `0.75rem`, `1.4` line-height): Form labels, segmented controls, and navigation links.
- **Mono Dial** (`600`, `2rem`, `1.1` line-height, `0.04em` tracking, `tabular-nums`): Centered live OTP readout inside the chronometer dial.
- **Mono Data** (`500`, `0.75rem`, `1.5` line-height, `tabular-nums`): Base32 secrets, hex octets, counter `T`, and verification ledger rows.

## Layout

Desktop uses a unified two-column workbench (`max-w-[1320px]`, `16px` grid gap) pairing a fixed `400px` left chronometer column with a fluid right column (`minmax(0, 1fr)`) stacking the Pipeline Trace sheet and 2FA Verifier sheet so the primary controls and live dial sit comfortably within a single `1440×900` viewport. Below `1024px`, the grid collapses cleanly into a single vertical stack with compact `Dial | Trace | 2FA` navigation links in the sticky header.

## Elevation & Depth

Outer drafting sheets stay shadow-free with `1px` hairline rules (`#D6D2C7` light / `#2A2F3A` dark) and tonal layering (`#F6F5F0` → `#FAF9F6` → `#FFFFFF`), while tactile interactive buttons and active segmented pills carry subtle `1px` top inner-highlights and micro-depth shadows (`0 1px 2px rgba(17, 19, 24, 0.06)`) so clickable controls separate immediately from static specification rows.

## Shapes

Intentional stepped corner radii (`12px` outer sheet panels, `8px` primary/secondary buttons, segmented tracks, and inputs, `6px` inner segmented pills and byte cells, `9999px` circular chronometer bezel and status pills) paired with `1px` hairline borders.

## Components

- **Chronometer Dial**: Circular 60-tick SVG bezel (`208px × 208px`) with a live counterclockwise/sweeping progress arc (`3.5px` stroke), centered `JetBrains Mono` OTP button with tactile `scale(0.97)` press feedback, and `T−1 | T | T+1` adjacent bucket strip underneath.
- **Primary Button**: Sharp-cornered (`0px` radius) `#1D4ED8` cobalt fill, `#FFFFFF` `12px` semibold label, `8px 16px` padding, shifting to `#1E40AF` on hover and `scale(0.97)` on press.
- **Secondary / Spec Control**: `#FFFFFF` (light) / `#191D25` (dark) surface with `1px` `#D5D2C8` border, darkening border to `#111318` on hover and scaling `0.97` on active press.
- **HMAC Byte Matrix**: 10-column (desktop) / 5-column (mobile) grid of crisp `1px`-bordered hex cells where the 4 truncated bytes light up in blueprint cobalt and the final offset-selector byte lights up in caliber amber.
- **Verification Input & QR Frame**: Sharp `1px` `#111318`-framed SVG QR code paired with a high-contrast `one-time-code` numeric input (`tracking-[0.22em]`) and `aria-live="polite"` status banner.

## Do's and Don'ts

### Do:
- **Do** use `tabular-nums` (`JetBrains Mono`) on every changing counter, countdown, hex octet, and OTP digit so layouts never jitter.
- **Do** declare elevation once via `1px` hairline borders and surface tone shifts (`#F6F5F0` → `#FAF9F6` → `#FFFFFF`).
- **Do** keep `prefers-reduced-motion` respected by disabling `.dial-arc` and `.press-btn` transitions when requested.

### Don't:
- **Don't** add drop shadows, rounded consumer card corners, or decorative eyebrow kickers above headings.
- **Don't** use `transition: all` on interactive buttons; animate only `transform`, `background-color`, `border-color`, and `color`.
- **Don't** apply monospace fonts to body prose; reserve `JetBrains Mono` strictly for keys, bytes, counters, and codes.

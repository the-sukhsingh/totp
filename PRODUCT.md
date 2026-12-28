# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers, security learners, and curious engineers who want to inspect how Time-Based One-Time Passwords (RFC 6238) work internally and test real 2FA enrollment and login flows in one place.

## Product Purpose

Provide a clean, cohesive, purely client-side TOTP workbench that computes real RFC 6238 codes using the browser Web Crypto API, visualizes every cryptographic transformation live, and includes a working QR-based 2FA enrollment and login verification simulator.

## Positioning

Unlike static TOTP explainer articles or opaque 2FA generator utilities, every stage of the RFC 6238 pipeline (Base32 secret decoding, counter `T`, HMAC digest, dynamic truncation, modulo `10^d`) is driven live by the active secret and clock, directly connected to a working authenticator enrollment and login simulator with zero backend.

## Operating Context

Desktop and mobile web browsers; secrets are generated and verified strictly client-side via `crypto.subtle` and never leave the browser. Users may scan `otpauth://` QR codes with real mobile authenticator apps (Google Authenticator, Authy, 1Password) or test immediately using built-in virtual authenticator codes.

## Capabilities and Constraints

- Live RFC 6238 TOTP generator supporting `SHA-1`, `SHA-256`, and `SHA-512`; `6` or `8` digits; configurable time step (`15s`, `30s`, `60s`); live vs. frozen clock and manual time-offset testing (`±period`).
- Base32 RFC 4648 secret generation, manual editing, validation, and `otpauth://totp/` URI construction.
- Interactive 5-stage RFC 6238 trace exposing raw secret bytes, 8-byte big-endian counter `T`, full HMAC digest bytes, dynamic truncation offset and 31-bit slice, and final modulo reduction.
- Working 2FA enrollment & login simulator persisted in `localStorage` with scannable SVG QR code, ±1 clock-skew window toggle, replay-attack protection toggle, recent attempt log, and one-click reset.
- Light and dark mode support.
- Stack: React 19, TypeScript, Vite, Tailwind CSS v4, `@hugeicons/react` + `@hugeicons/core-free-icons`, `qrcode`, Vitest.

## Brand Commitments

- Minimalist, cohesive, precision workbench aesthetic (never generic SaaS card grids or disconnected sections).
- Adaptive light and dark theme support.
- Icons via `@hugeicons/react` + `@hugeicons/core-free-icons`; QR rendering via `qrcode`.

## Evidence on Hand

- Verified RFC 4648 Base32 codec and RFC 6238 Appendix B test vectors (`SHA-1`, `SHA-256`, `SHA-512`), clock-skew tolerance, and replay protection in `src/lib/totp.test.ts` (10/10 passing).
- Client-side persistence layer in `src/lib/storage.ts`.

## Product Principles

1. One unified instrument: the live TOTP engine, RFC 6238 pipeline trace, and 2FA simulator must feel like connected views of the same live mechanism, not three separate widgets.
2. Live math over static diagrams: every byte, offset, and digit comes from the active secret and clock.
3. Zero-backend privacy: all cryptographic operations stay in browser Web Crypto.
4. Effortless testing: support real phone QR scanning and instant no-phone verification side by side.

## Accessibility & Inclusion

- Visible keyboard focus states, proper `<label>`/`aria-label` associations, tabular numerals for aligning changing codes and hex bytes, and `prefers-reduced-motion` support.

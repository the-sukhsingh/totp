# TOTP Lab

Interactive **RFC 6238** Time-Based One-Time Password (TOTP) workbench and visual explainer running 100% client-side with the browser Web Crypto API (`crypto.subtle`).

Live site: **https://the-sukhsingh.github.io/totp/**

## Features

- **Live 60-Tick Chronometer**: Real-time countdown dial displaying active, previous (`T - 1`), and next (`T + 1`) codes with one-click copy, freeze/resume clock toggle, manual time-offset drift testing (`-period` / `0s` / `+period`), custom Base32 secret input, and configurable `SHA-1` / `SHA-256` / `SHA-512`, `6` / `8` digits, and `15s` / `30s` / `60s` periods.
- **5-Stage RFC 6238 Pipeline Trace**: Live interactive byte inspector showing:
  1. Base32 (RFC 4648) key bytes & highlighted `otpauth://totp/` provisioning URI
  2. Quantized Unix counter `T = floor((UnixTime - T0) / Period)` as an 8-byte big-endian buffer
  3. Full `HMAC-SHA1` / `HMAC-SHA256` / `HMAC-SHA512` digest matrix
  4. Dynamic truncation (`lastByte & 0x0F` offset, 4-byte slice, `0x7F` MSB mask -> 31-bit integer)
  5. Modulo `10^digits` reduction
- **Client-Side 2FA Enrollment & Login Verifier**: Scannable SVG QR code (`qrcode`) compatible with Google Authenticator, Authy, and 1Password, 6-cell segmented OTP input, virtual authenticator helper codes, configurable `±1 step` vs `Strict` clock skew tolerance, monotonic replay-attack guard, and persistent attempt ledger in `localStorage`.
- **Deep-Dive `/article` Walkthrough**: Dedicated technical guide with custom SVG diagrams explaining provisioning, Unix time quantization, dynamic truncation, skew tolerance, and replay prevention.
- **SEO & AEO Ready**: Schema.org JSON-LD (`WebApplication`, `HowTo`, `FAQPage`, `TechArticle`), Open Graph & Twitter tags, `<noscript>` fallback, `sitemap.xml`, `robots.txt`, and `llms.txt` / `llms-full.txt`.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Browser Web Crypto API (`window.crypto.subtle`)
- `motion` (`motion/react`), `@hugeicons/react`, `qrcode`, Vitest

## Local Development

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck
npm test
npm run build
```

All RFC 4648 Base32 encoding/decoding, RFC 6238 Appendix B test vectors (`SHA-1`, `SHA-256`, `SHA-512`), clock-skew tolerance, and replay protection behaviors are verified in `src/lib/totp.test.ts`.

## Project Structure

```text
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD build & deploy
├── public/                        # robots.txt, sitemap.xml, llms.txt, icons, manifest
├── src/
│   ├── components/
│   │   ├── ArticlePage.tsx        # /article RFC 6238 guide with SVG diagrams
│   │   ├── CaliberTracePane.tsx   # 5-stage live byte inspector
│   │   ├── ChronometerPane.tsx    # Live 60-tick dial & TOTP controls
│   │   ├── FaqPane.tsx            # Common TOTP questions accordion
│   │   ├── Header.tsx             # Top navigation bar
│   │   ├── OtpPinInput.tsx        # 6-cell segmented OTP input
│   │   ├── QrCodeSvg.tsx          # Client-side SVG QR generator
│   │   └── VerifierPane.tsx       # 2FA enrollment, verification & policy ledger
│   └── lib/
│       ├── base32.ts              # RFC 4648 Base32 codec
│       ├── storage.ts             # localStorage demo state
│       ├── totp.ts                # RFC 6238 / 4226 Web Crypto engine
│       ├── totp.test.ts           # Unit test suite
│       └── utils.ts               # Class & base-path helpers
└── vite.config.ts
```

## Privacy & Security

Secrets generated or entered in TOTP Lab never leave your browser; all HMAC digests, QR SVGs, and verification checks run strictly locally.

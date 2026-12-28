---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# TOTP Lab Workbench

## Surface Context
- **Mode:** operate
- **Audience:** Developers, security learners, and curious engineers testing RFC 6238 TOTP behavior.
- **Job:** Observe live RFC 6238 byte-level derivation and test real QR-based 2FA enrollment, clock drift, and replay defense in one unified instrument.
- **Constraints:** Purely client-side Web Crypto API (`crypto.subtle`), adaptive Light/Dark mode, `@hugeicons/react` + `@hugeicons/core-free-icons`, `qrcode`, Tailwind CSS v4, responsive desktop-to-mobile layout.

## Direction contract

- **THESIS:** The live TOTP chronometer, 5-stage RFC 6238 byte trace, and working 2FA verifier operate as one synchronized watchmaker specification sheet, refusing the generic stack of disconnected SaaS cards.
- **OWN-WORLD:** Warm vellum ground (`#F6F5F0`), elevated drafting sheets (`#FAF9F6` / `#FFFFFF`), obsidian ink (`#111318`), 1px hairline rules (`#D5D2C8`), blueprint cobalt (`#1D4ED8`) for active state/sweep, and caliber amber (`#B45309`) for offset/expiry signals; paired with a crisp dark watchbench (`#0D0F13` / `#14171D` / `#60A5FA` / `#F59E0B`), set in `Schibsted Grotesk` and `JetBrains Mono` (`tabular-nums`).
- **STORY:** The user immediately sees the live 6-digit code ticking inside a 60-tick chronometer dial, inspects how that exact timestamp and secret produce the HMAC slice on the adjacent trace sheet, and enrolls/verifies a real 2FA login directly below without leaving the workbench.
- **FIRST VIEWPORT:** A single clean masthead above a two-column drafting grid (`400px` left chronometer dial + caliber spec table; right column stacked with the 5-stage RFC 6238 trace matrix and the scannable QR 2FA verifier).
- **FORM:** `model-pick` (Horology Spec Sheet), candidate 1 (`IMPECCABLE’S PICK`), chosen on the decision page from roll `seed:7f8d91e826c89be5`.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

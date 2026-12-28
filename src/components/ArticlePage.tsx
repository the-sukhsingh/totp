import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { routeHref } from '../lib/utils';

interface ArticlePageProps {
  onNavigateHome: () => void;
}

export function ArticlePage({ onNavigateHome }: ArticlePageProps) {
  return (
    <article
      aria-label="How Time-Based One-Time Passwords Work"
      className="mx-auto grid max-w-[1320px] gap-4 px-4 py-5 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start"
    >
      {/* Left sticky article rail */}
      <aside className="console-panel flex flex-col gap-5 p-5 sm:p-6 lg:sticky lg:top-[76px]">
        <div className="flex items-center justify-between gap-2">
          <a
            href={routeHref('/')}
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="console-btn console-btn-secondary console-btn-sm no-underline"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Back to workbench</span>
          </a>
        </div>

        <nav aria-label="Article sections" className="border-t border-[var(--color-rule)] pt-3">
          <div className="mb-2 text-xs font-medium text-[var(--color-muted)]">Contents</div>
          <ol className="divide-y divide-[var(--color-rule)] text-xs">
            <li>
              <a
                href="#sec-secret"
                className="block py-2 text-[var(--color-ink-2)] no-underline transition-colors hover:text-[var(--color-ink)]"
              >
                1. Shared secret provisioning
              </a>
            </li>
            <li>
              <a
                href="#sec-counter"
                className="block py-2 text-[var(--color-ink-2)] no-underline transition-colors hover:text-[var(--color-ink)]"
              >
                2. Quantizing time to counter T
              </a>
            </li>
            <li>
              <a
                href="#sec-hmac"
                className="block py-2 text-[var(--color-ink-2)] no-underline transition-colors hover:text-[var(--color-ink)]"
              >
                3. HMAC &amp; dynamic truncation
              </a>
            </li>
            <li>
              <a
                href="#sec-security"
                className="block py-2 text-[var(--color-ink-2)] no-underline transition-colors hover:text-[var(--color-ink)]"
              >
                4. Clock skew &amp; replay guard
              </a>
            </li>
          </ol>
        </nav>

        <div className="divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)] text-xs">
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[var(--color-muted)]">TOTP spec</span>
            <span className="measured font-medium text-[var(--color-ink)]">RFC 6238</span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[var(--color-muted)]">HOTP base</span>
            <span className="measured font-medium text-[var(--color-ink)]">RFC 4226</span>
          </div>
          <div className="flex items-center justify-between pt-2.5">
            <span className="text-[var(--color-muted)]">Key encoding</span>
            <span className="measured font-medium text-[var(--color-ink)]">RFC 4648</span>
          </div>
        </div>
      </aside>

      {/* Main reading column */}
      <div className="min-w-0 space-y-4">
        {/* Article header card */}
        <header className="console-panel p-6 sm:p-8">
          <p className="text-xs font-medium text-[var(--color-cool)]">Technical guide</p>
          <h1 className="mt-2 max-w-none text-2xl font-medium tracking-[-0.03em] text-[var(--color-ink)] sm:text-[2rem]">
            How Time-Based One-Time Passwords (TOTP) Work Under the Hood
          </h1>
          <p className="mt-3 max-w-none text-[15px] leading-relaxed text-[var(--color-ink-2)]">
            Every 30 seconds, your phone generates a fresh 6-digit login code while completely
            offline, and the server arrives at the exact same digits without ever talking to your
            device. Here is the complete cryptographic chain defined by RFC 6238.
          </p>

          <div className="mt-6 grid gap-3 border-t border-[var(--color-rule)] pt-5 sm:grid-cols-3">
            <div className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] px-3.5 py-2.5">
              <div className="text-xs text-[var(--color-muted)]">Core formula</div>
              <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink)]">
                Truncate(HMAC(K, T)) mod 10^d
              </div>
            </div>
            <div className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] px-3.5 py-2.5">
              <div className="text-xs text-[var(--color-muted)]">Default time step</div>
              <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink)]">
                30 seconds (T0 = 0)
              </div>
            </div>
            <div className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] px-3.5 py-2.5">
              <div className="text-xs text-[var(--color-muted)]">Supported hashes</div>
              <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink)]">
                SHA-1, SHA-256, SHA-512
              </div>
            </div>
          </div>
        </header>

        {/* Section 1 */}
        <section id="sec-secret" className="console-panel scroll-mt-20 p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="max-w-none text-xl font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              1. One shared secret exchanged once
            </h2>
            <span className="measured shrink-0 text-xs text-[var(--color-muted)]">Stage 1</span>
          </div>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            TOTP relies on symmetric cryptography. When you enable two-factor authentication, the
            server generates a cryptographically random byte array, typically 20 bytes (160 bits)
            for HMAC-SHA-1, and encodes it using RFC 4648 Base32 (the uppercase alphabet{' '}
            <span className="measured text-xs">A to Z</span> and digits{' '}
            <span className="measured text-xs">2 to 7</span>) so humans can type or scan it cleanly
            without confusing <span className="measured text-xs">0/O</span> or{' '}
            <span className="measured text-xs">1/I</span>.
          </p>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            Instead of passing this secret on every login, the server embeds it once inside an{' '}
            <span className="measured text-xs">otpauth://totp/</span> URI rendered as a QR code.
            Once your authenticator stores that key alongside your system clock, both parties own
            identical inputs.
          </p>

          {/* Illustration 1: Provisioning Handshake & URI */}
          <figure className="mt-5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-4 sm:p-5">
            <svg
              viewBox="0 0 760 220"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram showing one-time QR provisioning from server to authenticator app and anatomy of an otpauth URI"
            >
              {/* Server Node */}
              <rect
                x="16"
                y="20"
                width="196"
                height="96"
                rx="8"
                fill="var(--color-paper-2)"
                stroke="var(--color-rule-2)"
                strokeWidth="1.2"
              />
              <text
                x="34"
                y="46"
                fontSize="12"
                fontWeight="600"
                fill="var(--color-ink)"
                fontFamily="var(--font-body)"
              >
                Auth server
              </text>
              <text
                x="34"
                y="68"
                fontSize="11"
                fill="var(--color-muted)"
                fontFamily="var(--font-body)"
              >
                Generates 160-bit random K
              </text>
              <text
                x="34"
                y="90"
                fontSize="11"
                fill="var(--color-cool)"
                fontFamily="var(--font-outlier)"
              >
                LJ6K X4GD D7AU I7VM...
              </text>

              {/* Connecting Arrow */}
              <line
                x1="212"
                y1="68"
                x2="540"
                y2="68"
                stroke="var(--color-rule-2)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <polygon points="540,63 550,68 540,73" fill="var(--color-cool)" />
              <rect
                x="286"
                y="49"
                width="188"
                height="38"
                rx="6"
                fill="var(--color-btn-secondary)"
                stroke="var(--color-rule)"
                strokeWidth="1.2"
              />
              <text
                x="380"
                y="66"
                textAnchor="middle"
                fontSize="11"
                fontWeight="500"
                fill="var(--color-ink)"
                fontFamily="var(--font-body)"
              >
                Scanned once via QR code
              </text>
              <text
                x="380"
                y="80"
                textAnchor="middle"
                fontSize="10"
                fill="var(--color-muted)"
                fontFamily="var(--font-outlier)"
              >
                otpauth://totp/...
              </text>

              {/* Phone Node */}
              <rect
                x="550"
                y="20"
                width="194"
                height="96"
                rx="8"
                fill="var(--color-paper-2)"
                stroke="var(--color-rule-2)"
                strokeWidth="1.2"
              />
              <text
                x="568"
                y="46"
                fontSize="12"
                fontWeight="600"
                fill="var(--color-ink)"
                fontFamily="var(--font-body)"
              >
                Authenticator app
              </text>
              <text
                x="568"
                y="68"
                fontSize="11"
                fill="var(--color-muted)"
                fontFamily="var(--font-body)"
              >
                Stores K offline in vault
              </text>
              <text
                x="568"
                y="90"
                fontSize="11"
                fill="var(--color-ok)"
                fontFamily="var(--font-outlier)"
              >
                Zero network calls
              </text>

              {/* URI Anatomy Strip */}
              <rect
                x="16"
                y="138"
                width="728"
                height="62"
                rx="6"
                fill="var(--color-paper-2)"
                stroke="var(--color-rule)"
                strokeWidth="1.2"
              />
              <text
                x="32"
                y="158"
                fontSize="11"
                fontWeight="500"
                fill="var(--color-muted)"
                fontFamily="var(--font-body)"
              >
                URI anatomy
              </text>
              <text x="32" y="182" fontSize="12" fontFamily="var(--font-outlier)">
                <tspan fill="var(--color-muted)">otpauth://totp/</tspan>
                <tspan fill="var(--color-ink)">Issuer:alex@acme.dev</tspan>
                <tspan fill="var(--color-muted)">?secret=</tspan>
                <tspan fill="var(--color-cool)" fontWeight="600">
                  BASE32KEY
                </tspan>
                <tspan fill="var(--color-muted)">&amp;algorithm=SHA1&amp;digits=6&amp;period=30</tspan>
              </text>
            </svg>
            <figcaption className="mt-2.5 text-xs text-[var(--color-muted)]">
              Figure 1. Provisioning transfers the Base32 key once; subsequent token generation is
              strictly local on both sides.
            </figcaption>
          </figure>
        </section>

        {/* Section 2 */}
        <section id="sec-counter" className="console-panel scroll-mt-20 p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="max-w-none text-xl font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              2. Turning continuous time into discrete counter T
            </h2>
            <span className="measured shrink-0 text-xs text-[var(--color-muted)]">Stage 2</span>
          </div>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            TOTP builds directly on HOTP (RFC 4226). Where HOTP requires both client and server to
            persist an incrementing event counter, RFC 6238 replaces that stored counter with an
            integer derived from current Unix time:
          </p>
          <div className="my-4 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] px-4 py-3">
            <div className="measured text-sm text-[var(--color-ink)]">
              T = floor((UnixTimeSeconds - T0) / Period)
            </div>
          </div>
          <p className="max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            With standard parameters (<span className="measured text-xs">T0 = 0</span>,{' '}
            <span className="measured text-xs">Period = 30</span>), every timestamp within the same
            30-second bucket produces the identical integer{' '}
            <span className="measured text-xs">T</span>. That integer is then serialized into an
            8-byte big-endian unsigned buffer (<span className="measured text-xs">B0..B7</span>) so
            both sides feed identical input bytes into HMAC.
          </p>

          {/* Illustration 2: Time Quantization + 8-Byte Buffer */}
          <figure className="mt-5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-4 sm:p-5">
            <svg
              viewBox="0 0 760 210"
              className="h-auto w-full"
              role="img"
              aria-label="Timeline showing 30-second quantization into integer counter T and serialization into 8 big-endian bytes"
            >
              {/* 3 Buckets */}
              <rect
                x="16"
                y="18"
                width="224"
                height="72"
                rx="6"
                fill="var(--color-paper-2)"
                stroke="var(--color-rule)"
                strokeWidth="1.2"
              />
              <text x="128" y="42" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-body)">
                00s to 29s window
              </text>
              <text x="128" y="64" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ink-2)" fontFamily="var(--font-outlier)">
                T - 1 = 59949479
              </text>

              <rect
                x="268"
                y="18"
                width="224"
                height="72"
                rx="6"
                fill="var(--color-cool-soft)"
                stroke="var(--color-cool)"
                strokeWidth="1.5"
              />
              <text x="380" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-cool)" fontFamily="var(--font-body)">
                Active 30s bucket
              </text>
              <text x="380" y="64" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ink)" fontFamily="var(--font-outlier)">
                T = 59949480
              </text>

              <rect
                x="520"
                y="18"
                width="224"
                height="72"
                rx="6"
                fill="var(--color-paper-2)"
                stroke="var(--color-rule)"
                strokeWidth="1.2"
              />
              <text x="632" y="42" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-body)">
                Next 30s window
              </text>
              <text x="632" y="64" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-ink-2)" fontFamily="var(--font-outlier)">
                T + 1 = 59949481
              </text>

              {/* Arrow down from active bucket */}
              <line x1="380" y1="90" x2="380" y2="120" stroke="var(--color-cool)" strokeWidth="1.5" />
              <polygon points="375,118 385,118 380,126" fill="var(--color-cool)" />

              {/* 8-byte buffer */}
              <text x="16" y="140" fontSize="11" fontWeight="500" fill="var(--color-muted)" fontFamily="var(--font-body)">
                8-byte big-endian counter buffer (64-bit unsigned)
              </text>
              {[
                { label: 'B0', val: '00' },
                { label: 'B1', val: '00' },
                { label: 'B2', val: '00' },
                { label: 'B3', val: '00' },
                { label: 'B4', val: '03' },
                { label: 'B5', val: '92' },
                { label: 'B6', val: 'BD' },
                { label: 'B7', val: 'A8' },
              ].map((cell, i) => {
                const x = 16 + i * 91;
                return (
                  <g key={cell.label}>
                    <rect
                      x={x}
                      y="150"
                      width="84"
                      height="44"
                      rx="5"
                      fill="var(--color-paper-2)"
                      stroke="var(--color-rule-2)"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + 42}
                      y="167"
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--color-muted)"
                      fontFamily="var(--font-body)"
                    >
                      {cell.label}
                    </text>
                    <text
                      x={x + 42}
                      y="185"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="600"
                      fill="var(--color-ink)"
                      fontFamily="var(--font-outlier)"
                    >
                      {cell.val}
                    </text>
                  </g>
                );
              })}
            </svg>
            <figcaption className="mt-2.5 text-xs text-[var(--color-muted)]">
              Figure 2. Unix time quantizes every 30 seconds into counter T, packed big-endian
              most-significant byte first.
            </figcaption>
          </figure>
        </section>

        {/* Section 3 */}
        <section id="sec-hmac" className="console-panel scroll-mt-20 p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="max-w-none text-xl font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              3. Keyed HMAC, dynamic truncation, and modulo reduction
            </h2>
            <span className="measured shrink-0 text-xs text-[var(--color-muted)]">Stages 3 to 5</span>
          </div>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            Next, we compute <span className="measured text-xs">HMAC-Hash(K, CounterBytes)</span>.
            Depending on configuration, HMAC produces 20 bytes (SHA-1), 32 bytes (SHA-256), or 64
            bytes (SHA-512). Even though SHA-1 is retired for collision resistance in certificates,
            HMAC-SHA-1 remains cryptographically sound in RFC 6238 because HMAC relies on
            pseudorandomness rather than collision freedom.
          </p>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            To condense an arbitrary-length digest into a short 6-digit PIN without favoring fixed
            byte positions, RFC 4226 defines <strong>dynamic truncation</strong>: inspect the low 4
            bits of the final byte (<span className="measured text-xs">lastByte &amp; 0x0F</span>)
            to pick an offset between <span className="measured text-xs">0</span> and{' '}
            <span className="measured text-xs">15</span>, read 4 consecutive bytes starting there,
            and mask the top bit with <span className="measured text-xs">0x7F</span> so the signed
            vs. unsigned bit never causes platform discrepancies. Finally, taking{' '}
            <span className="measured text-xs">binaryCode mod 10^digits</span> yields the familiar
            6- or 8-digit code.
          </p>

          {/* Illustration 3: Dynamic Truncation Flow */}
          <figure className="mt-5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-4 sm:p-5">
            <svg
              viewBox="0 0 760 245"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram of 20-byte HMAC dynamic truncation: offset from byte 19, 4-byte slice, 0x7F MSB mask, and modulo 1,000,000"
            >
              <text x="16" y="24" fontSize="11" fontWeight="500" fill="var(--color-muted)" fontFamily="var(--font-body)">
                20-byte HMAC-SHA-1 output (example slice at offset 7)
              </text>

              {/* First 10 bytes */}
              {['1B', '6F', 'CC', 'BA', '24', '45', 'C9', 'F2', '19', 'B1'].map((hex, i) => {
                const highlight = i >= 7;
                const x = 16 + i * 73;
                return (
                  <g key={`row1-${i}`}>
                    <rect
                      x={x}
                      y="34"
                      width="68"
                      height="38"
                      rx="4"
                      fill={highlight ? 'var(--color-cool-soft)' : 'var(--color-paper-2)'}
                      stroke={highlight ? 'var(--color-cool)' : 'var(--color-rule)'}
                      strokeWidth="1.2"
                    />
                    <text x={x + 34} y="49" textAnchor="middle" fontSize="9" fill="var(--color-muted)" fontFamily="var(--font-body)">
                      {i}
                    </text>
                    <text
                      x={x + 34}
                      y="64"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill={highlight ? 'var(--color-cool)' : 'var(--color-ink-2)'}
                      fontFamily="var(--font-outlier)"
                    >
                      {hex}
                    </text>
                  </g>
                );
              })}

              {/* Next 10 bytes */}
              {['35', 'FB', 'E8', '0B', 'EF', '96', 'C8', '73', 'AA', '57'].map((hex, i) => {
                const idx = i + 10;
                const isSlice = idx === 10;
                const isOffset = idx === 19;
                const x = 16 + i * 73;
                return (
                  <g key={`row2-${idx}`}>
                    <rect
                      x={x}
                      y="78"
                      width="68"
                      height="38"
                      rx="4"
                      fill={
                        isSlice
                          ? 'var(--color-cool-soft)'
                          : isOffset
                            ? 'var(--color-accent-soft)'
                            : 'var(--color-paper-2)'
                      }
                      stroke={
                        isSlice
                          ? 'var(--color-cool)'
                          : isOffset
                            ? 'var(--color-accent)'
                            : 'var(--color-rule)'
                      }
                      strokeWidth="1.2"
                    />
                    <text x={x + 34} y="93" textAnchor="middle" fontSize="9" fill="var(--color-muted)" fontFamily="var(--font-body)">
                      {idx}
                    </text>
                    <text
                      x={x + 34}
                      y="108"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="600"
                      fill={
                        isSlice
                          ? 'var(--color-cool)'
                          : isOffset
                            ? 'var(--color-accent)'
                            : 'var(--color-ink-2)'
                      }
                      fontFamily="var(--font-outlier)"
                    >
                      {hex}
                    </text>
                  </g>
                );
              })}

              {/* Bottom 3 operation boxes */}
              <rect x="16" y="140" width="228" height="84" rx="6" fill="var(--color-paper-2)" stroke="var(--color-accent)" strokeWidth="1.2" />
              <text x="30" y="162" fontSize="11" fontWeight="600" fill="var(--color-accent)" fontFamily="var(--font-body)">
                A. Extract offset (byte 19)
              </text>
              <text x="30" y="184" fontSize="11" fill="var(--color-ink)" fontFamily="var(--font-outlier)">
                0x57 &amp; 0x0F = 7
              </text>
              <text x="30" y="206" fontSize="10" fill="var(--color-muted)" fontFamily="var(--font-body)">
                Slice bytes [7, 8, 9, 10]
              </text>

              <rect x="266" y="140" width="228" height="84" rx="6" fill="var(--color-paper-2)" stroke="var(--color-cool)" strokeWidth="1.2" />
              <text x="280" y="162" fontSize="11" fontWeight="600" fill="var(--color-cool)" fontFamily="var(--font-body)">
                B. Mask MSB with 0x7F
              </text>
              <text x="280" y="184" fontSize="11" fill="var(--color-ink)" fontFamily="var(--font-outlier)">
                (0xF2 &amp; 0x7F) | 19 B1 35
              </text>
              <text x="280" y="206" fontSize="10" fill="var(--color-muted)" fontFamily="var(--font-body)">
                Yields 31-bit integer 1,914,286,389
              </text>

              <rect x="516" y="140" width="228" height="84" rx="6" fill="var(--color-paper-2)" stroke="var(--color-ok)" strokeWidth="1.2" />
              <text x="530" y="162" fontSize="11" fontWeight="600" fill="var(--color-ok)" fontFamily="var(--font-body)">
                C. Modulo 10^6
              </text>
              <text x="530" y="184" fontSize="11" fill="var(--color-ink)" fontFamily="var(--font-outlier)">
                1,914,286,389 mod 1,000,000
              </text>
              <text x="530" y="206" fontSize="13" fontWeight="600" fill="var(--color-ink)" fontFamily="var(--font-outlier)">
                Code = 286 389
              </text>
            </svg>
            <figcaption className="mt-2.5 text-xs text-[var(--color-muted)]">
              Figure 3. Dynamic truncation picks a variable 4-byte window, zeroes the sign bit, and
              reduces modulo 1,000,000.
            </figcaption>
          </figure>

          {/* Compact comparison table */}
          <div className="mt-5 overflow-x-auto rounded-[var(--radius-pill)] border border-[var(--color-rule)]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[var(--color-well)] text-[var(--color-muted)]">
                <tr className="border-b border-[var(--color-rule)]">
                  <th className="px-3.5 py-2.5 font-medium">Algorithm</th>
                  <th className="px-3.5 py-2.5 font-medium">Digest bytes</th>
                  <th className="px-3.5 py-2.5 font-medium">Offset range</th>
                  <th className="px-3.5 py-2.5 font-medium">Typical secret length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]">
                <tr>
                  <td className="measured px-3.5 py-2.5 font-medium text-[var(--color-ink)]">HMAC-SHA-1</td>
                  <td className="measured px-3.5 py-2.5">20 bytes (160 bits)</td>
                  <td className="measured px-3.5 py-2.5">0 to 15</td>
                  <td className="measured px-3.5 py-2.5">20 bytes (RFC default)</td>
                </tr>
                <tr>
                  <td className="measured px-3.5 py-2.5 font-medium text-[var(--color-ink)]">HMAC-SHA-256</td>
                  <td className="measured px-3.5 py-2.5">32 bytes (256 bits)</td>
                  <td className="measured px-3.5 py-2.5">0 to 15</td>
                  <td className="measured px-3.5 py-2.5">32 bytes</td>
                </tr>
                <tr>
                  <td className="measured px-3.5 py-2.5 font-medium text-[var(--color-ink)]">HMAC-SHA-512</td>
                  <td className="measured px-3.5 py-2.5">64 bytes (512 bits)</td>
                  <td className="measured px-3.5 py-2.5">0 to 15</td>
                  <td className="measured px-3.5 py-2.5">64 bytes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4 */}
        <section id="sec-security" className="console-panel scroll-mt-20 p-6 sm:p-8">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="max-w-none text-xl font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              4. Clock skew tolerance and replay protection in practice
            </h2>
            <span className="measured shrink-0 text-xs text-[var(--color-muted)]">Verification rules</span>
          </div>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            Real networks and hardware clocks are imperfect. A user may read a 6-digit token at
            29 seconds and press Submit at 31 seconds, or their phone clock may lag by a few
            seconds. Production verifiers usually validate a small skew window around the current
            server counter (<span className="measured text-xs">T - 1</span>,{' '}
            <span className="measured text-xs">T</span>, and{' '}
            <span className="measured text-xs">T + 1</span>).
          </p>
          <p className="mt-3 max-w-none text-sm leading-[1.7] text-[var(--color-ink-2)]">
            Because a 6-digit space only holds 1,000,000 codes, verifying securely requires three
            server defenses alongside the math: storing the last accepted counter to block code
            replay inside the same window, rate-limiting failed attempts per account, and encrypting
            stored Base32 secrets at rest.
          </p>

          {/* Illustration 4: Skew & Replay Guard */}
          <figure className="mt-5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-4 sm:p-5">
            <svg
              viewBox="0 0 760 185"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram comparing accepted first use of counter T versus rejected replay attack in the same 30-second bucket"
            >
              {/* Left: Skew Window */}
              <rect x="16" y="18" width="350" height="146" rx="8" fill="var(--color-paper-2)" stroke="var(--color-rule)" strokeWidth="1.2" />
              <text x="34" y="42" fontSize="12" fontWeight="600" fill="var(--color-ink)" fontFamily="var(--font-body)">
                Clock skew window (±1 step)
              </text>
              <rect x="34" y="58" width="96" height="44" rx="5" fill="var(--color-paper-3)" stroke="var(--color-rule-2)" strokeWidth="1" />
              <text x="82" y="77" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-outlier)">T - 1</text>
              <text x="82" y="93" textAnchor="middle" fontSize="10" fill="var(--color-ok)" fontFamily="var(--font-body)">Accepted</text>

              <rect x="142" y="58" width="96" height="44" rx="5" fill="var(--color-cool-soft)" stroke="var(--color-cool)" strokeWidth="1.4" />
              <text x="190" y="77" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-cool)" fontFamily="var(--font-outlier)">T (Now)</text>
              <text x="190" y="93" textAnchor="middle" fontSize="10" fill="var(--color-cool)" fontFamily="var(--font-body)">Exact match</text>

              <rect x="250" y="58" width="96" height="44" rx="5" fill="var(--color-paper-3)" stroke="var(--color-rule-2)" strokeWidth="1" />
              <text x="298" y="77" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-outlier)">T + 1</text>
              <text x="298" y="93" textAnchor="middle" fontSize="10" fill="var(--color-ok)" fontFamily="var(--font-body)">Accepted</text>

              <text x="34" y="128" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-body)">
                Handles minor device clock drift and boundary delays.
              </text>
              <text x="34" y="145" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-body)">
                Strict mode disables T - 1 and T + 1 checks.
              </text>

              {/* Right: Replay Guard */}
              <rect x="394" y="18" width="350" height="146" rx="8" fill="var(--color-paper-2)" stroke="var(--color-rule)" strokeWidth="1.2" />
              <text x="412" y="42" fontSize="12" fontWeight="600" fill="var(--color-ink)" fontFamily="var(--font-body)">
                Single-use replay protection
              </text>

              <rect x="412" y="58" width="314" height="36" rx="5" fill="var(--color-ok-soft)" stroke="var(--color-ok)" strokeWidth="1.1" />
              <text x="424" y="80" fontSize="11" fill="var(--color-ink)" fontFamily="var(--font-body)">
                1st submit at T: valid, saves lastAccepted = T
              </text>

              <rect x="412" y="106" width="314" height="36" rx="5" fill="var(--color-bad-soft)" stroke="var(--color-bad)" strokeWidth="1.1" />
              <text x="424" y="128" fontSize="11" fill="var(--color-ink)" fontFamily="var(--font-body)">
                2nd submit at T: blocked (counter &lt;= lastAccepted)
              </text>
            </svg>
            <figcaption className="mt-2.5 text-xs text-[var(--color-muted)]">
              Figure 4. Servers balance ±1 step availability with monotonic counter tracking to
              stop replay attacks.
            </figcaption>
          </figure>
        </section>

        {/* Bottom CTA back to live workbench */}
        <section className="console-panel flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
          <div>
            <h2 className="max-w-none text-lg font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              Inspect every byte live in the workbench
            </h2>
            <p className="mt-1 max-w-none text-sm text-[var(--color-muted)]">
              Freeze the clock, switch between SHA-1, SHA-256, and SHA-512, or scan the QR code
              with a real authenticator app.
            </p>
          </div>
          <a
            href={routeHref('/')}
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="console-btn console-btn-primary console-btn-lg shrink-0 no-underline"
          >
            <span>Open live workbench</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={1.9} aria-hidden="true" />
          </a>
        </section>
      </div>
    </article>
  );
}

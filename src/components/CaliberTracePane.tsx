import { useState } from 'react';
import { motion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { formatBase32Groups } from '../lib/base32';
import { bytesToHex, type TotpConfig, type TotpTrace } from '../lib/totp';

interface CaliberTracePaneProps {
  config: TotpConfig;
  trace: TotpTrace | null;
}

const STAGES: Array<{ id: number; label: string; mobile: string }> = [
  { id: 0, label: 'Secret', mobile: 'Key' },
  { id: 1, label: 'Counter', mobile: 'Time' },
  { id: 2, label: 'HMAC', mobile: 'Hash' },
  { id: 3, label: 'Truncation', mobile: 'Slice' },
  { id: 4, label: 'Modulo', mobile: 'Code' },
];

function renderHighlightedUri(uri: string) {
  const marker = 'secret=';
  const startIdx = uri.indexOf(marker);
  if (startIdx === -1) return uri;

  const valueStart = startIdx + marker.length;
  const ampIdx = uri.indexOf('&', valueStart);
  const valueEnd = ampIdx === -1 ? uri.length : ampIdx;

  const prefix = uri.slice(0, valueStart);
  const secretValue = uri.slice(valueStart, valueEnd);
  const suffix = uri.slice(valueEnd);

  return (
    <>
      <span className="text-[var(--color-muted)]">{prefix}</span>
      <mark className="rounded bg-[var(--color-cool-soft)] px-1.5 py-0.5 font-medium text-[var(--color-cool)]">
        {secretValue}
      </mark>
      <span className="text-[var(--color-muted)]">{suffix}</span>
    </>
  );
}

export function CaliberTracePane({ config, trace }: CaliberTracePaneProps) {
  const [step, setStep] = useState<number>(3);

  const secretHex = trace ? bytesToHex(trace.secretBytes) : [];
  const counterHex = trace ? bytesToHex(trace.counterBytes) : [];
  const hmacHex = trace ? bytesToHex(trace.hmacBytes) : [];
  const moduloBase = 10 ** config.digits;
  const maskedFirstByte = trace ? trace.truncatedBytes[0] & 0x7f : 0;
  const isSha512 = hmacHex.length > 32;

  return (
    <section
      id="caliber-trace"
      aria-label="RFC 6238 Pipeline Trace"
      className="console-panel flex flex-col justify-between p-5 sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="max-w-none text-xl font-medium tracking-[-0.03em] text-[var(--color-ink)] sm:text-2xl">
            How TOTP works
          </h1>
          <span className="text-xs text-[var(--color-muted)]">RFC 6238 pipeline</span>
        </div>

        {/* Flush hairline pipeline step bar with gliding bottom indicator */}
        <div
          role="tablist"
          aria-label="RFC 6238 computation stages"
          className="mt-4 grid grid-cols-5 divide-x divide-[var(--color-rule)] overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)]"
        >
          {STAGES.map((item) => {
            const active = step === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(item.id)}
                className={`relative flex cursor-pointer items-center justify-center gap-1 px-1 py-2.5 text-[11px] font-medium transition-colors sm:gap-1.5 sm:px-3 sm:text-xs ${
                  active
                    ? 'bg-[var(--color-paper-2)] text-[var(--color-ink)]'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink-2)]'
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-[11px] font-medium ${
                    active
                      ? 'bg-[var(--color-cool-soft)] text-[var(--color-cool)]'
                      : 'bg-[var(--color-paper-3)] text-[var(--color-muted)]'
                  }`}
                >
                  {item.id + 1}
                </span>
                <span className="truncate sm:hidden">{item.mobile}</span>
                <span className="hidden truncate sm:inline">{item.label}</span>

                {active && (
                  <motion.span
                    layoutId="pipeline-active-indicator"
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--color-cool)]"
                    transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Fixed minimum height prevents layout shift and avoids any scrollbar */}
        <div className="mt-5 min-h-[280px]">
          {!trace ? (
            <p className="text-sm text-[var(--color-muted)]">
              Enter a valid Base32 secret in the Chronometer panel to inspect every step live.
            </p>
          ) : (
            <div key={step} className="stage-pane space-y-4">
              {step === 0 && (
                <>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                    Your authenticator and the server store one shared key encoded in Base32 (
                    <span className="measured text-xs">A to Z, 2 to 7</span>) and exchanged once
                    inside an <span className="measured text-xs">otpauth://totp/</span> QR code.
                  </p>

                  <div className="grid gap-4 border-y border-[var(--color-rule)] py-3.5 sm:grid-cols-2">
                    <div className="min-w-0 sm:border-r sm:border-[var(--color-rule)] sm:pr-4">
                      <div className="text-xs font-medium text-[var(--color-muted)]">
                        Base32 key ({trace.secretBytes.length} bytes / {trace.secretBytes.length * 8}{' '}
                        bits)
                      </div>
                      <div className="measured mt-1.5 break-all text-xs leading-relaxed text-[var(--color-ink)]">
                        {formatBase32Groups(config.secret)}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[var(--color-muted)]">
                        Decoded key bytes (hex)
                      </div>
                      <div className="measured mt-1.5 flex flex-wrap gap-1 text-[11px]">
                        {secretHex.map((hex, i) => (
                          <span
                            key={i}
                            className="rounded border border-[var(--color-rule)] bg-[var(--color-paper-3)] px-1.5 py-0.5 text-[var(--color-ink-2)]"
                          >
                            {hex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-3">
                    <div className="mb-1 text-xs font-medium text-[var(--color-muted)]">
                      Provisioning URI
                    </div>
                    <div className="measured break-all text-xs leading-relaxed">
                      {renderHighlightedUri(trace.otpAuthUri)}
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                    Dividing Unix seconds by the {trace.period}-second step gives integer counter{' '}
                    <span className="measured text-xs">T</span>, shared by both clocks during the
                    bucket and packed into an 8-byte big-endian buffer.
                  </p>

                  <div className="rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-3.5">
                    <div className="text-xs text-[var(--color-muted)]">
                      T = floor((UnixTime − T0) / Period)
                    </div>
                    <div className="measured mt-1.5 text-sm text-[var(--color-ink)]">
                      floor(({trace.timestampSec} − {trace.t0}) / {trace.period}) ={' '}
                      <span className="font-medium text-[var(--color-cool)]">{trace.counter}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-px overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-rule)] sm:grid-cols-8">
                    {counterHex.map((hex, idx) => (
                      <div key={idx} className="bg-[var(--color-paper-3)] py-2 text-center">
                        <div className="text-[11px] text-[var(--color-muted)]">B{idx}</div>
                        <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink)]">
                          {hex}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                    The secret bytes <span className="measured text-xs">K</span> and 8-byte counter{' '}
                    <span className="measured text-xs">T</span> feed into{' '}
                    <span className="measured text-xs">HMAC-{config.algorithm}</span>. Observers
                    cannot invert the digest to recover your secret.
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                    <span className="measured">
                      HMAC-{config.algorithm}(K[{trace.secretBytes.length}], T[8]) ={' '}
                      {trace.hmacBytes.length} bytes
                    </span>
                    <span className="measured text-[var(--color-accent)]">
                      Last byte 0x{hmacHex[hmacHex.length - 1]} sets offset {trace.offset}
                    </span>
                  </div>

                  <div
                    className={`grid gap-px overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-rule)] ${
                      isSha512 ? 'grid-cols-8 sm:grid-cols-16' : 'grid-cols-5 sm:grid-cols-10'
                    }`}
                  >
                    {hmacHex.map((hex, idx) => {
                      const isLast = idx === hmacHex.length - 1;
                      return (
                        <div
                          key={idx}
                          className={`text-center ${isSha512 ? 'py-1.5' : 'py-2'} ${
                            isLast
                              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                              : 'bg-[var(--color-paper-3)] text-[var(--color-ink)]'
                          }`}
                        >
                          <div className="text-[10px] opacity-75">{idx}</div>
                          <div className="measured text-xs font-medium">{hex}</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                    The low 4 bits of the final byte (
                    <span className="measured text-xs">
                      0x{hmacHex[hmacHex.length - 1]} &amp; 0x0F
                    </span>
                    ) pick starting offset{' '}
                    <span className="measured font-medium text-[var(--color-ink)]">
                      {trace.offset}
                    </span>
                    . Four bytes are sliced and masked with{' '}
                    <span className="measured text-xs">0x7F</span> into a positive 31-bit integer.
                  </p>

                  <div
                    className={`grid gap-px overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-rule)] ${
                      isSha512 ? 'grid-cols-8 sm:grid-cols-16' : 'grid-cols-5 sm:grid-cols-10'
                    }`}
                  >
                    {hmacHex.map((hex, idx) => {
                      const inSlice = idx >= trace.offset && idx < trace.offset + 4;
                      const isOffsetByte = idx === hmacHex.length - 1;
                      return (
                        <div
                          key={idx}
                          className={`text-center ${isSha512 ? 'py-1.5' : 'py-2'} ${
                            inSlice
                              ? 'bg-[var(--color-cool-soft)] text-[var(--color-cool)]'
                              : isOffsetByte
                                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                                : 'bg-[var(--color-paper-3)] text-[var(--color-muted)]'
                          }`}
                        >
                          <div className="text-[10px] opacity-75">{idx}</div>
                          <div className="measured text-xs font-medium">{hex}</div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-rule)] pt-3 text-xs text-[var(--color-muted)]">
                    <span>
                      Offset:{' '}
                      <span className="measured font-medium text-[var(--color-accent)]">
                        {trace.offset}
                      </span>
                    </span>
                    <span>
                      MSB mask:{' '}
                      <span className="measured text-[var(--color-ink-2)]">
                        0x{hmacHex[trace.offset]} → 0x
                        {maskedFirstByte.toString(16).padStart(2, '0').toUpperCase()}
                      </span>
                    </span>
                    <span>
                      31-bit int:{' '}
                      <span className="measured font-medium text-[var(--color-cool)]">
                        {trace.binaryCode.toLocaleString()}
                      </span>
                    </span>
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--color-ink-2)]">
                    Taking the 31-bit integer modulo{' '}
                    <span className="measured text-xs">{moduloBase.toLocaleString()}</span> and
                    zero-padding produces the {config.digits}-digit token shown on the Chronometer.
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] px-4 py-4">
                    <div className="measured text-sm text-[var(--color-ink-2)]">
                      {trace.binaryCode.toLocaleString()} mod {moduloBase.toLocaleString()}
                    </div>
                    <div className="measured rounded-[var(--radius-pill)] border border-[var(--color-cool)] bg-[var(--color-cool-soft)] px-4 py-1.5 text-xl font-medium tracking-[0.1em] text-[var(--color-cool)]">
                      {trace.code}
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--color-muted)]">
                    Because only {moduloBase.toLocaleString()} combinations exist per{' '}
                    {config.period}-second step, verification servers enforce rate limiting and
                    reject previously accepted counters to prevent replay attacks.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stepper footer */}
      <div className="mt-4 flex items-center justify-between border-t border-[var(--color-rule)] pt-4">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="console-btn console-btn-secondary"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="text-xs text-[var(--color-muted)]">
          Stage {step + 1} of {STAGES.length}
        </span>

        <button
          type="button"
          onClick={() => setStep((s) => Math.min(STAGES.length - 1, s + 1))}
          disabled={step === STAGES.length - 1}
          className="console-btn console-btn-secondary"
        >
          <span>Next</span>
          <HugeiconsIcon icon={ArrowRight01Icon} size={13} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

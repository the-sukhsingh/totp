import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Copy01Icon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  Tick01Icon,
} from '@hugeicons/core-free-icons';
import AnimatedSwitcher from '@/components/designs/resumely-animated-switcher';
import { formatBase32Groups, isValidBase32 } from '../lib/base32';
import type { TotpAlgorithm, TotpConfig, TotpDigits, TotpTrace } from '../lib/totp';

interface ChronometerPaneProps {
  config: TotpConfig;
  trace: TotpTrace | null;
  adjacentCodes: { prev: string; next: string } | null;
  secretError: string | null;
  isFrozen: boolean;
  timeOffsetSec: number;
  onUpdateConfig: (patch: Partial<TotpConfig>) => void;
  onRegenerateSecret: () => void;
  onToggleFreeze: () => void;
  onAdjustOffset: (deltaSec: number | null) => void;
}

function formatCodeWithGap(code: string): string {
  const half = Math.ceil(code.length / 2);
  return `${code.slice(0, half)} ${code.slice(half)}`;
}

const DIAL_RADIUS = 92;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

export function ChronometerPane({
  config,
  trace,
  adjacentCodes,
  secretError,
  isFrozen,
  timeOffsetSec,
  onUpdateConfig,
  onRegenerateSecret,
  onToggleFreeze,
  onAdjustOffset,
}: ChronometerPaneProps) {
  const [copiedTarget, setCopiedTarget] = useState<'code' | 'secret' | 'prev' | 'next' | null>(
    null,
  );
  const [showIdentity, setShowIdentity] = useState(false);

  // 60 precision watchmaker index ticks
  const ticks = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        const angle = (i * 6 - 90) * (Math.PI / 180);
        const isCardinal = i % 15 === 0;
        const isMajor = i % 5 === 0;
        const rOuter = 110;
        const rInner = isCardinal ? 102 : isMajor ? 104 : 107;
        return {
          x1: 120 + rInner * Math.cos(angle),
          y1: 120 + rInner * Math.sin(angle),
          x2: 120 + rOuter * Math.cos(angle),
          y2: 120 + rOuter * Math.sin(angle),
          isCardinal,
          isMajor,
        };
      }),
    [],
  );

  const handleCopy = async (value: string, target: 'code' | 'secret' | 'prev' | 'next') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget((cur) => (cur === target ? null : cur)), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const progressRatio = trace ? trace.progressRatio : 0;
  const dashOffset = DIAL_CIRCUMFERENCE * progressRatio;
  const isExpiring = trace ? trace.remainingSec <= 5 : false;
  const arcColor = isFrozen || isExpiring ? 'var(--color-accent)' : 'var(--color-cool)';
  const validSecret = isValidBase32(config.secret);

  return (
    <aside
      id="chronometer"
      aria-label="Live TOTP Chronometer"
      className="console-panel flex flex-col gap-5 p-5 sm:p-6 lg:sticky lg:top-[68px]"
    >
      {/* Top identity strip */}
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
        <span className="truncate font-medium text-[var(--color-ink-2)]">
          {config.issuer || 'TOTP Lab'}
          <span className="mx-1.5 text-[var(--color-rule-2)]">/</span>
          <span className="measured font-normal text-[var(--color-muted)]">
            {config.accountName || 'alex@acme.dev'}
          </span>
        </span>
        <span className="measured shrink-0 text-[var(--color-muted)]">
          {config.digits} digits, {config.period}s
        </span>
      </div>

      {/* Chronometer Dial */}
      <div className="flex flex-col items-center">
        <div className="relative h-[208px] w-[208px] rounded-full border border-[var(--color-rule)] bg-[var(--color-btn-secondary)] shadow-[var(--shadow-btn-secondary)]">
          <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
            {ticks.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.isCardinal ? 'var(--color-ink-2)' : 'var(--color-rule-2)'}
                strokeWidth={t.isCardinal ? '1.35' : t.isMajor ? '1.05' : '0.75'}
                opacity={t.isMajor ? 1 : 0.6}
              />
            ))}
            <circle
              cx="120"
              cy="120"
              r={DIAL_RADIUS}
              fill="none"
              stroke="var(--color-well)"
              strokeWidth="3.5"
            />
            <circle
              cx="120"
              cy="120"
              r="83"
              fill="none"
              stroke="var(--color-rule)"
              strokeWidth="0.75"
              opacity="0.65"
            />
            <circle
              cx="120"
              cy="120"
              r={DIAL_RADIUS}
              fill="none"
              stroke={arcColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={DIAL_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 120 120)"
              className="dial-arc"
            />
          </svg>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              onClick={() => trace && handleCopy(trace.code, 'code')}
              disabled={!trace}
              title="Click to copy code"
              aria-label="Copy current TOTP code"
              className="pointer-events-auto flex h-[138px] w-[138px] cursor-pointer flex-col items-center justify-center rounded-full text-center transition-[background-color,transform] duration-[120ms] ease-out hover:bg-[var(--color-well)]/75 active:scale-[0.97]"
            >
              <span
                className={`measured font-medium tracking-[0.03em] text-[var(--color-ink)] ${
                  config.digits === 8 ? 'text-[21px]' : 'text-[29px]'
                }`}
              >
                {trace ? formatCodeWithGap(trace.code) : '------'}
              </span>
              <span
                key={copiedTarget === 'code' ? 'copied' : 'live'}
                className="emil-badge-morph measured mt-1.5 text-xs font-medium"
                style={{
                  color: copiedTarget === 'code' ? 'var(--color-ok)' : arcColor,
                }}
              >
                {copiedTarget === 'code'
                  ? 'Copied'
                  : trace
                    ? `${trace.remainingSec}s${isFrozen ? ' (frozen)' : ' left'}`
                    : '--'}
              </span>
            </button>
          </div>
        </div>

        {/* Transport and drift controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={onToggleFreeze}
            aria-pressed={isFrozen}
            className={`console-btn console-btn-sm ${
              isFrozen ? 'console-btn-primary' : 'console-btn-secondary'
            }`}
          >
            <HugeiconsIcon
              icon={isFrozen ? PlayIcon : PauseIcon}
              size={12}
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <span>{isFrozen ? 'Resume' : 'Freeze'}</span>
          </button>

          <button
            type="button"
            onClick={onRegenerateSecret}
            className="console-btn console-btn-secondary console-btn-sm"
          >
            <HugeiconsIcon icon={RefreshIcon} size={12} strokeWidth={1.9} aria-hidden="true" />
            <span>New secret</span>
          </button>

          <div
            role="group"
            aria-label="Clock offset adjustment"
            className="console-btn-group divide-x divide-[var(--color-rule)]"
          >
            <button
              type="button"
              onClick={() => onAdjustOffset(-config.period)}
              className="console-btn-group-seg measured text-[var(--color-muted)]"
            >
              -{config.period}s
            </button>
            <button
              type="button"
              onClick={() => onAdjustOffset(null)}
              title="Reset clock offset"
              className={`console-btn-group-seg measured font-medium ${
                timeOffsetSec === 0
                  ? 'text-[var(--color-ink)]'
                  : 'text-[var(--color-accent)]'
              }`}
            >
              {timeOffsetSec === 0
                ? '0s'
                : `${timeOffsetSec > 0 ? '+' : ''}${timeOffsetSec}s`}
            </button>
            <button
              type="button"
              onClick={() => onAdjustOffset(config.period)}
              className="console-btn-group-seg measured text-[var(--color-muted)]"
            >
              +{config.period}s
            </button>
          </div>
        </div>

        {/* Synchronized bucket strip (T-1 | T | T+1) */}
        <div className="mt-4 grid w-full grid-cols-3 divide-x divide-[var(--color-rule)] overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)]">
          <button
            type="button"
            onClick={() => adjacentCodes && handleCopy(adjacentCodes.prev, 'prev')}
            disabled={!adjacentCodes}
            title="Copy previous window code"
            className="cursor-pointer px-2 py-2 text-center transition-colors hover:bg-[var(--color-paper-3)]"
          >
            <div className="text-[11px] text-[var(--color-muted)]">
              {copiedTarget === 'prev' ? 'Copied' : 'Previous'}
            </div>
            <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink-2)]">
              {adjacentCodes ? adjacentCodes.prev : '------'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => trace && handleCopy(trace.code, 'code')}
            disabled={!trace}
            title="Copy current window code"
            className="cursor-pointer bg-[var(--color-cool-soft)] px-2 py-2 text-center transition-colors"
          >
            <div className="text-[11px] font-medium text-[var(--color-cool)]">
              {copiedTarget === 'code' ? 'Copied' : 'Current'}
            </div>
            <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink)]">
              {trace ? trace.code : '------'}
            </div>
          </button>
          <button
            type="button"
            onClick={() => adjacentCodes && handleCopy(adjacentCodes.next, 'next')}
            disabled={!adjacentCodes}
            title="Copy next window code"
            className="cursor-pointer px-2 py-2 text-center transition-colors hover:bg-[var(--color-paper-3)]"
          >
            <div className="text-[11px] text-[var(--color-muted)]">
              {copiedTarget === 'next' ? 'Copied' : 'Next'}
            </div>
            <div className="measured mt-0.5 text-xs font-medium text-[var(--color-ink-2)]">
              {adjacentCodes ? adjacentCodes.next : '------'}
            </div>
          </button>
        </div>
      </div>

      {/* Specification rows */}
      <div className="border-t border-[var(--color-rule)] text-sm">
        <div className="border-b border-[var(--color-rule)] py-3">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="caliber-secret-input"
              className="text-xs font-medium text-[var(--color-muted)]"
            >
              Shared secret (Base32)
            </label>
            <button
              type="button"
              onClick={() => handleCopy(formatBase32Groups(config.secret), 'secret')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--color-cool)] hover:underline"
            >
              <HugeiconsIcon
                icon={copiedTarget === 'secret' ? Tick01Icon : Copy01Icon}
                size={12}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span>{copiedTarget === 'secret' ? 'Copied' : 'Copy key'}</span>
            </button>
          </div>
          <input
            id="caliber-secret-input"
            name="totp-secret"
            type="text"
            value={config.secret}
            onChange={(e) => onUpdateConfig({ secret: e.target.value })}
            spellCheck={false}
            autoComplete="off"
            className={`console-input measured w-full px-3 py-2 text-xs ${
              validSecret ? '' : 'border-[var(--color-bad)]'
            }`}
          />
          {secretError && (
            <p className="mt-1.5 text-xs text-[var(--color-bad)]" role="alert">
              {secretError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-b border-[var(--color-rule)] py-2.5">
          <span className="text-xs font-medium text-[var(--color-muted)]">Time counter</span>
          <span className="measured text-xs font-medium text-[var(--color-ink)]">
            {trace ? trace.counter : '--'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] py-2">
          <span className="text-xs font-medium text-[var(--color-muted)]">Algorithm</span>
          <AnimatedSwitcher<TotpAlgorithm>
            size="sm"
            value={config.algorithm}
            onChange={(alg) => onUpdateConfig({ algorithm: alg })}
            items={[
              { value: 'SHA-1', label: 'SHA-1' },
              { value: 'SHA-256', label: 'SHA-256' },
              { value: 'SHA-512', label: 'SHA-512' },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] py-2">
          <span className="text-xs font-medium text-[var(--color-muted)]">Digits</span>
          <AnimatedSwitcher<'6' | '8'>
            size="sm"
            value={String(config.digits) as '6' | '8'}
            onChange={(d) => onUpdateConfig({ digits: Number(d) as TotpDigits })}
            items={[
              { value: '6', label: '6 digits' },
              { value: '8', label: '8 digits' },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-[var(--color-rule)] py-2">
          <span className="text-xs font-medium text-[var(--color-muted)]">Time step</span>
          <AnimatedSwitcher<'15' | '30' | '60'>
            size="sm"
            value={String(config.period) as '15' | '30' | '60'}
            onChange={(p) => onUpdateConfig({ period: Number(p) })}
            items={[
              { value: '15', label: '15s' },
              { value: '30', label: '30s' },
              { value: '60', label: '60s' },
            ]}
          />
        </div>

        <div className="pt-2.5">
          <button
            type="button"
            onClick={() => setShowIdentity((v) => !v)}
            aria-expanded={showIdentity}
            className="flex w-full cursor-pointer items-center justify-between py-1 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            <span>Provisioning labels</span>
            <HugeiconsIcon
              icon={showIdentity ? ArrowUp01Icon : ArrowDown01Icon}
              size={14}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {showIdentity && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="caliber-issuer"
                      className="mb-1 block text-xs text-[var(--color-muted)]"
                    >
                      Issuer
                    </label>
                    <input
                      id="caliber-issuer"
                      name="issuer"
                      type="text"
                      value={config.issuer}
                      onChange={(e) => onUpdateConfig({ issuer: e.target.value })}
                      autoComplete="off"
                      className="console-input w-full px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="caliber-account"
                      className="mb-1 block text-xs text-[var(--color-muted)]"
                    >
                      Account
                    </label>
                    <input
                      id="caliber-account"
                      name="account"
                      type="text"
                      value={config.accountName}
                      onChange={(e) => onUpdateConfig({ accountName: e.target.value })}
                      spellCheck={false}
                      autoComplete="off"
                      className="console-input measured w-full px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}

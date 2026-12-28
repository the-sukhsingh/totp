import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlertCircleIcon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Copy01Icon,
  QrCodeIcon,
  RotateLeft01Icon,
  Tick01Icon,
} from '@hugeicons/core-free-icons';
import AnimatedSwitcher from '@/components/designs/resumely-animated-switcher';
import { formatBase32Groups, generateRandomSecret } from '../lib/base32';
import {
  clearDemoState,
  loadDemoState,
  saveDemoState,
  type DemoAccountState,
} from '../lib/storage';
import { buildOtpAuthUri, computeTotpTrace, verifyTotpCode } from '../lib/totp';
import { OtpPinInput } from './OtpPinInput';
import { QrCodeSvg } from './QrCodeSvg';

interface VerifierPaneProps {
  heroSecret: string;
}

export function VerifierPane({ heroSecret }: VerifierPaneProps) {
  const [demo, setDemo] = useState<DemoAccountState>(() => loadDemoState(heroSecret));
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'warn';
    message: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [showQrWhenEnrolled, setShowQrWhenEnrolled] = useState(false);
  const [showVirtualPhone, setShowVirtualPhone] = useState(false);
  const [previewCodes, setPreviewCodes] = useState<{
    prev: string;
    curr: string;
    next: string;
  } | null>(null);

  useEffect(() => {
    saveDemoState(demo);
  }, [demo]);

  useEffect(() => {
    let active = true;
    const refreshPreview = async () => {
      try {
        const now = Date.now();
        const cfg = {
          secret: demo.secret,
          algorithm: 'SHA-1' as const,
          digits: 6 as const,
          period: 30,
          issuer: 'TOTP Lab Demo',
          accountName: demo.email,
        };
        const [p, c, n] = await Promise.all([
          computeTotpTrace(cfg, now - 30000),
          computeTotpTrace(cfg, now),
          computeTotpTrace(cfg, now + 30000),
        ]);
        if (active) {
          setPreviewCodes({ prev: p.code, curr: c.code, next: n.code });
        }
      } catch {
        // Ignore transient decode error
      }
    };

    refreshPreview();
    const timer = window.setInterval(refreshPreview, 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [demo.secret, demo.email]);

  const otpUri = buildOtpAuthUri({
    secret: demo.secret,
    algorithm: 'SHA-1',
    digits: 6,
    period: 30,
    issuer: 'TOTP Lab Demo',
    accountName: demo.email,
  });

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(formatBase32Groups(demo.secret));
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await verifyTotpCode({
      secret: demo.secret,
      token: codeInput,
      algorithm: 'SHA-1',
      digits: 6,
      period: 30,
      window: demo.skewTolerance,
      lastAcceptedCounter: demo.replayProtection ? demo.lastAcceptedCounter : null,
    });

    if (result.reason === 'invalid_format') {
      setFeedback({
        type: 'warn',
        message: 'Enter a 6-digit numeric code (for example, 482917).',
      });
      return;
    }

    const appendLog = (
      prev: DemoAccountState,
      status: DemoAccountState['verificationLog'][number]['status'],
      detail: string,
    ): DemoAccountState['verificationLog'] =>
      [
        {
          id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          timestamp: Date.now(),
          code: codeInput.trim(),
          status,
          detail,
        },
        ...prev.verificationLog,
      ].slice(0, 5);

    if (result.valid) {
      const skewNote =
        result.deltaSteps === 0
          ? 'exact window'
          : `skew ${result.deltaSteps! > 0 ? '+1' : '-1'} step`;
      setDemo((prev) => ({
        ...prev,
        enrolled: true,
        lastAcceptedCounter: result.matchedCounter,
        verificationLog: appendLog(
          prev,
          'accepted',
          prev.enrolled ? `Login verified (${skewNote})` : `2FA activated (${skewNote})`,
        ),
      }));
      setFeedback({
        type: 'success',
        message: demo.enrolled
          ? `Login verified (${skewNote}). Counter ${result.matchedCounter} recorded.`
          : `2FA enrolled (${skewNote}). Test login or replay behavior next.`,
      });
      setCodeInput('');
      return;
    }

    if (result.reason === 'replay') {
      setDemo((prev) => ({
        ...prev,
        verificationLog: appendLog(
          prev,
          'rejected_replay',
          `Replay blocked (T=${result.matchedCounter})`,
        ),
      }));
      setFeedback({
        type: 'error',
        message: `Replay blocked: counter ${result.matchedCounter} was already consumed. Wait for the next 30s bucket.`,
      });
      return;
    }

    setDemo((prev) => ({
      ...prev,
      verificationLog: appendLog(
        prev,
        'rejected_code',
        `Rejected (window ±${prev.skewTolerance})`,
      ),
    }));
    setFeedback({
      type: 'error',
      message: `Code rejected. Check your authenticator clock or skew window (±${demo.skewTolerance}).`,
    });
  };

  const handleReset = () => {
    clearDemoState();
    setDemo({
      enrolled: false,
      email: 'alex@acme.dev',
      secret: generateRandomSecret(20),
      lastAcceptedCounter: null,
      skewTolerance: 1,
      replayProtection: true,
      verificationLog: [],
    });
    setCodeInput('');
    setFeedback(null);
    setShowQrWhenEnrolled(false);
  };

  return (
    <section
      id="verifier"
      aria-label="2FA Enrollment and Login Verifier"
      className="console-panel p-5 sm:p-6"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-rule)] pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--color-ink)]">
            {demo.enrolled ? '2FA login verifier' : 'Enroll and verify 2FA'}
          </h2>
          <span className="measured text-xs text-[var(--color-muted)]">{demo.email}</span>
          <span
            className="rounded border px-2 py-0.5 text-xs font-medium"
            style={{
              borderColor: demo.enrolled ? 'var(--color-ok)' : 'var(--color-rule)',
              color: demo.enrolled ? 'var(--color-ok)' : 'var(--color-muted)',
              backgroundColor: demo.enrolled ? 'var(--color-ok-soft)' : 'var(--color-paper-3)',
            }}
          >
            {demo.enrolled ? 'Enrolled' : 'Pending setup'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="console-btn console-btn-secondary"
        >
          <HugeiconsIcon icon={RotateLeft01Icon} size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>Reset demo</span>
        </button>
      </div>

      {/* Main grid */}
      <div className="mt-5 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)_228px] md:items-start">
        {!demo.enrolled || showQrWhenEnrolled ? (
          <div className="flex flex-col items-start gap-2.5">
            <QrCodeSvg value={otpUri} size={128} />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyKey}
                className="console-btn console-btn-secondary console-btn-sm"
              >
                <HugeiconsIcon
                  icon={copiedKey ? Tick01Icon : Copy01Icon}
                  size={12}
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <span>{copiedKey ? 'Copied' : 'Copy key'}</span>
              </button>
              {demo.enrolled && (
                <button
                  type="button"
                  onClick={() => setShowQrWhenEnrolled(false)}
                  className="cursor-pointer text-xs text-[var(--color-muted)] underline underline-offset-4 hover:text-[var(--color-ink)]"
                >
                  Hide QR
                </button>
              )}
            </div>
            {!demo.enrolled && demo.secret !== heroSecret && (
              <button
                type="button"
                onClick={() =>
                  setDemo((prev) => ({
                    ...prev,
                    secret: heroSecret,
                    lastAcceptedCounter: null,
                  }))
                }
                className="cursor-pointer whitespace-nowrap text-left text-xs text-[var(--color-cool)] hover:underline"
              >
                Sync secret
              </button>
            )}
          </div>
        ) : (
          <div className="flex w-full flex-col justify-between rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)] p-3.5 md:w-[144px]">
            <div className="text-xs font-medium text-[var(--color-ok)]">Password verified</div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
              Submit a live token or test a replay attack.
            </p>
            <button
              type="button"
              onClick={() => setShowQrWhenEnrolled(true)}
              className="console-btn console-btn-secondary console-btn-sm mt-3"
            >
              <HugeiconsIcon icon={QrCodeIcon} size={13} strokeWidth={1.9} aria-hidden="true" />
              <span>Show QR</span>
            </button>
          </div>
        )}

        {/* Verification Form & Virtual Phone Helper */}
        <div className="min-w-0">
          <form onSubmit={handleVerify} className="space-y-3">
            <label
              htmlFor="verifier-code-input"
              className="block text-xs font-medium text-[var(--color-muted)]"
            >
              {demo.enrolled
                ? 'Enter 6-digit login code'
                : 'Scan QR in your app, then enter 6-digit code to activate'}
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <OtpPinInput
                id="verifier-code-input"
                value={codeInput}
                onChange={setCodeInput}
                ariaLabel="6-digit authenticator verification code"
              />
              <button
                type="submit"
                className="console-btn console-btn-primary console-btn-lg shrink-0"
              >
                {demo.enrolled ? 'Verify login' : 'Activate 2FA'}
              </button>
            </div>
          </form>

          {/* Virtual phone helper */}
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowVirtualPhone((v) => !v)}
              className="cursor-pointer text-xs text-[var(--color-muted)] underline decoration-[var(--color-rule-2)] underline-offset-4 transition-colors hover:text-[var(--color-accent)]"
            >
              {showVirtualPhone
                ? 'Hide virtual phone codes'
                : 'No phone handy? Fill from virtual authenticator'}
            </button>

            <AnimatePresence initial={false}>
              {showVirtualPhone && previewCodes && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      { label: '-30s', code: previewCodes.prev },
                      { label: 'Now', code: previewCodes.curr },
                      { label: '+30s', code: previewCodes.next },
                    ].map((chip, idx) => (
                      <motion.button
                        key={chip.label}
                        type="button"
                        onClick={() => setCodeInput(chip.code)}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.16,
                          delay: idx * 0.035,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                        className="console-btn console-btn-secondary console-btn-sm"
                      >
                        <span className="text-[var(--color-muted)]">{chip.label}</span>
                        <span className="measured text-[var(--color-ink)]">{chip.code}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div aria-live="polite" className="mt-3">
            <AnimatePresence mode="popLayout">
              {feedback && (
                <motion.div
                  key={`${feedback.type}:${feedback.message}`}
                  initial={{ opacity: 0, scale: 0.96, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -2 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="flex items-start gap-2 rounded-[var(--radius-pill)] border p-3 text-xs"
                  style={{
                    borderColor:
                      feedback.type === 'success'
                        ? 'var(--color-ok)'
                        : feedback.type === 'warn'
                          ? 'var(--color-accent)'
                          : 'var(--color-bad)',
                    backgroundColor:
                      feedback.type === 'success'
                        ? 'var(--color-ok-soft)'
                        : feedback.type === 'warn'
                          ? 'var(--color-accent-soft)'
                          : 'var(--color-bad-soft)',
                    color: 'var(--color-ink)',
                  }}
                >
                  <HugeiconsIcon
                    icon={
                      feedback.type === 'success'
                        ? CheckmarkCircle02Icon
                        : feedback.type === 'warn'
                          ? AlertCircleIcon
                          : CancelCircleIcon
                    }
                    size={15}
                    strokeWidth={1.8}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{feedback.message}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Policy Spec Column */}
        <div className="border-t border-[var(--color-rule)] pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
          <div className="text-xs font-medium text-[var(--color-ink)]">Server policies</div>

          <div className="mt-3 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--color-muted)]">Clock skew</span>
              <AnimatedSwitcher<'1' | '0'>
                size="sm"
                value={String(demo.skewTolerance) as '1' | '0'}
                onChange={(v) =>
                  setDemo((prev) => ({ ...prev, skewTolerance: Number(v) as 0 | 1 }))
                }
                items={[
                  { value: '1', label: '±1 step' },
                  { value: '0', label: 'Strict' },
                ]}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--color-muted)]">Replay guard</span>
              <AnimatedSwitcher<'on' | 'off'>
                size="sm"
                value={demo.replayProtection ? 'on' : 'off'}
                onChange={(v) =>
                  setDemo((prev) => ({ ...prev, replayProtection: v === 'on' }))
                }
                items={[
                  { value: 'on', label: 'On' },
                  { value: 'off', label: 'Off' },
                ]}
              />
            </div>
          </div>

          <div className="mt-4 border-t border-[var(--color-rule)] pt-3">
            <div className="text-xs font-medium text-[var(--color-muted)]">Recent attempts</div>
            {demo.verificationLog.length === 0 ? (
              <p className="mt-1.5 text-xs text-[var(--color-muted)]">No attempts yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                <AnimatePresence initial={false}>
                  {demo.verificationLog.map((entry) => (
                    <motion.li
                      key={entry.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span
                        className="measured truncate text-[var(--color-ink-2)]"
                        title={entry.detail}
                      >
                        {entry.code}
                      </span>
                      <span
                        className="shrink-0 font-medium"
                        style={{
                          color:
                            entry.status === 'accepted' ? 'var(--color-ok)' : 'var(--color-bad)',
                        }}
                      >
                        {entry.status === 'accepted'
                          ? 'Accepted'
                          : entry.status === 'rejected_replay'
                            ? 'Replay'
                            : 'Denied'}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

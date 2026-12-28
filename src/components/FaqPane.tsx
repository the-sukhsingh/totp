import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';

const FAQ_ITEMS: Array<{ question: string; answer: string }> = [
  {
    question: 'How does TOTP compute a 6-digit code from a shared secret?',
    answer:
      'Both your authenticator app and the server divide Unix seconds by the step interval (usually 30s) to get counter T, compute HMAC(secret, T), extract a 31-bit integer via dynamic truncation, and take that integer modulo 1,000,000.',
  },
  {
    question: 'What is the difference between HOTP (RFC 4226) and TOTP (RFC 6238)?',
    answer:
      'HOTP advances an explicit event counter stored on both sides after each verification. TOTP replaces that stored counter with an integer derived from synchronized wall-clock Unix time so client and server stay aligned without talking first.',
  },
  {
    question: 'How does dynamic truncation work in RFC 6238?',
    answer:
      'The low 4 bits of the final HMAC byte choose a byte offset between 0 and 15. Four contiguous bytes starting at that offset are read, and the highest bit is masked with 0x7F so the resulting 31-bit integer is always non-negative across architectures.',
  },
  {
    question: 'Why do servers allow a ±1 step clock skew window?',
    answer:
      'User device clocks can drift or codes can be typed right across a 30-second boundary. Accepting T - 1, T, and T + 1 prevents false lockouts from minor clock drift while keeping validity brief.',
  },
  {
    question: 'What stops an attacker from reusing an intercepted TOTP code?',
    answer:
      'Replay protection stores the counter T of the last accepted login. Any subsequent login attempt using that same code (or any older counter step) is rejected immediately even before the 30-second window expires.',
  },
  {
    question: 'Do secrets or QR codes in TOTP Lab leave my browser?',
    answer:
      'No. All Base32 decoding, HMAC digests, QR code SVG rendering, and 2FA verification run locally through the browser Web Crypto API (crypto.subtle) with no backend requests.',
  },
];

export function FaqPane() {
  return (
    <section
      id="faq"
      aria-label="TOTP Reference Questions"
      className="console-panel p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-rule)] pb-3.5">
        <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--color-ink)]">
          Common TOTP questions
        </h2>
        <span className="text-xs text-[var(--color-muted)]">RFC 6238 and RFC 4226 notes</span>
      </div>

      <div className="divide-y divide-[var(--color-rule)]">
        {FAQ_ITEMS.map((item) => (
          <details key={item.question} className="group py-3 first:pt-3.5 last:pb-0.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-[var(--color-ink)] transition-colors hover:text-[var(--color-cool)] [&::-webkit-details-marker]:hidden">
              <h3 className="max-w-none text-sm font-medium leading-snug text-inherit">
                {item.question}
              </h3>
              <HugeiconsIcon
                icon={ArrowDown01Icon}
                size={15}
                strokeWidth={1.8}
                aria-hidden="true"
                className="shrink-0 text-[var(--color-muted)] transition-transform duration-[180ms] ease-out group-open:rotate-180"
              />
            </summary>
            <p className="emil-enter mt-2 max-w-[72ch] text-xs leading-relaxed text-[var(--color-ink-2)] sm:text-sm">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

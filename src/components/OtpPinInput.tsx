import { useRef } from 'react';

interface OtpPinInputProps {
  id?: string;
  value: string;
  length?: number;
  onChange: (next: string) => void;
  ariaLabel?: string;
}

/**
 * Unified 6-cell segmented OTP input supporting typing, backspace, arrow navigation, and paste.
 */
export function OtpPinInput({
  id,
  value,
  length = 6,
  onChange,
  ariaLabel = '6-digit verification code',
}: OtpPinInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  const focusIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const updateDigit = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const nextArr = [...digits];
      nextArr[idx] = '';
      onChange(nextArr.join('').slice(0, length));
      return;
    }

    if (cleaned.length > 1) {
      const nextArr = [...digits];
      for (let offset = 0; offset < cleaned.length && idx + offset < length; offset++) {
        nextArr[idx + offset] = cleaned[offset];
      }
      onChange(nextArr.join('').slice(0, length));
      focusIndex(Math.min(length - 1, idx + cleaned.length));
      return;
    }

    const nextArr = [...digits];
    nextArr[idx] = cleaned;
    onChange(nextArr.join(''));
    if (idx < length - 1) {
      focusIndex(idx + 1);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[idx]) {
        e.preventDefault();
        const nextArr = [...digits];
        nextArr[idx] = '';
        onChange(nextArr.join(''));
      } else if (idx > 0) {
        e.preventDefault();
        const nextArr = [...digits];
        nextArr[idx - 1] = '';
        onChange(nextArr.join(''));
        focusIndex(idx - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusIndex(idx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusIndex(idx + 1);
    }
  };

  const handlePaste = (idx: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    const startIdx = text.length >= length ? 0 : idx;
    const nextArr = [...digits];
    for (let i = 0; i < text.length && startIdx + i < length; i++) {
      nextArr[startIdx + i] = text[i];
    }
    onChange(nextArr.join('').slice(0, length));
    focusIndex(Math.min(length - 1, startIdx + text.length - 1));
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="console-input inline-flex h-10 w-fit items-center divide-x divide-[var(--color-rule)] overflow-hidden"
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          id={idx === 0 ? id : undefined}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          spellCheck={false}
          maxLength={6}
          placeholder="0"
          aria-label={`Digit ${idx + 1} of ${length}`}
          value={digit}
          onChange={(e) => updateDigit(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={(e) => handlePaste(idx, e)}
          onFocus={(e) => e.currentTarget.select()}
          className="measured h-full w-9 bg-transparent text-center text-base font-medium text-[var(--color-ink)] placeholder:text-[var(--color-muted)]/45 focus:outline-none sm:w-10"
        />
      ))}
    </div>
  );
}

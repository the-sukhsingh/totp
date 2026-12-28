import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
}

/**
 * Renders a monochrome SVG QR code mounted on an alabaster plate for scanner legibility.
 */
export function QrCodeSvg({ value, size = 128, className = '' }: QrCodeSvgProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, {
      type: 'svg',
      margin: 1,
      width: size,
      color: {
        dark: '#14171D',
        light: '#00000000',
      },
    })
      .then((svg) => {
        if (!cancelled) {
          setSvgMarkup(svg);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to render QR code');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (error) {
    return (
      <div
        className={`flex items-center justify-center rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-3)] p-3 text-xs text-[var(--color-bad)] ${className}`}
        style={{ width: size + 12, height: size + 12 }}
      >
        {error}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-qr-plate)] p-1.5 ${className}`}
      style={{ width: size + 12, height: size + 12 }}
      aria-label="Scannable otpauth QR code"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

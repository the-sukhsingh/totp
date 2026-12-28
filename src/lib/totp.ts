import { base32Decode, normalizeBase32 } from './base32';

export type TotpAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-512';
export type TotpDigits = 6 | 8;

export interface TotpConfig {
  secret: string;
  algorithm: TotpAlgorithm;
  digits: TotpDigits;
  period: number;
  t0?: number;
  issuer: string;
  accountName: string;
}

export interface TotpTrace {
  timestampSec: number;
  t0: number;
  period: number;
  counter: number;
  counterBytes: Uint8Array;
  remainingSec: number;
  progressRatio: number;
  secretBytes: Uint8Array;
  hmacBytes: Uint8Array;
  offset: number;
  truncatedBytes: Uint8Array;
  binaryCode: number;
  code: string;
  otpAuthUri: string;
}

export interface VerifyResult {
  valid: boolean;
  reason: 'valid' | 'invalid_format' | 'invalid_code' | 'replay';
  matchedCounter: number | null;
  deltaSteps: number | null;
  expectedCode: string;
}

const URI_ALGORITHM_MAP: Record<TotpAlgorithm, string> = {
  'SHA-1': 'SHA1',
  'SHA-256': 'SHA256',
  'SHA-512': 'SHA512',
};

/**
 * Builds an otpauth:// URI compatible with Google Authenticator, 1Password, and Authy.
 */
export function buildOtpAuthUri(config: TotpConfig): string {
  const issuer = config.issuer.trim() || 'TOTP Lab';
  const account = config.accountName.trim() || 'demo@example.com';
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(account)}`;

  const params = new URLSearchParams({
    secret: normalizeBase32(config.secret),
    issuer,
    algorithm: URI_ALGORITHM_MAP[config.algorithm],
    digits: String(config.digits),
    period: String(config.period),
  });

  return `otpauth://totp/${label}?${params.toString()}`;
}

/**
 * Encodes an integer counter into an 8-byte big-endian buffer per RFC 4226.
 */
export function counterToBytes(counter: number): Uint8Array {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  const high = Math.floor(counter / 0x100000000);
  const low = counter >>> 0;
  view.setUint32(0, high, false);
  view.setUint32(4, low, false);
  return new Uint8Array(buffer);
}

/**
 * Computes HMAC digest using the browser/WebCrypto SubtleCrypto API.
 */
async function computeHmac(
  algorithm: TotpAlgorithm,
  keyBytes: Uint8Array,
  messageBytes: Uint8Array,
): Promise<Uint8Array> {
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    keyBytes.buffer.slice(keyBytes.byteOffset, keyBytes.byteOffset + keyBytes.byteLength) as ArrayBuffer,
    { name: 'HMAC', hash: { name: algorithm } },
    false,
    ['sign'],
  );

  const signature = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    messageBytes.buffer.slice(
      messageBytes.byteOffset,
      messageBytes.byteOffset + messageBytes.byteLength,
    ) as ArrayBuffer,
  );

  return new Uint8Array(signature);
}

/**
 * Computes a TOTP code and full RFC 6238 intermediate trace from raw secret bytes.
 */
export async function computeTotpTraceFromBytes(params: {
  secretBytes: Uint8Array;
  algorithm: TotpAlgorithm;
  digits: TotpDigits;
  period: number;
  t0?: number;
  timestampMs?: number;
  otpAuthUri?: string;
}): Promise<TotpTrace> {
  const period = Math.max(1, Math.floor(params.period));
  const t0 = params.t0 ?? 0;
  const nowMs = params.timestampMs ?? Date.now();
  const timestampSec = Math.floor(nowMs / 1000);
  const counter = Math.floor((timestampSec - t0) / period);
  const counterBytes = counterToBytes(counter);

  const elapsedInPeriod = (((timestampSec - t0) % period) + period) % period;
  const remainingSec = period - elapsedInPeriod;
  const exactElapsedMs = (((nowMs / 1000 - t0) % period) + period) % period;
  const progressRatio = Math.min(1, Math.max(0, exactElapsedMs / period));

  const hmacBytes = await computeHmac(params.algorithm, params.secretBytes, counterBytes);
  const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
  const truncatedBytes = hmacBytes.slice(offset, offset + 4);

  const binaryCode =
    ((truncatedBytes[0] & 0x7f) << 24) |
    ((truncatedBytes[1] & 0xff) << 16) |
    ((truncatedBytes[2] & 0xff) << 8) |
    (truncatedBytes[3] & 0xff);

  const modulo = 10 ** params.digits;
  const code = String(binaryCode % modulo).padStart(params.digits, '0');

  return {
    timestampSec,
    t0,
    period,
    counter,
    counterBytes,
    remainingSec,
    progressRatio,
    secretBytes: params.secretBytes,
    hmacBytes,
    offset,
    truncatedBytes,
    binaryCode,
    code,
    otpAuthUri: params.otpAuthUri ?? '',
  };
}

/**
 * Computes a TOTP code and full RFC 6238 trace from a Base32 configuration.
 */
export async function computeTotpTrace(
  config: TotpConfig,
  timestampMs?: number,
): Promise<TotpTrace> {
  const secretBytes = base32Decode(config.secret);
  return computeTotpTraceFromBytes({
    secretBytes,
    algorithm: config.algorithm,
    digits: config.digits,
    period: config.period,
    t0: config.t0 ?? 0,
    timestampMs,
    otpAuthUri: buildOtpAuthUri(config),
  });
}

/**
 * Verifies a user-submitted TOTP token against the current window and optional clock-skew window.
 */
export async function verifyTotpCode(params: {
  secret: string;
  token: string;
  algorithm: TotpAlgorithm;
  digits: TotpDigits;
  period: number;
  window: number;
  timestampMs?: number;
  lastAcceptedCounter?: number | null;
}): Promise<VerifyResult> {
  const cleanedToken = params.token.replace(/\s+/g, '');
  const nowMs = params.timestampMs ?? Date.now();
  const secretBytes = base32Decode(params.secret);

  const currentTrace = await computeTotpTraceFromBytes({
    secretBytes,
    algorithm: params.algorithm,
    digits: params.digits,
    period: params.period,
    timestampMs: nowMs,
  });

  const tokenRegex = new RegExp(`^\\d{${params.digits}}$`);
  if (!tokenRegex.test(cleanedToken)) {
    return {
      valid: false,
      reason: 'invalid_format',
      matchedCounter: null,
      deltaSteps: null,
      expectedCode: currentTrace.code,
    };
  }

  for (let delta = 0; delta <= params.window; delta++) {
    const offsets = delta === 0 ? [0] : [-delta, delta];
    for (const stepOffset of offsets) {
      const checkMs = nowMs + stepOffset * params.period * 1000;
      const trace = await computeTotpTraceFromBytes({
        secretBytes,
        algorithm: params.algorithm,
        digits: params.digits,
        period: params.period,
        timestampMs: checkMs,
      });

      if (trace.code === cleanedToken) {
        if (
          params.lastAcceptedCounter !== undefined &&
          params.lastAcceptedCounter !== null &&
          trace.counter <= params.lastAcceptedCounter
        ) {
          return {
            valid: false,
            reason: 'replay',
            matchedCounter: trace.counter,
            deltaSteps: stepOffset,
            expectedCode: currentTrace.code,
          };
        }

        return {
          valid: true,
          reason: 'valid',
          matchedCounter: trace.counter,
          deltaSteps: stepOffset,
          expectedCode: currentTrace.code,
        };
      }
    }
  }

  return {
    valid: false,
    reason: 'invalid_code',
    matchedCounter: null,
    deltaSteps: null,
    expectedCode: currentTrace.code,
  };
}

/**
 * Formats a byte array into space-separated uppercase hex octets.
 */
export function bytesToHex(bytes: Uint8Array): string[] {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0').toUpperCase());
}

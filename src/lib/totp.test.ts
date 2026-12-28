import { describe, expect, it } from 'vitest';
import { base32Decode, base32Encode } from './base32';
import { computeTotpTraceFromBytes, verifyTotpCode } from './totp';

/**
 * RFC 6238 Appendix B official test vectors.
 * Note: RFC 6238 uses 20-byte ASCII seed for SHA-1, 32-byte for SHA-256, 64-byte for SHA-512.
 */
const RFC_6238_SEED_SHA1 = new TextEncoder().encode('12345678901234567890');
const RFC_6238_SEED_SHA256 = new TextEncoder().encode(
  '12345678901234567890123456789012',
);
const RFC_6238_SEED_SHA512 = new TextEncoder().encode(
  '1234567890123456789012345678901234567890123456789012345678901234',
);

describe('Base32 RFC 4648 codec', () => {
  it('encodes and decodes known vectors cleanly', () => {
    const raw = new TextEncoder().encode('12345678901234567890');
    const encoded = base32Encode(raw);
    expect(encoded).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(base32Decode(encoded)).toEqual(raw);
  });

  it('ignores spaces, hyphens, lowercase, and padding when decoding', () => {
    const decoded = base32Decode('gezd-gnbv gy3t qojq====');
    expect(new TextDecoder().decode(decoded)).toBe('1234567890');
  });
});

describe('RFC 6238 Appendix B Test Vectors', () => {
  const vectors: Array<{
    timeSec: number;
    sha1: string;
    sha256: string;
    sha512: string;
  }> = [
    { timeSec: 59, sha1: '94287082', sha256: '46119246', sha512: '90693936' },
    { timeSec: 1111111109, sha1: '07081804', sha256: '68084774', sha512: '25091201' },
    { timeSec: 1111111111, sha1: '14050471', sha256: '67062674', sha512: '99943326' },
    { timeSec: 1234567890, sha1: '89005924', sha256: '91819424', sha512: '93441116' },
    { timeSec: 2000000000, sha1: '69279037', sha256: '90698825', sha512: '38618901' },
    { timeSec: 20000000000, sha1: '65353130', sha256: '77737706', sha512: '47863826' },
  ];

  for (const v of vectors) {
    it(`matches SHA-1, SHA-256, and SHA-512 at t=${v.timeSec}`, async () => {
      const t1 = await computeTotpTraceFromBytes({
        secretBytes: RFC_6238_SEED_SHA1,
        algorithm: 'SHA-1',
        digits: 8,
        period: 30,
        timestampMs: v.timeSec * 1000,
      });
      expect(t1.code).toBe(v.sha1);

      const t256 = await computeTotpTraceFromBytes({
        secretBytes: RFC_6238_SEED_SHA256,
        algorithm: 'SHA-256',
        digits: 8,
        period: 30,
        timestampMs: v.timeSec * 1000,
      });
      expect(t256.code).toBe(v.sha256);

      const t512 = await computeTotpTraceFromBytes({
        secretBytes: RFC_6238_SEED_SHA512,
        algorithm: 'SHA-512',
        digits: 8,
        period: 30,
        timestampMs: v.timeSec * 1000,
      });
      expect(t512.code).toBe(v.sha512);
    });
  }
});

describe('TOTP Verification: Clock Skew & Replay Protection', () => {
  const secret = base32Encode(RFC_6238_SEED_SHA1);

  it('accepts adjacent step when window=1 and rejects when window=0', async () => {
    const baseMs = 1700000000 * 1000;
    const prevTrace = await computeTotpTraceFromBytes({
      secretBytes: RFC_6238_SEED_SHA1,
      algorithm: 'SHA-1',
      digits: 6,
      period: 30,
      timestampMs: baseMs - 30000,
    });

    const strict = await verifyTotpCode({
      secret,
      token: prevTrace.code,
      algorithm: 'SHA-1',
      digits: 6,
      period: 30,
      window: 0,
      timestampMs: baseMs,
    });
    expect(strict.valid).toBe(false);
    expect(strict.reason).toBe('invalid_code');

    const tolerant = await verifyTotpCode({
      secret,
      token: prevTrace.code,
      algorithm: 'SHA-1',
      digits: 6,
      period: 30,
      window: 1,
      timestampMs: baseMs,
    });
    expect(tolerant.valid).toBe(true);
    expect(tolerant.deltaSteps).toBe(-1);
  });

  it('rejects replayed codes for the same or earlier counter', async () => {
    const baseMs = 1700000000 * 1000;
    const current = await computeTotpTraceFromBytes({
      secretBytes: RFC_6238_SEED_SHA1,
      algorithm: 'SHA-1',
      digits: 6,
      period: 30,
      timestampMs: baseMs,
    });

    const replay = await verifyTotpCode({
      secret,
      token: current.code,
      algorithm: 'SHA-1',
      digits: 6,
      period: 30,
      window: 1,
      timestampMs: baseMs,
      lastAcceptedCounter: current.counter,
    });

    expect(replay.valid).toBe(false);
    expect(replay.reason).toBe('replay');
  });
});

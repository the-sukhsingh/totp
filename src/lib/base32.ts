const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * Normalizes a Base32 string by removing whitespace, hyphens, and trailing padding.
 */
export function normalizeBase32(input: string): string {
  return input.toUpperCase().replace(/[\s-]+/g, '').replace(/=+$/, '');
}

/**
 * Checks whether a string contains only valid RFC 4648 Base32 characters.
 */
export function isValidBase32(input: string): boolean {
  const cleaned = normalizeBase32(input);
  if (cleaned.length === 0) return false;
  for (let i = 0; i < cleaned.length; i++) {
    if (!BASE32_ALPHABET.includes(cleaned[i])) {
      return false;
    }
  }
  return true;
}

/**
 * Encodes a byte array into an unpadded RFC 4648 Base32 string.
 */
export function base32Encode(bytes: Uint8Array): string {
  if (bytes.length === 0) return '';
  let bits = 0;
  let value = 0;
  let output = '';

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

/**
 * Decodes an RFC 4648 Base32 string into raw bytes.
 */
export function base32Decode(input: string): Uint8Array {
  const cleaned = normalizeBase32(input);
  if (cleaned.length === 0) {
    throw new Error('Secret cannot be empty.');
  }

  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) {
      throw new Error(`Invalid Base32 character "${cleaned[i]}". Use A-Z and 2-7.`);
    }
    value = (value << 5) | idx;
    bits += 5;

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return new Uint8Array(bytes);
}

/**
 * Generates a cryptographically random Base32 secret (20 bytes / 160 bits by default).
 */
export function generateRandomSecret(byteLength = 20): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return base32Encode(bytes);
}

/**
 * Formats a Base32 secret into readable 4-character groups.
 */
export function formatBase32Groups(secret: string): string {
  const cleaned = normalizeBase32(secret);
  return cleaned.replace(/(.{4})/g, '$1 ').trim();
}

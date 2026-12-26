import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const API_KEY_PREFIX = 'lf_live_';
const API_KEY_PATTERN = /^lf_live_([A-Za-z0-9_-]{12})\.([A-Za-z0-9_-]{43})$/;

export function generateApiKey(): { key: string; keyPrefix: string; keyHash: string } {
  const lookupId = randomBytes(9).toString('base64url');
  const secret = randomBytes(32).toString('base64url');
  const keyPrefix = `${API_KEY_PREFIX}${lookupId}`;
  const key = `${keyPrefix}.${secret}`;

  return {
    key,
    keyPrefix,
    keyHash: hashApiKey(key),
  };
}

export function hashApiKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

export function parseApiKey(key: string): { keyPrefix: string; keyHash: string } | null {
  if (!API_KEY_PATTERN.test(key)) {
    return null;
  }

  const separatorIndex = key.indexOf('.');
  const keyPrefix = key.slice(0, separatorIndex);

  return {
    keyPrefix,
    keyHash: hashApiKey(key),
  };
}

export function verifyApiKeyHash(expectedHash: string, actualHash: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(expectedHash) || !/^[a-f0-9]{64}$/.test(actualHash)) {
    return false;
  }

  return timingSafeEqual(Buffer.from(expectedHash, 'hex'), Buffer.from(actualHash, 'hex'));
}

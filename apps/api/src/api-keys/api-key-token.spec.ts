import { describe, expect, it } from '@jest/globals';
import { generateApiKey, hashApiKey, parseApiKey, verifyApiKeyHash } from './api-key-token';

describe('API key tokens', () => {
  it('generates distinct formatted keys with hashed storage values', () => {
    const first = generateApiKey();
    const second = generateApiKey();

    expect(first.key).not.toBe(second.key);
    expect(first.key).toMatch(/^lf_live_[A-Za-z0-9_-]{12}\.[A-Za-z0-9_-]{43}$/);
    expect(first.keyPrefix).toBe(first.key.split('.')[0]);
    expect(first.keyPrefix).toMatch(/^lf_live_[A-Za-z0-9_-]{12}$/);
    expect(first.keyHash).toMatch(/^[a-f0-9]{64}$/);
    expect(first.keyHash).toBe(hashApiKey(first.key));
    expect(first.keyHash).not.toContain(first.key);
  });

  it('parses valid keys into lookup prefix and hash', () => {
    const generated = generateApiKey();

    expect(parseApiKey(generated.key)).toEqual({
      keyPrefix: generated.keyPrefix,
      keyHash: generated.keyHash,
    });
  });

  it.each([
    '',
    'not-an-api-key',
    'lf_test_123456789012.1234567890123456789012345678901234567890123',
    'lf_live_short.secret',
    'lf_live_123456789012.12345678901234567890123456789012345678901234',
    'lf_live_123456789012.1234567890123456789012345678901234567890123 ',
  ])('rejects malformed key %j', (key) => {
    expect(parseApiKey(key)).toBeNull();
  });

  it('compares only valid hashes and rejects mismatches', () => {
    const first = generateApiKey();
    const second = generateApiKey();

    expect(verifyApiKeyHash(first.keyHash, first.keyHash)).toBe(true);
    expect(verifyApiKeyHash(first.keyHash, second.keyHash)).toBe(false);
    expect(verifyApiKeyHash(first.keyHash.toUpperCase(), first.keyHash)).toBe(false);
    expect(verifyApiKeyHash('short', first.keyHash)).toBe(false);
    expect(verifyApiKeyHash(first.keyHash, 'not-a-hash')).toBe(false);
  });
});

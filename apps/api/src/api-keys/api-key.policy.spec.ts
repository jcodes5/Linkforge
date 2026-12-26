import { describe, expect, it } from '@jest/globals';
import { apiKeyStatus, normalizeApiKeyScopes, normalizeStoredApiKeyScopes } from './api-key.policy';

describe('API key policy', () => {
  const now = new Date('2026-12-16T12:00:00.000Z');

  it('derives key status from revocation and expiry', () => {
    expect(apiKeyStatus({ revokedAt: null, expiresAt: null }, now)).toBe('active');
    expect(
      apiKeyStatus({ revokedAt: null, expiresAt: new Date('2026-12-16T12:00:01.000Z') }, now),
    ).toBe('active');
    expect(
      apiKeyStatus({ revokedAt: null, expiresAt: new Date('2026-12-16T12:00:00.000Z') }, now),
    ).toBe('expired');
    expect(
      apiKeyStatus(
        {
          revokedAt: new Date('2026-12-16T11:00:00.000Z'),
          expiresAt: new Date('2026-12-16T11:00:00.000Z'),
        },
        now,
      ),
    ).toBe('revoked');
  });

  it('normalizes scopes into a canonical order without duplicates', () => {
    expect(
      normalizeApiKeyScopes(['analytics:read', 'links:read', 'analytics:read', 'links:create']),
    ).toEqual(['links:read', 'links:create', 'analytics:read']);
  });

  it('filters unknown stored scopes', () => {
    expect(
      normalizeStoredApiKeyScopes(['links:update', 'workspace:read', 'analytics:read']),
    ).toEqual(['links:update', 'analytics:read']);
  });
});

import { API_KEY_SCOPES, type ApiKeyScope } from '@linkforge/shared';

export interface ApiKeyPolicyInput {
  revokedAt: Date | null;
  expiresAt: Date | null;
  scopes: readonly string[];
}

export function apiKeyStatus(
  input: Pick<ApiKeyPolicyInput, 'revokedAt' | 'expiresAt'>,
  now: Date,
): 'active' | 'expired' | 'revoked' {
  if (input.revokedAt) {
    return 'revoked';
  }

  if (input.expiresAt && input.expiresAt.getTime() <= now.getTime()) {
    return 'expired';
  }

  return 'active';
}

export function normalizeApiKeyScopes(scopes: readonly ApiKeyScope[]): ApiKeyScope[] {
  const selected = new Set(scopes);

  return API_KEY_SCOPES.filter((scope) => selected.has(scope));
}

export function normalizeStoredApiKeyScopes(scopes: readonly string[]): ApiKeyScope[] {
  const selected = new Set(scopes);

  return API_KEY_SCOPES.filter((scope) => selected.has(scope));
}

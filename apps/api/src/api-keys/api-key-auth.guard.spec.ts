import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { AuthenticatedRequest } from '../auth/auth.types';
import type { RateLimitDecision } from '../rate-limit/rate-limit.policy';
import type { RateLimitService } from '../rate-limit/rate-limit.service';
import { ApiKeyAuthGuard } from './api-key-auth.guard';
import type { ApiKeysService } from './api-keys.service';

const apiKeyContext = {
  id: 'key-1',
  workspaceId: '11111111-1111-4111-8111-111111111111',
  scopes: ['links:read'] as const,
};

type HeaderResponse = { setHeader: (name: string, value: string) => unknown };

function httpContext(request: AuthenticatedRequest, response: HeaderResponse) {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  } as unknown as ExecutionContext;
}

function decision(overrides: Partial<RateLimitDecision> = {}): RateLimitDecision {
  return {
    policy: 'apiKey',
    allowed: true,
    limit: 120,
    remaining: 119,
    resetAtSeconds: 1_800_000_060,
    retryAfterSeconds: 0,
    enabled: true,
    ...overrides,
  };
}

describe('ApiKeyAuthGuard', () => {
  const authenticate = jest.fn<ApiKeysService['authenticate']>();
  const consume = jest.fn<RateLimitService['consume']>();

  function createGuard() {
    return new ApiKeyAuthGuard(
      { authenticate } as unknown as ApiKeysService,
      { consume } as unknown as RateLimitService,
    );
  }

  beforeEach(() => {
    authenticate.mockReset();
    consume.mockReset();
  });

  it('lets requests without an Authorization header continue to session auth', async () => {
    const request = { headers: {} } as unknown as AuthenticatedRequest;
    const response = { setHeader: jest.fn() };

    await expect(createGuard().canActivate(httpContext(request, response))).resolves.toBe(true);
    expect(authenticate).not.toHaveBeenCalled();
    expect(consume).not.toHaveBeenCalled();
  });

  it.each(['Basic abc', 'Bearer', 'Bearer a b', 'Bearer '])(
    'rejects malformed Authorization header %j',
    async (authorization) => {
      const request = { headers: { authorization } } as unknown as AuthenticatedRequest;
      const response = { setHeader: jest.fn() };

      await expect(
        createGuard().canActivate(httpContext(request, response)),
      ).rejects.toBeInstanceOf(UnauthorizedException);
      expect(authenticate).not.toHaveBeenCalled();
    },
  );

  it('authenticates a Bearer key, applies rate-limit headers and attaches context', async () => {
    const request = {
      headers: { authorization: 'Bearer lf_live_example' },
    } as unknown as AuthenticatedRequest;
    const response = { setHeader: jest.fn() };

    authenticate.mockResolvedValue(apiKeyContext);
    consume.mockResolvedValue(decision());

    await expect(createGuard().canActivate(httpContext(request, response))).resolves.toBe(true);
    expect(authenticate).toHaveBeenCalledWith('lf_live_example');
    expect(consume).toHaveBeenCalledWith('apiKey', 'key-1');
    expect(request.apiKeyContext).toEqual(apiKeyContext);
    expect(response.setHeader).toHaveBeenCalledWith('RateLimit-Limit', '120');
    expect(response.setHeader).toHaveBeenCalledWith('RateLimit-Remaining', '119');
  });

  it('propagates authentication failures without rate limiting', async () => {
    const request = {
      headers: { authorization: 'Bearer lf_live_invalid' },
    } as unknown as AuthenticatedRequest;
    const response = { setHeader: jest.fn() };

    authenticate.mockRejectedValue(
      new UnauthorizedException({ code: 'INVALID_API_KEY', message: 'Invalid or expired API key' }),
    );

    await expect(createGuard().canActivate(httpContext(request, response))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(consume).not.toHaveBeenCalled();
  });

  it('returns 429 and does not attach context when the per-key limit is reached', async () => {
    const request = {
      headers: { authorization: 'Bearer lf_live_example' },
    } as unknown as AuthenticatedRequest;
    const response = { setHeader: jest.fn() };

    authenticate.mockResolvedValue(apiKeyContext);
    consume.mockResolvedValue(decision({ allowed: false, remaining: 0, retryAfterSeconds: 30 }));

    await expect(createGuard().canActivate(httpContext(request, response))).rejects.toMatchObject({
      status: 429,
      response: {
        code: 'RATE_LIMITED',
        details: { policy: 'apiKey', retryAfterSeconds: 30 },
      },
    });
    expect(request.apiKeyContext).toBeUndefined();
    expect(response.setHeader).toHaveBeenCalledWith('Retry-After', '30');
  });
});

import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Response } from 'express';
import { applyRateLimitHeaders, applyRetryAfterHeader } from '../rate-limit/rate-limit.middleware';
import { RateLimitService } from '../rate-limit/rate-limit.service';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { ApiKeysService } from './api-keys.service';

function requireBearerToken(request: AuthenticatedRequest): string | null {
  const authorization = request.headers.authorization;

  if (authorization === undefined) {
    return null;
  }

  if (typeof authorization !== 'string') {
    throw invalidApiKey();
  }

  const match = /^Bearer\s+(\S+)$/i.exec(authorization.trim());

  if (!match?.[1]) {
    throw invalidApiKey();
  }

  return match[1];
}

function invalidApiKey(): UnauthorizedException {
  return new UnauthorizedException({
    code: 'INVALID_API_KEY',
    message: 'Invalid or expired API key',
  });
}

@Injectable()
export class ApiKeyAuthGuard implements CanActivate {
  constructor(
    private readonly apiKeys: ApiKeysService,
    private readonly rateLimit: RateLimitService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = requireBearerToken(request);

    if (!token) {
      return true;
    }

    const apiKey = await this.apiKeys.authenticate(token);
    const response = context.switchToHttp().getResponse<Response>();
    const decision = await this.rateLimit.consume('apiKey', apiKey.id);

    applyRateLimitHeaders(response, decision);

    if (!decision.allowed) {
      applyRetryAfterHeader(response, decision);
      throw new HttpException(
        {
          code: 'RATE_LIMITED',
          message: 'Too many API requests for this key. Wait a moment and try again.',
          details: {
            policy: decision.policy,
            retryAfterSeconds: decision.retryAfterSeconds,
          },
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    request.apiKeyContext = apiKey;

    return true;
  }
}

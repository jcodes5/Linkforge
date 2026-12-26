import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { apiKeys, user } from '@linkforge/database';
import type {
  ApiKey,
  ApiKeyCreated,
  CreateApiKeyInput,
  RevokeApiKeyResult,
} from '@linkforge/contracts';
import type { ApiKeyScope } from '@linkforge/shared';
import type { ApiKeyContext, AuthenticatedUser } from '../auth/auth.types';
import { hasPostgresErrorCode } from '../common/postgres-errors';
import { DatabaseService } from '../database/database.service';
import { apiKeyStatus, normalizeApiKeyScopes, normalizeStoredApiKeyScopes } from './api-key.policy';
import { generateApiKey, parseApiKey, verifyApiKeyHash } from './api-key-token';

const MAX_GENERATION_ATTEMPTS = 5;
const LAST_USED_UPDATE_INTERVAL_MS = 60_000;

const apiKeySelection = {
  id: apiKeys.id,
  workspaceId: apiKeys.workspaceId,
  name: apiKeys.name,
  keyPrefix: apiKeys.keyPrefix,
  scopes: apiKeys.scopes,
  createdByUserId: apiKeys.createdByUserId,
  createdByName: user.name,
  lastUsedAt: apiKeys.lastUsedAt,
  expiresAt: apiKeys.expiresAt,
  revokedAt: apiKeys.revokedAt,
  createdAt: apiKeys.createdAt,
  updatedAt: apiKeys.updatedAt,
};

type ApiKeyRow = {
  id: string;
  workspaceId: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  createdByUserId: string | null;
  createdByName: string | null;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

function toApiKey(row: ApiKeyRow, now: Date): ApiKey {
  return {
    id: row.id,
    workspaceId: row.workspaceId,
    name: row.name,
    keyPrefix: row.keyPrefix,
    scopes: normalizeStoredApiKeyScopes(row.scopes),
    status: apiKeyStatus(row, now),
    createdBy:
      row.createdByUserId && row.createdByName
        ? { userId: row.createdByUserId, name: row.createdByName }
        : null,
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function invalidApiKey(): UnauthorizedException {
  return new UnauthorizedException({
    code: 'INVALID_API_KEY',
    message: 'Invalid or expired API key',
  });
}

@Injectable()
export class ApiKeysService {
  private readonly logger = new Logger(ApiKeysService.name);

  constructor(private readonly database: DatabaseService) {}

  async list(workspaceId: string): Promise<ApiKey[]> {
    const rows = await this.database.db
      .select(apiKeySelection)
      .from(apiKeys)
      .leftJoin(user, eq(apiKeys.createdByUserId, user.id))
      .where(eq(apiKeys.workspaceId, workspaceId))
      .orderBy(desc(apiKeys.createdAt), desc(apiKeys.id));

    const now = new Date();

    return rows.map((row) => toApiKey(row, now));
  }

  async create(
    actor: AuthenticatedUser,
    workspaceId: string,
    input: CreateApiKeyInput,
  ): Promise<ApiKeyCreated> {
    const now = new Date();
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;

    if (expiresAt && (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= now.getTime())) {
      throw new BadRequestException({
        code: 'INVALID_API_KEY_EXPIRY',
        message: 'API key expiry must be in the future.',
        details: { field: 'expiresAt' },
      });
    }

    const scopes: ApiKeyScope[] = normalizeApiKeyScopes(input.scopes);

    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
      const generated = generateApiKey();

      try {
        const inserted = await this.database.db
          .insert(apiKeys)
          .values({
            workspaceId,
            name: input.name,
            keyPrefix: generated.keyPrefix,
            keyHash: generated.keyHash,
            scopes,
            createdByUserId: actor.id,
            expiresAt,
          })
          .returning({ id: apiKeys.id });

        const apiKeyId = inserted[0]?.id;

        if (!apiKeyId) {
          throw new Error('API key insert returned no row');
        }

        const row = await this.loadKey(workspaceId, apiKeyId);

        if (!row) {
          throw new Error('Created API key could not be loaded');
        }

        return {
          apiKey: toApiKey(row, now),
          key: generated.key,
        };
      } catch (error) {
        if (hasPostgresErrorCode(error, '23505')) {
          continue;
        }

        if (hasPostgresErrorCode(error, '23514')) {
          throw new BadRequestException({
            code: 'INVALID_API_KEY_EXPIRY',
            message: 'API key expiry must be in the future.',
            details: { field: 'expiresAt' },
          });
        }

        throw error;
      }
    }

    this.logger.error(
      JSON.stringify({
        event: 'api_key.prefix_allocation_failed',
        workspaceId,
        attempts: MAX_GENERATION_ATTEMPTS,
      }),
    );

    throw new Error('Unable to allocate a unique API key');
  }

  async revoke(workspaceId: string, apiKeyId: string): Promise<RevokeApiKeyResult> {
    const existing = await this.database.db
      .select({ id: apiKeys.id, revokedAt: apiKeys.revokedAt })
      .from(apiKeys)
      .where(and(eq(apiKeys.workspaceId, workspaceId), eq(apiKeys.id, apiKeyId)))
      .limit(1);

    if (!existing[0]) {
      throw new NotFoundException({
        code: 'API_KEY_NOT_FOUND',
        message: 'API key not found',
      });
    }

    if (!existing[0].revokedAt) {
      await this.database.db
        .update(apiKeys)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(apiKeys.workspaceId, workspaceId),
            eq(apiKeys.id, apiKeyId),
            isNull(apiKeys.revokedAt),
          ),
        );
    }

    return { id: apiKeyId };
  }

  async authenticate(rawKey: string): Promise<ApiKeyContext> {
    const parsed = parseApiKey(rawKey);

    if (!parsed) {
      throw invalidApiKey();
    }

    const rows = await this.database.db
      .select({
        id: apiKeys.id,
        workspaceId: apiKeys.workspaceId,
        keyHash: apiKeys.keyHash,
        scopes: apiKeys.scopes,
        lastUsedAt: apiKeys.lastUsedAt,
        expiresAt: apiKeys.expiresAt,
        revokedAt: apiKeys.revokedAt,
      })
      .from(apiKeys)
      .where(eq(apiKeys.keyPrefix, parsed.keyPrefix))
      .limit(1);

    const row = rows[0];
    const now = new Date();

    if (
      !row ||
      !verifyApiKeyHash(row.keyHash, parsed.keyHash) ||
      row.revokedAt ||
      (row.expiresAt && row.expiresAt.getTime() <= now.getTime())
    ) {
      throw invalidApiKey();
    }

    this.touchLastUsed(row.id, row.lastUsedAt, now);

    return {
      id: row.id,
      workspaceId: row.workspaceId,
      scopes: normalizeStoredApiKeyScopes(row.scopes),
    };
  }

  private async loadKey(workspaceId: string, apiKeyId: string): Promise<ApiKeyRow | null> {
    const rows = await this.database.db
      .select(apiKeySelection)
      .from(apiKeys)
      .leftJoin(user, eq(apiKeys.createdByUserId, user.id))
      .where(and(eq(apiKeys.workspaceId, workspaceId), eq(apiKeys.id, apiKeyId)))
      .limit(1);

    return rows[0] ?? null;
  }

  private touchLastUsed(apiKeyId: string, previousUse: Date | null, now: Date): void {
    if (previousUse && now.getTime() - previousUse.getTime() < LAST_USED_UPDATE_INTERVAL_MS) {
      return;
    }

    void this.database.db
      .update(apiKeys)
      .set({ lastUsedAt: now })
      .where(and(eq(apiKeys.id, apiKeyId), isNull(apiKeys.revokedAt)))
      .catch((error: unknown) => {
        this.logger.warn(
          JSON.stringify({
            event: 'api_key.last_used_update_failed',
            apiKeyId,
            error: error instanceof Error ? error.message : 'unknown error',
          }),
        );
      });
  }
}

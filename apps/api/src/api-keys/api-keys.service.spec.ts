import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { AuthenticatedUser } from '../auth/auth.types';
import type { DatabaseService } from '../database/database.service';
import { ApiKeysService } from './api-keys.service';
import { generateApiKey } from './api-key-token';

const workspaceId = '11111111-1111-4111-8111-111111111111';
const owner: AuthenticatedUser = {
  id: 'user-1',
  name: 'Owner',
  email: 'owner@example.com',
  emailVerified: true,
  image: null,
  isPlatformAdmin: false,
};

describe('ApiKeysService', () => {
  const db = {
    select: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
  };
  const updateSet = jest.fn();
  const updateWhere = jest.fn();

  function createService() {
    return new ApiKeysService({ db } as unknown as DatabaseService);
  }

  function mockSelectRows(rows: unknown[]) {
    const limit = jest.fn<(...args: unknown[]) => Promise<unknown[]>>().mockResolvedValue(rows);
    const where = jest.fn<(...args: unknown[]) => unknown>().mockReturnValue({ limit });
    const from = jest.fn<(...args: unknown[]) => unknown>().mockReturnValue({ where });

    db.select.mockReturnValue({ from });
  }

  beforeEach(() => {
    db.select.mockReset();
    db.insert.mockReset();
    db.update.mockReset();
    updateSet.mockReset();
    updateWhere.mockReset();
    updateSet.mockReturnValue({ where: updateWhere });
    updateWhere.mockReturnValue(Promise.resolve([]));
    db.update.mockReturnValue({ set: updateSet });
  });

  it('authenticates a valid key, filters stored scopes and records last use', async () => {
    const generated = generateApiKey();
    const row = {
      id: 'key-1',
      workspaceId,
      keyHash: generated.keyHash,
      scopes: ['analytics:read', 'links:read', 'workspace:read'],
      lastUsedAt: null,
      expiresAt: null,
      revokedAt: null,
    };

    mockSelectRows([row]);

    await expect(createService().authenticate(generated.key)).resolves.toEqual({
      id: 'key-1',
      workspaceId,
      scopes: ['links:read', 'analytics:read'],
    });
    expect(updateSet).toHaveBeenCalledWith({ lastUsedAt: expect.any(Date) });
  });

  it('throttles last-used updates within the same minute', async () => {
    const generated = generateApiKey();

    mockSelectRows([
      {
        id: 'key-1',
        workspaceId,
        keyHash: generated.keyHash,
        scopes: ['links:read'],
        lastUsedAt: new Date(Date.now() + 1000),
        expiresAt: null,
        revokedAt: null,
      },
    ]);

    await expect(createService().authenticate(generated.key)).resolves.toMatchObject({
      id: 'key-1',
    });
    expect(db.update).not.toHaveBeenCalled();
  });

  it('rejects malformed keys without querying the database', async () => {
    await expect(createService().authenticate('malformed')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(db.select).not.toHaveBeenCalled();
  });

  it('rejects missing, mismatched, revoked and expired keys with the same error', async () => {
    const generated = generateApiKey();
    const other = generateApiKey();
    const baseRow = {
      id: 'key-1',
      workspaceId,
      keyHash: generated.keyHash,
      scopes: ['links:read'],
      lastUsedAt: null,
      expiresAt: null,
      revokedAt: null,
    };

    const cases = [
      [],
      [{ ...baseRow, keyHash: other.keyHash }],
      [{ ...baseRow, revokedAt: new Date(Date.now() - 1000) }],
      [{ ...baseRow, expiresAt: new Date(Date.now() - 1000) }],
    ];

    for (const rows of cases) {
      mockSelectRows(rows);

      await expect(createService().authenticate(generated.key)).rejects.toMatchObject({
        response: { code: 'INVALID_API_KEY' },
      });
    }

    expect(db.update).not.toHaveBeenCalled();
  });

  it('rejects API key expiry times that are not in the future', async () => {
    await expect(
      createService().create(owner, workspaceId, {
        name: 'CI',
        scopes: ['links:read'],
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(db.insert).not.toHaveBeenCalled();
  });

  it('returns not found when revoking an unknown or foreign key', async () => {
    mockSelectRows([]);

    await expect(createService().revoke(workspaceId, 'key-1')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(db.update).not.toHaveBeenCalled();
  });

  it('revokes an active key and treats an already revoked key as idempotent', async () => {
    mockSelectRows([{ id: 'key-1', revokedAt: null }]);
    await expect(createService().revoke(workspaceId, 'key-1')).resolves.toEqual({ id: 'key-1' });
    expect(db.update).toHaveBeenCalledTimes(1);

    db.update.mockClear();
    mockSelectRows([{ id: 'key-1', revokedAt: new Date() }]);
    await expect(createService().revoke(workspaceId, 'key-1')).resolves.toEqual({ id: 'key-1' });
    expect(db.update).not.toHaveBeenCalled();
  });
});

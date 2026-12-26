import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { WorkspaceAccessGuard } from './workspace-access.guard';
import type { WorkspaceAccessService } from './workspace-access.service';

const workspaceId = '11111111-1111-4111-8111-111111111111';

function httpContext(request: AuthenticatedRequest): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
    getHandler: () => undefined,
    getClass: () => undefined,
  } as unknown as ExecutionContext;
}

describe('WorkspaceAccessGuard', () => {
  const getWorkspaceContext = jest.fn<WorkspaceAccessService['getWorkspaceContext']>();
  const assertPermission = jest.fn<WorkspaceAccessService['assertPermission']>();
  const getAllAndOverride = jest.fn<(metadataKey: unknown, targets: unknown[]) => unknown>();

  function createGuard() {
    return new WorkspaceAccessGuard(
      { getWorkspaceContext, assertPermission } as unknown as WorkspaceAccessService,
      { getAllAndOverride } as unknown as Reflector,
    );
  }

  beforeEach(() => {
    getWorkspaceContext.mockReset();
    assertPermission.mockReset();
    getAllAndOverride.mockReset();
  });

  it('requires an authenticated request', async () => {
    await expect(
      createGuard().canActivate(httpContext({ params: { workspaceId } } as never)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects malformed workspace IDs', async () => {
    const request = {
      authContext: { user: { id: 'user-1' }, sessionId: 'session-1' },
      params: { workspaceId: 'not-a-uuid' },
    } as never;

    await expect(createGuard().canActivate(httpContext(request))).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('enforces the required permission and attaches the workspace context', async () => {
    const context = { workspaceId, role: 'viewer' as const };
    const request = {
      authContext: { user: { id: 'user-1' }, sessionId: 'session-1' },
      params: { workspaceId },
    } as unknown as AuthenticatedRequest;

    getWorkspaceContext.mockResolvedValue(context);
    getAllAndOverride.mockReturnValue('workspace:read');

    await expect(createGuard().canActivate(httpContext(request))).resolves.toBe(true);
    expect(getWorkspaceContext).toHaveBeenCalledWith('user-1', workspaceId);
    expect(assertPermission).toHaveBeenCalledWith(context, 'workspace:read');
    expect(request.workspaceContext).toEqual(context);
  });

  it('authorizes API keys for their own workspace and required scope', async () => {
    const request = {
      apiKeyContext: {
        id: 'key-1',
        workspaceId,
        scopes: ['links:read'],
      },
      params: { workspaceId },
    } as unknown as AuthenticatedRequest;

    getAllAndOverride.mockReturnValue('links:read');

    await expect(createGuard().canActivate(httpContext(request))).resolves.toBe(true);
    expect(getWorkspaceContext).not.toHaveBeenCalled();
    expect(assertPermission).not.toHaveBeenCalled();
    expect(request.workspaceContext).toEqual({ workspaceId, role: null });
  });

  it('rejects API keys used against another workspace', async () => {
    const otherWorkspaceId = '22222222-2222-4222-8222-222222222222';
    const request = {
      apiKeyContext: {
        id: 'key-1',
        workspaceId,
        scopes: ['links:read'],
      },
      params: { workspaceId: otherWorkspaceId },
    } as unknown as AuthenticatedRequest;

    getAllAndOverride.mockReturnValue('links:read');

    await expect(createGuard().canActivate(httpContext(request))).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('rejects API keys missing the required scope', async () => {
    const request = {
      apiKeyContext: {
        id: 'key-1',
        workspaceId,
        scopes: ['links:read'],
      },
      params: { workspaceId },
    } as unknown as AuthenticatedRequest;

    getAllAndOverride.mockReturnValue('links:create');

    await expect(createGuard().canActivate(httpContext(request))).rejects.toMatchObject({
      response: { code: 'INSUFFICIENT_API_KEY_SCOPE' },
    });
  });

  it('does not grant API keys non-API permissions', async () => {
    const request = {
      apiKeyContext: {
        id: 'key-1',
        workspaceId,
        scopes: ['links:read', 'analytics:read'],
      },
      params: { workspaceId },
    } as unknown as AuthenticatedRequest;

    getAllAndOverride.mockReturnValue('members:manage');

    await expect(createGuard().canActivate(httpContext(request))).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });
});

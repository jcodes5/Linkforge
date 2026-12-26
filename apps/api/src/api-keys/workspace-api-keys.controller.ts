import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { z } from 'zod';
import {
  createApiKeySchema,
  type ApiKey,
  type ApiKeyCreated,
  type CreateApiKeyInput,
  type RevokeApiKeyResult,
} from '@linkforge/contracts';
import { AuditService } from '../audit/audit.service';
import type { AuthenticatedUser, RoleWorkspaceContext } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { SessionGuard } from '../auth/session.guard';
import { getClientIp } from '../common/client-ip';
import { CurrentWorkspace } from '../workspaces/current-workspace.decorator';
import { RequireWorkspacePermission } from '../workspaces/workspace-permission.decorator';
import { WorkspaceAccessGuard } from '../workspaces/workspace-access.guard';
import { ApiKeysService } from './api-keys.service';

const apiKeyIdSchema = z.uuid();

function requireApiKeyId(value: string): string {
  if (!apiKeyIdSchema.safeParse(value).success) {
    throw new BadRequestException({
      code: 'INVALID_API_KEY_ID',
      message: 'A valid API key ID is required',
    });
  }

  return value;
}

@ApiTags('api-keys')
@ApiCookieAuth('better-auth.session_token')
@Controller('workspaces/:workspaceId/api-keys')
@UseGuards(SessionGuard, WorkspaceAccessGuard)
export class WorkspaceApiKeysController {
  constructor(
    private readonly apiKeys: ApiKeysService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @RequireWorkspacePermission('api-keys:manage')
  @ApiOperation({ summary: 'List workspace API keys' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace UUID' })
  @ApiOkResponse({ description: 'Workspace API keys without secret values' })
  async list(@CurrentWorkspace() workspace: RoleWorkspaceContext): Promise<{ data: ApiKey[] }> {
    return {
      data: await this.apiKeys.list(workspace.workspaceId),
    };
  }

  @Post()
  @RequireWorkspacePermission('api-keys:manage')
  @ApiOperation({ summary: 'Create a scoped workspace API key' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace UUID' })
  @ApiBody({ description: 'API key name, scopes and optional expiry', required: true })
  @ApiCreatedResponse({ description: 'Created API key and one-time secret' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkspace() workspace: RoleWorkspaceContext,
    @Body() body: unknown,
    @Req() request: Request,
  ): Promise<{ data: ApiKeyCreated }> {
    const input: CreateApiKeyInput = createApiKeySchema.parse(body);
    const created = await this.apiKeys.create(user, workspace.workspaceId, input);

    await this.audit.record({
      workspaceId: workspace.workspaceId,
      actorUserId: user.id,
      action: 'api_key.created',
      resourceType: 'api_key',
      resourceId: created.apiKey.id,
      metadata: {
        name: created.apiKey.name,
        scopes: created.apiKey.scopes,
        hasExpiry: created.apiKey.expiresAt !== null,
      },
      ipAddress: getClientIp(request),
    });

    return { data: created };
  }

  @Delete(':apiKeyId')
  @HttpCode(HttpStatus.OK)
  @RequireWorkspacePermission('api-keys:manage')
  @ApiOperation({ summary: 'Revoke a workspace API key' })
  @ApiParam({ name: 'workspaceId', description: 'Workspace UUID' })
  @ApiParam({ name: 'apiKeyId', description: 'API key UUID' })
  @ApiOkResponse({ description: 'Revoked API key ID' })
  async revoke(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentWorkspace() workspace: RoleWorkspaceContext,
    @Param('apiKeyId') rawApiKeyId: string,
    @Req() request: Request,
  ): Promise<{ data: RevokeApiKeyResult }> {
    const apiKeyId = requireApiKeyId(rawApiKeyId);
    const revoked = await this.apiKeys.revoke(workspace.workspaceId, apiKeyId);

    await this.audit.record({
      workspaceId: workspace.workspaceId,
      actorUserId: user.id,
      action: 'api_key.revoked',
      resourceType: 'api_key',
      resourceId: apiKeyId,
      ipAddress: getClientIp(request),
    });

    return { data: revoked };
  }
}

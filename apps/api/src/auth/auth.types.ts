import type { ApiKeyScope, WorkspaceRole } from '@linkforge/shared';
import type { RequestWithId } from '../common/request-id.middleware';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  isPlatformAdmin: boolean;
}

export interface AuthContext {
  user: AuthenticatedUser;
  sessionId: string;
}

export interface WorkspaceContext {
  workspaceId: string;
  role: WorkspaceRole | null;
}

export interface RoleWorkspaceContext extends WorkspaceContext {
  role: WorkspaceRole;
}

export interface ApiKeyContext {
  id: string;
  workspaceId: string;
  scopes: readonly ApiKeyScope[];
}

export interface AuthenticatedRequest extends RequestWithId {
  authContext?: AuthContext;
  apiKeyContext?: ApiKeyContext;
  workspaceContext?: WorkspaceContext;
}

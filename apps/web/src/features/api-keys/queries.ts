'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateApiKeyInput } from '@linkforge/contracts';
import {
  createWorkspaceApiKey,
  getWorkspaceApiKeys,
  revokeWorkspaceApiKey,
} from '@/lib/api-client';

export function workspaceApiKeysQueryKey(workspaceId: string) {
  return ['workspaces', workspaceId, 'api-keys'] as const;
}

export function useWorkspaceApiKeys(workspaceId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: workspaceApiKeysQueryKey(workspaceId ?? 'none'),
    queryFn: () => getWorkspaceApiKeys(workspaceId as string),
    enabled: Boolean(workspaceId) && enabled,
  });
}

export function useCreateWorkspaceApiKey(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateApiKeyInput) => createWorkspaceApiKey(workspaceId as string, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: workspaceApiKeysQueryKey(workspaceId ?? 'none'),
      });
    },
  });
}

export function useRevokeWorkspaceApiKey(workspaceId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (apiKeyId: string) => revokeWorkspaceApiKey(workspaceId as string, apiKeyId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: workspaceApiKeysQueryKey(workspaceId ?? 'none'),
      });
    },
  });
}

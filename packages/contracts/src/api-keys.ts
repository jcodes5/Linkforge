import { API_KEY_SCOPES } from '@linkforge/shared';
import { z } from 'zod';

export const API_KEY_STATUSES = ['active', 'expired', 'revoked'] as const;

const optionalExpirySchema = z.union([z.iso.datetime({ offset: true }), z.null()]).optional();

export const apiKeyScopeSchema = z.enum(API_KEY_SCOPES);
export const apiKeyStatusSchema = z.enum(API_KEY_STATUSES);

export const createApiKeySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name for this API key')
    .max(100, 'API key name must be 100 characters or fewer'),
  scopes: z
    .array(apiKeyScopeSchema)
    .min(1, 'Select at least one scope')
    .max(API_KEY_SCOPES.length, 'Too many scopes selected')
    .refine((scopes) => new Set(scopes).size === scopes.length, 'Select each scope only once'),
  expiresAt: optionalExpirySchema,
});

export const apiKeySchema = z.object({
  id: z.uuid(),
  workspaceId: z.uuid(),
  name: z.string().min(1),
  keyPrefix: z.string().min(1),
  scopes: z.array(apiKeyScopeSchema),
  status: apiKeyStatusSchema,
  createdBy: z
    .object({
      userId: z.string().min(1),
      name: z.string().min(1),
    })
    .nullable(),
  lastUsedAt: z.string().nullable(),
  expiresAt: z.string().nullable(),
  revokedAt: z.string().nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const apiKeyCreatedSchema = z.object({
  apiKey: apiKeySchema,
  key: z.string().min(1),
});

export const revokeApiKeyResultSchema = z.object({
  id: z.uuid(),
});

export type ApiKeyStatus = z.infer<typeof apiKeyStatusSchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type ApiKey = z.infer<typeof apiKeySchema>;
export type ApiKeyCreated = z.infer<typeof apiKeyCreatedSchema>;
export type RevokeApiKeyResult = z.infer<typeof revokeApiKeyResultSchema>;

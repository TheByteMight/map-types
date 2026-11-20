import { z } from 'zod';

export const entityIdSchema = z.string().regex(/^[0-9A-HJKMNP-TV-Z]{26}$/);
export type EntityId = z.infer<typeof entityIdSchema>;

export const auditTimestampsSchema = z.object({
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type AuditTimestamps = z.infer<typeof auditTimestampsSchema>;

export const softDeleteMetaSchema = z.object({
  isDeleted: z.boolean(),
  deletedAt: z.string().datetime().nullable(),
});
export type SoftDeleteMeta = z.infer<typeof softDeleteMetaSchema>;

export const syncMetaSchema = z.object({
  externalId: z.string().max(128).nullable(),
  syncSessionId: z.string().max(64).nullable(),
});
export type SyncMeta = z.infer<typeof syncMetaSchema>;

export const apiErrorSchema = z.object({
  code: z.string().max(64),
  message: z.string().max(500),
  details: z.record(z.string(), z.unknown()).optional(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

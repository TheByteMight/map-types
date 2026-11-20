import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { entityIdSchema } from '../shared/types';
import { entityMedia, mediaAssets } from './schema';

export const mediaKindSchema = z.enum([
  'photo',
  'panorama_360',
  'avatar',
  'geojson',
  'document',
]);
export type MediaKind = z.infer<typeof mediaKindSchema>;

export const mediaEntityTypeSchema = z.enum([
  'institution',
  'building',
  'floor',
  'room',
  'teacher',
]);
export type MediaEntityType = z.infer<typeof mediaEntityTypeSchema>;

export type MediaAsset = InferSelectModel<typeof mediaAssets>;
export type NewMediaAsset = InferInsertModel<typeof mediaAssets>;

export type EntityMedia = InferSelectModel<typeof entityMedia>;
export type NewEntityMedia = InferInsertModel<typeof entityMedia>;

export const selectMediaAssetSchema = createSelectSchema(mediaAssets);
export const insertMediaAssetSchema = createInsertSchema(mediaAssets, {
  id: entityIdSchema,
  institutionId: entityIdSchema,
  r2Key: z.string().min(1).max(512),
  kind: mediaKindSchema,
  mimeType: z.string().min(3).max(128),
  sizeBytes: z.number().int().nonnegative(),
  altText: z.string().max(300).nullable().optional(),
});

export const selectEntityMediaSchema = createSelectSchema(entityMedia);
export const insertEntityMediaSchema = createInsertSchema(entityMedia, {
  mediaId: entityIdSchema,
  entityType: mediaEntityTypeSchema,
  entityId: entityIdSchema,
});

export interface MediaCleanupCandidate {
  id: string;
  r2Key: string;
  deletedAt: string | null;
}

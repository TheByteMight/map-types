import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { institutions } from '../institution/schema';
import {
  auditColumns,
  softDeleteColumns,
  ulidColumn,
} from '../shared/schema';

export const mediaAssets = sqliteTable(
  'media_assets',
  {
    id: ulidColumn('id').primaryKey(),
    institutionId: ulidColumn('institution_id').references(() => institutions.id),
    r2Key: text('r2_key').notNull(),
    kind: text('kind').notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    altText: text('alt_text'),
    ...auditColumns,
    ...softDeleteColumns,
  },
  (table) => [
    uniqueIndex('media_assets_r2_key_idx').on(table.r2Key),
    index('media_assets_deleted_idx').on(table.isDeleted, table.deletedAt),
    check('media_assets_id_len', sql`length(${table.id}) = 26`),
    check('media_assets_r2_key_len', sql`length(${table.r2Key}) BETWEEN 1 AND 512`),
    check(
      'media_assets_kind_enum',
      sql`${table.kind} IN ('photo', 'panorama_360', 'avatar', 'geojson', 'document')`,
    ),
    check('media_assets_mime_len', sql`length(${table.mimeType}) BETWEEN 3 AND 128`),
    check('media_assets_size_nonneg', sql`${table.sizeBytes} >= 0`),
    check('media_assets_alt_len', sql`${table.altText} IS NULL OR length(${table.altText}) <= 300`),
  ],
);

export const entityMedia = sqliteTable(
  'entity_media',
  {
    mediaId: ulidColumn('media_id').references(() => mediaAssets.id),
    entityType: text('entity_type').notNull(),
    entityId: ulidColumn('entity_id'),
    sortOrder: integer('sort_order').notNull().default(0),
    ...auditColumns,
    ...softDeleteColumns,
  },
  (table) => [
    primaryKey({ columns: [table.mediaId, table.entityType, table.entityId] }),
    index('entity_media_target_idx').on(table.entityType, table.entityId),
    check(
      'entity_media_type_enum',
      sql`${table.entityType} IN ('institution', 'building', 'floor', 'room', 'teacher')`,
    ),
    check('entity_media_entity_id_len', sql`length(${table.entityId}) = 26`),
  ],
);

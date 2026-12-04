import { sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import {
	auditColumns,
	idCheck,
	idColumn,
	inListCheck,
	lenBetween,
	lenMax,
	notDeleted,
	softDeleteColumns,
	ulidColumn,
} from "../../shared/db-columns.ts";
import { mediaEntityTypes, tagEntityTypes } from "../../shared/enums.ts";
import { locations } from "../spatial/schema.ts";
import { venues } from "../venues/schema.ts";

export const tags = sqliteTable(
	"tags",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		slug: text("slug").notNull(),
		label: text("label").notNull(),
		color: text("color"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		uniqueIndex("tags_venue_slug_active_idx")
			.on(table.venueId, table.slug)
			.where(notDeleted(table.isDeleted)),
		idCheck("tags", table.id),
		lenBetween("tags_slug_len", table.slug, 1, 64),
		lenBetween("tags_label_len", table.label, 1, 64),
		lenMax("tags_color_len", table.color, 16),
	],
);

export const entityTags = sqliteTable(
	"entity_tags",
	{
		tagId: ulidColumn("tag_id").references(() => tags.id),
		entityType: text("entity_type", { enum: tagEntityTypes }).notNull(),
		entityId: ulidColumn("entity_id"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.tagId, table.entityType, table.entityId] }),
		index("entity_tags_target_idx").on(table.entityType, table.entityId),
		inListCheck("entity_tags_type_enum", table.entityType, tagEntityTypes),
		check("entity_tags_entity_id_len", sql`length(${table.entityId}) = 26`),
	],
);

export const mediaAssets = sqliteTable(
	"media_assets",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		r2Key: text("r2_key").notNull(),
		kind: text("kind").notNull(),
		mimeType: text("mime_type").notNull(),
		sizeBytes: integer("size_bytes").notNull(),
		altText: text("alt_text"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		uniqueIndex("media_assets_r2_key_idx").on(table.r2Key),
		index("media_assets_deleted_idx").on(table.isDeleted, table.deletedAt),
		idCheck("media_assets", table.id),
		lenBetween("media_assets_r2_key_len", table.r2Key, 1, 512),
		lenBetween("media_assets_kind_len", table.kind, 1, 32),
		lenBetween("media_assets_mime_len", table.mimeType, 3, 128),
		check("media_assets_size_range", sql`${table.sizeBytes} >= 0`),
		lenMax("media_assets_alt_len", table.altText, 300),
	],
);

export const entityMedia = sqliteTable(
	"entity_media",
	{
		mediaId: ulidColumn("media_id").references(() => mediaAssets.id),
		entityType: text("entity_type", { enum: mediaEntityTypes }).notNull(),
		entityId: ulidColumn("entity_id"),
		sortOrder: integer("sort_order").notNull().default(0),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.mediaId, table.entityType, table.entityId] }),
		index("entity_media_target_idx").on(table.entityType, table.entityId),
		inListCheck("entity_media_type_enum", table.entityType, mediaEntityTypes),
		check("entity_media_entity_id_len", sql`length(${table.entityId}) = 26`),
	],
);

/** FAQ for a whole venue or, with `location_id`, for one location. */
export const faqItems = sqliteTable(
	"faq_items",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		locationId: text("location_id").references(() => locations.id),
		question: text("question").notNull(),
		answer: text("answer").notNull(),
		category: text("category"),
		sortOrder: integer("sort_order").notNull().default(0),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		index("faq_items_venue_idx").on(table.venueId),
		index("faq_items_location_idx")
			.on(table.locationId)
			.where(sql`${table.locationId} IS NOT NULL`),
		idCheck("faq_items", table.id),
		lenBetween("faq_items_question_len", table.question, 1, 300),
		lenBetween("faq_items_answer_len", table.answer, 1, 4000),
		lenMax("faq_items_category_len", table.category, 64),
	],
);

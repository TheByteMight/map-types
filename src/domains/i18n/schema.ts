import { sql } from "drizzle-orm";
import {
	check,
	index,
	primaryKey,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";
import {
	auditColumns,
	inListCheck,
	jsonCheck,
	lenBetween,
	notDeleted,
	softDeleteColumns,
	ulidColumn,
} from "../../shared/db-columns.ts";
import { translationEntityTypes } from "../../shared/enums.ts";
import { venues } from "../venues/schema.ts";
import type { TranslationFields } from "./fields.ts";

/** Non-default-locale texts: one row per entity and locale. */
export const entityTranslations = sqliteTable(
	"entity_translations",
	{
		venueId: ulidColumn("venue_id").references(() => venues.id),
		entityType: text("entity_type", {
			enum: translationEntityTypes,
		}).notNull(),
		entityId: ulidColumn("entity_id"),
		locale: text("locale").notNull(),
		fieldsJson: text("fields_json", { mode: "json" })
			.$type<TranslationFields>()
			.notNull(),
		...auditColumns,
		...softDeleteColumns,
		syncSessionId: text("sync_session_id"),
	},
	(table) => [
		primaryKey({
			columns: [table.entityType, table.entityId, table.locale],
		}),
		index("entity_translations_venue_locale_idx")
			.on(table.venueId, table.locale)
			.where(notDeleted(table.isDeleted)),
		inListCheck(
			"entity_translations_type_enum",
			table.entityType,
			translationEntityTypes,
		),
		check(
			"entity_translations_entity_id_len",
			sql`length(${table.entityId}) = 26`,
		),
		lenBetween("entity_translations_locale_len", table.locale, 2, 16),
		jsonCheck("entity_translations_fields_valid", table.fieldsJson, true),
	],
);

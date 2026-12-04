import { sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import type { VenueConfig } from "../../schemas/venue-config.ts";
import {
	actionChecks,
	actionColumns,
	auditColumns,
	hasExternalId,
	idCheck,
	idColumn,
	jsonCheck,
	lenBetween,
	lenMax,
	metadataColumn,
	notDeleted,
	softDeleteColumns,
	syncColumns,
} from "./common.ts";

/** Top-level tenant: university, conference, festival, business center. */
export const venues = sqliteTable(
	"venues",
	{
		id: idColumn(),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		shortName: text("short_name"),
		description: text("description"),
		website: text("website"),
		domainPreset: text("domain_preset").notNull().default("generic"),
		defaultLocale: text("default_locale").notNull().default("uk"),
		timezone: text("timezone").notNull().default("Europe/Kyiv"),
		...actionColumns,
		configJson: text("config_json", { mode: "json" }).$type<VenueConfig>(),
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("venues_slug_active_idx")
			.on(table.slug)
			.where(notDeleted(table.isDeleted)),
		uniqueIndex("venues_external_id_idx")
			.on(table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("venues", table.id),
		lenBetween("venues_slug_len", table.slug, 1, 80),
		lenBetween("venues_name_len", table.name, 1, 200),
		lenMax("venues_short_name_len", table.shortName, 40),
		lenMax("venues_desc_len", table.description, 2000),
		lenMax("venues_website_len", table.website, 255),
		lenBetween("venues_domain_preset_len", table.domainPreset, 1, 32),
		lenBetween("venues_default_locale_len", table.defaultLocale, 2, 16),
		lenBetween("venues_timezone_len", table.timezone, 1, 64),
		...actionChecks("venues", table),
		jsonCheck("venues_config_json_valid", table.configJson),
		jsonCheck("venues_metadata_valid", table.metadata),
	],
);

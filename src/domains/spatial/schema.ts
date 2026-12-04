import { sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	real,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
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
	ulidColumn,
} from "../../shared/db-columns.ts";
import { venues } from "../venues/schema.ts";
import type { OpeningHours } from "./opening-hours.ts";

/** Building, campus, pavilion or outdoor area (`outdoor` + level 0 floor). */
export const locations = sqliteTable(
	"locations",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		address: text("address"),
		description: text("description"),
		lat: real("lat"),
		lng: real("lng"),
		locationType: text("location_type").notNull().default("indoor"),
		mapGeojsonKey: text("map_geojson_key"),
		openingHoursJson: text("opening_hours_json", {
			mode: "json",
		}).$type<OpeningHours>(),
		...actionColumns,
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("locations_venue_slug_active_idx")
			.on(table.venueId, table.slug)
			.where(notDeleted(table.isDeleted)),
		index("locations_venue_idx").on(table.venueId),
		uniqueIndex("locations_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("locations", table.id),
		lenBetween("locations_slug_len", table.slug, 1, 80),
		lenBetween("locations_name_len", table.name, 1, 150),
		lenMax("locations_address_len", table.address, 255),
		lenMax("locations_desc_len", table.description, 4000),
		check(
			"locations_lat_range",
			sql`${table.lat} IS NULL OR ${table.lat} BETWEEN -90 AND 90`,
		),
		check(
			"locations_lng_range",
			sql`${table.lng} IS NULL OR ${table.lng} BETWEEN -180 AND 180`,
		),
		check(
			"locations_coords_pair",
			sql`(${table.lat} IS NULL) = (${table.lng} IS NULL)`,
		),
		lenBetween("locations_type_len", table.locationType, 1, 32),
		lenMax("locations_geojson_key_len", table.mapGeojsonKey, 255),
		jsonCheck("locations_opening_hours_valid", table.openingHoursJson),
		...actionChecks("locations", table),
		jsonCheck("locations_metadata_valid", table.metadata),
	],
);

export const floors = sqliteTable(
	"floors",
	{
		id: idColumn(),
		locationId: ulidColumn("location_id").references(() => locations.id),
		levelNumber: integer("level_number").notNull(),
		name: text("name").notNull(),
		mapGeojsonKey: text("map_geojson_key"),
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("floors_location_level_active_idx")
			.on(table.locationId, table.levelNumber)
			.where(notDeleted(table.isDeleted)),
		uniqueIndex("floors_location_external_idx")
			.on(table.locationId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("floors", table.id),
		check("floors_level_range", sql`${table.levelNumber} BETWEEN -20 AND 200`),
		lenBetween("floors_name_len", table.name, 1, 80),
		lenMax("floors_geojson_key_len", table.mapGeojsonKey, 255),
		jsonCheck("floors_metadata_valid", table.metadata),
	],
);

/** Room, lab, stage, booth, food court, shelter... */
export const spaces = sqliteTable(
	"spaces",
	{
		id: idColumn(),
		locationId: ulidColumn("location_id").references(() => locations.id),
		floorId: ulidColumn("floor_id").references(() => floors.id),
		code: text("code").notNull(),
		name: text("name").notNull(),
		spaceType: text("space_type").notNull(),
		featureId: text("feature_id"),
		capacity: integer("capacity"),
		description: text("description"),
		isAccessible: integer("is_accessible", { mode: "boolean" })
			.notNull()
			.default(false),
		isBookable: integer("is_bookable", { mode: "boolean" })
			.notNull()
			.default(false),
		...actionColumns,
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("spaces_location_code_active_idx")
			.on(table.locationId, table.code)
			.where(notDeleted(table.isDeleted)),
		index("spaces_floor_idx").on(table.floorId),
		index("spaces_floor_feature_idx")
			.on(table.floorId, table.featureId)
			.where(sql`${table.featureId} IS NOT NULL`),
		uniqueIndex("spaces_location_external_idx")
			.on(table.locationId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("spaces", table.id),
		lenBetween("spaces_code_len", table.code, 1, 32),
		lenBetween("spaces_name_len", table.name, 1, 150),
		lenBetween("spaces_type_len", table.spaceType, 1, 64),
		lenMax("spaces_feature_id_len", table.featureId, 128),
		check(
			"spaces_capacity_range",
			sql`${table.capacity} IS NULL OR ${table.capacity} BETWEEN 0 AND 50000`,
		),
		lenMax("spaces_desc_len", table.description, 2000),
		...actionChecks("spaces", table),
		jsonCheck("spaces_metadata_valid", table.metadata),
	],
);

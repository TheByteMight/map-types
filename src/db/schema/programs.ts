import { sql } from "drizzle-orm";
import {
	check,
	index,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { programStatuses } from "../../schemas/enums.ts";
import {
	actionChecks,
	actionColumns,
	auditColumns,
	hasExternalId,
	idCheck,
	idColumn,
	inListCheck,
	jsonCheck,
	lenBetween,
	lenBetweenNullable,
	lenMax,
	metadataColumn,
	notDeleted,
	softDeleteColumns,
	syncColumns,
	ulidColumn,
} from "./common.ts";
import { locations } from "./locations.ts";
import { venues } from "./venues.ts";

/** Semester, session, conference or any program laid over venue geometry. */
export const programs = sqliteTable(
	"programs",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		locationId: text("location_id").references(() => locations.id),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		description: text("description"),
		programType: text("program_type").notNull().default("general"),
		status: text("status", { enum: programStatuses })
			.notNull()
			.default("active"),
		startsAt: text("starts_at"),
		endsAt: text("ends_at"),
		...actionColumns,
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("programs_venue_slug_active_idx")
			.on(table.venueId, table.slug)
			.where(notDeleted(table.isDeleted)),
		index("programs_venue_status_idx").on(table.venueId, table.status),
		index("programs_location_idx")
			.on(table.locationId)
			.where(sql`${table.locationId} IS NOT NULL`),
		uniqueIndex("programs_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("programs", table.id),
		lenBetween("programs_slug_len", table.slug, 1, 80),
		lenBetween("programs_name_len", table.name, 1, 200),
		lenMax("programs_desc_len", table.description, 4000),
		lenBetween("programs_type_len", table.programType, 1, 64),
		inListCheck("programs_status_enum", table.status, programStatuses),
		lenBetweenNullable("programs_starts_at_len", table.startsAt, 10, 35),
		lenBetweenNullable("programs_ends_at_len", table.endsAt, 10, 35),
		check(
			"programs_period_order",
			sql`${table.startsAt} IS NULL OR ${table.endsAt} IS NULL OR ${table.startsAt} <= ${table.endsAt}`,
		),
		...actionChecks("programs", table),
		jsonCheck("programs_metadata_valid", table.metadata),
	],
);

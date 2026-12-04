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
	roleCheck,
	softDeleteColumns,
	syncColumns,
	ulidColumn,
} from "../../shared/db-columns.ts";
import {
	daysOfWeek,
	programStatuses,
	scheduleEventStatuses,
	weekParities,
} from "../../shared/enums.ts";
import { audiences, people, topics } from "../directory/schema.ts";
import { locations, spaces } from "../spatial/schema.ts";
import { venues } from "../venues/schema.ts";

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

/** Optional fixed time grid (bell schedule, session blocks). */
export const timeSlots = sqliteTable(
	"time_slots",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		slotNumber: integer("slot_number").notNull(),
		label: text("label"),
		startTime: text("start_time").notNull(),
		endTime: text("end_time").notNull(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("time_slots_venue_slot_active_idx")
			.on(table.venueId, table.slotNumber)
			.where(notDeleted(table.isDeleted)),
		uniqueIndex("time_slots_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("time_slots", table.id),
		check("time_slots_number_range", sql`${table.slotNumber} BETWEEN 1 AND 24`),
		lenMax("time_slots_label_len", table.label, 64),
		check("time_slots_start_len", sql`length(${table.startTime}) = 5`),
		check("time_slots_end_len", sql`length(${table.endTime}) = 5`),
		check("time_slots_order", sql`${table.startTime} < ${table.endTime}`),
	],
);

/**
 * Hybrid schedule entry: recurring grid (`time_slot_id` + `day_of_week`)
 * or exact interval (`starts_at` + `ends_at`).
 */
export const scheduleEvents = sqliteTable(
	"schedule_events",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		programId: text("program_id").references(() => programs.id),
		spaceId: ulidColumn("space_id").references(() => spaces.id),
		topicId: text("topic_id").references(() => topics.id),
		title: text("title"),
		description: text("description"),
		eventType: text("event_type").notNull().default("session"),
		status: text("status", { enum: scheduleEventStatuses })
			.notNull()
			.default("scheduled"),
		timeSlotId: text("time_slot_id").references(() => timeSlots.id),
		dayOfWeek: text("day_of_week", { enum: daysOfWeek }),
		weekParity: text("week_parity", { enum: weekParities })
			.notNull()
			.default("all"),
		startsAt: text("starts_at"),
		endsAt: text("ends_at"),
		note: text("note"),
		isBookable: integer("is_bookable", { mode: "boolean" })
			.notNull()
			.default(false),
		maxAttendees: integer("max_attendees"),
		...actionColumns,
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		index("schedule_events_space_recurring_idx").on(
			table.spaceId,
			table.dayOfWeek,
			table.weekParity,
		),
		index("schedule_events_space_time_idx").on(
			table.spaceId,
			table.startsAt,
			table.endsAt,
		),
		index("schedule_events_venue_time_idx").on(table.venueId, table.startsAt),
		index("schedule_events_program_idx")
			.on(table.programId)
			.where(sql`${table.programId} IS NOT NULL`),
		uniqueIndex("schedule_events_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("schedule_events", table.id),
		lenMax("schedule_events_title_len", table.title, 200),
		lenMax("schedule_events_desc_len", table.description, 2000),
		lenBetween("schedule_events_type_len", table.eventType, 1, 64),
		inListCheck(
			"schedule_events_status_enum",
			table.status,
			scheduleEventStatuses,
		),
		inListCheck("schedule_events_day_enum", table.dayOfWeek, daysOfWeek, true),
		inListCheck("schedule_events_parity_enum", table.weekParity, weekParities),
		lenBetweenNullable("schedule_events_starts_at_len", table.startsAt, 19, 35),
		lenBetweenNullable("schedule_events_ends_at_len", table.endsAt, 19, 35),
		lenMax("schedule_events_note_len", table.note, 500),
		check(
			"schedule_events_max_attendees",
			sql`${table.maxAttendees} IS NULL OR ${table.maxAttendees} >= 0`,
		),
		check(
			"schedule_events_time_mode",
			sql`(${table.timeSlotId} IS NOT NULL AND ${table.dayOfWeek} IS NOT NULL) OR (${table.startsAt} IS NOT NULL AND ${table.endsAt} IS NOT NULL AND ${table.startsAt} < ${table.endsAt})`,
		),
		check(
			"schedule_events_title_or_topic",
			sql`${table.title} IS NOT NULL OR ${table.topicId} IS NOT NULL`,
		),
		...actionChecks("schedule_events", table),
		jsonCheck("schedule_events_metadata_valid", table.metadata),
	],
);

export const scheduleEventPeople = sqliteTable(
	"schedule_event_people",
	{
		eventId: ulidColumn("event_id").references(() => scheduleEvents.id),
		personId: ulidColumn("person_id").references(() => people.id),
		role: text("role").notNull().default("speaker"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.eventId, table.personId] }),
		index("schedule_event_people_person_idx").on(table.personId),
		roleCheck("schedule_event_people_role_len", table.role),
	],
);

export const scheduleEventAudiences = sqliteTable(
	"schedule_event_audiences",
	{
		eventId: ulidColumn("event_id").references(() => scheduleEvents.id),
		audienceId: ulidColumn("audience_id").references(() => audiences.id),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.eventId, table.audienceId] }),
		index("schedule_event_audiences_audience_idx").on(table.audienceId),
	],
);

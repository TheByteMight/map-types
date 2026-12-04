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
	daysOfWeek,
	scheduleEventStatuses,
	weekParities,
} from "../../schemas/enums.ts";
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
import { audiences, people, topics } from "./directory.ts";
import { spaces } from "./locations.ts";
import { programs } from "./programs.ts";
import { venues } from "./venues.ts";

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

const roleCheck = (name: string, column: Parameters<typeof lenBetween>[1]) =>
	lenBetween(name, column, 1, 64);

export const spacePeople = sqliteTable(
	"space_people",
	{
		spaceId: ulidColumn("space_id").references(() => spaces.id),
		personId: ulidColumn("person_id").references(() => people.id),
		role: text("role").notNull().default("assigned"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.spaceId, table.personId] }),
		index("space_people_person_idx").on(table.personId),
		roleCheck("space_people_role_len", table.role),
	],
);

export const topicPeople = sqliteTable(
	"topic_people",
	{
		topicId: ulidColumn("topic_id").references(() => topics.id),
		personId: ulidColumn("person_id").references(() => people.id),
		role: text("role").notNull().default("primary"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.topicId, table.personId] }),
		index("topic_people_person_idx").on(table.personId),
		roleCheck("topic_people_role_len", table.role),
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

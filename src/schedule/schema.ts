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
import { institutions, rooms, teachers } from "../institution/schema";
import {
	auditColumns,
	softDeleteColumns,
	syncColumns,
	ulidColumn,
} from "../shared/schema";

export const studentGroups = sqliteTable(
	"student_groups",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		shortName: text("short_name"),
		faculty: text("faculty"),
		specialty: text("specialty"),
		courseYear: integer("course_year"),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("student_groups_institution_slug_idx").on(
			table.institutionId,
			table.slug,
		),
		index("student_groups_institution_idx").on(table.institutionId),
		check("student_groups_id_len", sql`length(${table.id}) = 26`),
		check(
			"student_groups_slug_len",
			sql`length(${table.slug}) BETWEEN 1 AND 64`,
		),
		check(
			"student_groups_name_len",
			sql`length(${table.name}) BETWEEN 1 AND 120`,
		),
		check(
			"student_groups_short_name_len",
			sql`${table.shortName} IS NULL OR length(${table.shortName}) <= 32`,
		),
		check(
			"student_groups_faculty_len",
			sql`${table.faculty} IS NULL OR length(${table.faculty}) <= 150`,
		),
		check(
			"student_groups_specialty_len",
			sql`${table.specialty} IS NULL OR length(${table.specialty}) <= 150`,
		),
		check(
			"student_groups_year_range",
			sql`${table.courseYear} IS NULL OR ${table.courseYear} BETWEEN 1 AND 12`,
		),
	],
);

export const subjects = sqliteTable(
	"subjects",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		code: text("code"),
		name: text("name").notNull(),
		shortName: text("short_name"),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		index("subjects_institution_idx").on(table.institutionId),
		check("subjects_id_len", sql`length(${table.id}) = 26`),
		check(
			"subjects_code_len",
			sql`${table.code} IS NULL OR length(${table.code}) <= 32`,
		),
		check("subjects_name_len", sql`length(${table.name}) BETWEEN 1 AND 200`),
		check(
			"subjects_short_name_len",
			sql`${table.shortName} IS NULL OR length(${table.shortName}) <= 40`,
		),
	],
);

export const subjectTeachers = sqliteTable(
	"subject_teachers",
	{
		subjectId: ulidColumn("subject_id").references(() => subjects.id),
		teacherId: ulidColumn("teacher_id").references(() => teachers.id),
		role: text("role").notNull().default("primary"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.subjectId, table.teacherId] }),
		index("subject_teachers_teacher_idx").on(table.teacherId),
		check(
			"subject_teachers_role_enum",
			sql`${table.role} IN ('primary', 'assistant')`,
		),
	],
);

export const timeSlots = sqliteTable(
	"time_slots",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		slotNumber: integer("slot_number").notNull(),
		startTime: text("start_time").notNull(),
		endTime: text("end_time").notNull(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("time_slots_institution_slot_idx").on(
			table.institutionId,
			table.slotNumber,
		),
		check("time_slots_id_len", sql`length(${table.id}) = 26`),
		check("time_slots_number_range", sql`${table.slotNumber} BETWEEN 1 AND 24`),
		check("time_slots_start_len", sql`length(${table.startTime}) = 5`),
		check("time_slots_end_len", sql`length(${table.endTime}) = 5`),
		check("time_slots_order", sql`${table.startTime} < ${table.endTime}`),
	],
);

export const scheduleEvents = sqliteTable(
	"schedule_events",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		roomId: ulidColumn("room_id").references(() => rooms.id),
		subjectId: ulidColumn("subject_id").references(() => subjects.id),
		timeSlotId: ulidColumn("time_slot_id").references(() => timeSlots.id),
		dayOfWeek: text("day_of_week").notNull(),
		weekParity: text("week_parity").notNull().default("all"),
		lessonType: text("lesson_type").notNull().default("lecture"),
		eventDate: text("event_date"),
		note: text("note"),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		index("schedule_events_room_day_idx").on(
			table.roomId,
			table.dayOfWeek,
			table.weekParity,
		),
		index("schedule_events_date_idx").on(table.eventDate),
		check("schedule_events_id_len", sql`length(${table.id}) = 26`),
		check(
			"schedule_events_day_enum",
			sql`${table.dayOfWeek} IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')`,
		),
		check(
			"schedule_events_parity_enum",
			sql`${table.weekParity} IN ('all', 'odd', 'even')`,
		),
		check(
			"schedule_events_lesson_enum",
			sql`${table.lessonType} IN ('lecture', 'practice', 'lab', 'seminar', 'exam', 'consultation', 'other')`,
		),
		check(
			"schedule_events_date_len",
			sql`${table.eventDate} IS NULL OR length(${table.eventDate}) = 10`,
		),
		check(
			"schedule_events_note_len",
			sql`${table.note} IS NULL OR length(${table.note}) <= 500`,
		),
	],
);

export const scheduleEventTeachers = sqliteTable(
	"schedule_event_teachers",
	{
		eventId: ulidColumn("event_id").references(() => scheduleEvents.id),
		teacherId: ulidColumn("teacher_id").references(() => teachers.id),
		role: text("role").notNull().default("primary"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.eventId, table.teacherId] }),
		index("schedule_event_teachers_teacher_idx").on(table.teacherId),
		check(
			"schedule_event_teachers_role_enum",
			sql`${table.role} IN ('primary', 'assistant')`,
		),
	],
);

export const scheduleEventGroups = sqliteTable(
	"schedule_event_groups",
	{
		eventId: ulidColumn("event_id").references(() => scheduleEvents.id),
		groupId: ulidColumn("group_id").references(() => studentGroups.id),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.eventId, table.groupId] }),
		index("schedule_event_groups_group_idx").on(table.groupId),
	],
);

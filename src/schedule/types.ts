import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import type { Room, Teacher } from "../institution/types";
import { entityIdSchema } from "../shared/types";
import {
	scheduleEventGroups,
	scheduleEvents,
	scheduleEventTeachers,
	studentGroups,
	subjects,
	subjectTeachers,
	timeSlots,
} from "./schema";

export const dayOfWeekSchema = z.enum([
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
	"sunday",
]);
export type DayOfWeek = z.infer<typeof dayOfWeekSchema>;

export const weekParitySchema = z.enum(["all", "odd", "even"]);
export type WeekParity = z.infer<typeof weekParitySchema>;

export const lessonTypeSchema = z.enum([
	"lecture",
	"practice",
	"lab",
	"seminar",
	"exam",
	"consultation",
	"other",
]);
export type LessonType = z.infer<typeof lessonTypeSchema>;

export const teachingRoleSchema = z.enum(["primary", "assistant"]);
export type TeachingRole = z.infer<typeof teachingRoleSchema>;

export const timeStringSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export type StudentGroup = InferSelectModel<typeof studentGroups>;
export type NewStudentGroup = InferInsertModel<typeof studentGroups>;

export type Subject = InferSelectModel<typeof subjects>;
export type NewSubject = InferInsertModel<typeof subjects>;

export type SubjectTeacher = InferSelectModel<typeof subjectTeachers>;
export type NewSubjectTeacher = InferInsertModel<typeof subjectTeachers>;

export type TimeSlot = InferSelectModel<typeof timeSlots>;
export type NewTimeSlot = InferInsertModel<typeof timeSlots>;

export type ScheduleEvent = InferSelectModel<typeof scheduleEvents>;
export type NewScheduleEvent = InferInsertModel<typeof scheduleEvents>;

export type ScheduleEventTeacher = InferSelectModel<
	typeof scheduleEventTeachers
>;
export type NewScheduleEventTeacher = InferInsertModel<
	typeof scheduleEventTeachers
>;

export type ScheduleEventGroup = InferSelectModel<typeof scheduleEventGroups>;
export type NewScheduleEventGroup = InferInsertModel<
	typeof scheduleEventGroups
>;

export const selectStudentGroupSchema = createSelectSchema(studentGroups);
export const insertStudentGroupSchema = createInsertSchema(studentGroups, {
	id: entityIdSchema,
	institutionId: entityIdSchema,
	slug: z.string().min(1).max(64),
	name: z.string().min(1).max(120),
	shortName: z.string().max(32).nullable().optional(),
	faculty: z.string().max(150).nullable().optional(),
	specialty: z.string().max(150).nullable().optional(),
	courseYear: z.number().int().min(1).max(12).nullable().optional(),
});

export const selectSubjectSchema = createSelectSchema(subjects);
export const insertSubjectSchema = createInsertSchema(subjects, {
	id: entityIdSchema,
	institutionId: entityIdSchema,
	code: z.string().max(32).nullable().optional(),
	name: z.string().min(1).max(200),
	shortName: z.string().max(40).nullable().optional(),
});

export const selectSubjectTeacherSchema = createSelectSchema(subjectTeachers);
export const insertSubjectTeacherSchema = createInsertSchema(subjectTeachers, {
	subjectId: entityIdSchema,
	teacherId: entityIdSchema,
	role: teachingRoleSchema,
});

export const selectTimeSlotSchema = createSelectSchema(timeSlots);
export const insertTimeSlotSchema = createInsertSchema(timeSlots, {
	id: entityIdSchema,
	institutionId: entityIdSchema,
	slotNumber: z.number().int().min(1).max(24),
	startTime: timeStringSchema,
	endTime: timeStringSchema,
});

export const selectScheduleEventSchema = createSelectSchema(scheduleEvents);
export const insertScheduleEventSchema = createInsertSchema(scheduleEvents, {
	id: entityIdSchema,
	institutionId: entityIdSchema,
	roomId: entityIdSchema,
	subjectId: entityIdSchema,
	timeSlotId: entityIdSchema,
	dayOfWeek: dayOfWeekSchema,
	weekParity: weekParitySchema,
	lessonType: lessonTypeSchema,
	eventDate: isoDateSchema.nullable().optional(),
	note: z.string().max(500).nullable().optional(),
});

export const selectScheduleEventTeacherSchema = createSelectSchema(
	scheduleEventTeachers,
);
export const insertScheduleEventTeacherSchema = createInsertSchema(
	scheduleEventTeachers,
	{
		eventId: entityIdSchema,
		teacherId: entityIdSchema,
		role: teachingRoleSchema,
	},
);

export const selectScheduleEventGroupSchema =
	createSelectSchema(scheduleEventGroups);
export const insertScheduleEventGroupSchema = createInsertSchema(
	scheduleEventGroups,
	{
		eventId: entityIdSchema,
		groupId: entityIdSchema,
	},
);

export interface ScheduleEventDetails extends ScheduleEvent {
	subject: Subject;
	room: Room;
	timeSlot: TimeSlot;
	teachers: Array<Teacher & { role: TeachingRole }>;
	groups: StudentGroup[];
}

export interface TeacherLocationStatus {
	teacherId: string;
	isBusy: boolean;
	currentRoomId: string | null;
	currentRoomCode: string | null;
	currentEventId: string | null;
	untilTime: string | null;
}

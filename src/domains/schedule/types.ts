import type { Audience, Person, Topic } from "../directory/types.ts";
import type { Space } from "../spatial/types.ts";
import type {
	programs,
	scheduleEventAudiences,
	scheduleEventPeople,
	scheduleEvents,
	timeSlots,
} from "./schema.ts";

export type Program = typeof programs.$inferSelect;
export type NewProgram = typeof programs.$inferInsert;

export type TimeSlot = typeof timeSlots.$inferSelect;
export type NewTimeSlot = typeof timeSlots.$inferInsert;

export type ScheduleEvent = typeof scheduleEvents.$inferSelect;
export type NewScheduleEvent = typeof scheduleEvents.$inferInsert;

export type ScheduleEventPerson = typeof scheduleEventPeople.$inferSelect;
export type NewScheduleEventPerson = typeof scheduleEventPeople.$inferInsert;

export type ScheduleEventAudience = typeof scheduleEventAudiences.$inferSelect;
export type NewScheduleEventAudience =
	typeof scheduleEventAudiences.$inferInsert;

export interface ScheduleEventDetails extends ScheduleEvent {
	topic: Topic | null;
	space: Space;
	timeSlot: TimeSlot | null;
	people: Array<Person & { role: string }>;
	audiences: Audience[];
}

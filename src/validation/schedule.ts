import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { z } from "zod";
import {
	scheduleEventAudiences,
	scheduleEventPeople,
	scheduleEvents,
	spacePeople,
	timeSlots,
	topicPeople,
} from "../db/schema/index.ts";
import {
	dayOfWeekSchema,
	scheduleEventStatusSchema,
	weekParitySchema,
} from "../schemas/enums.ts";
import { genericMetadataSchema } from "../schemas/metadata.ts";
import {
	hhmmTimeSchema,
	isoDateTimeSchema,
	typeKeySchema,
} from "../schemas/primitives.ts";
import { actionRefine, isSet, len, maxLen, ulid } from "./helpers.ts";

const metadata = () => genericMetadataSchema;

const timeSlotRefine = {
	id: ulid,
	venueId: ulid,
	slotNumber: (schema: z.ZodNumber) => schema.int().min(1).max(24),
	label: maxLen(64),
	startTime: () => hhmmTimeSchema,
	endTime: () => hhmmTimeSchema,
};

const checkSlotOrder = (
	value: { startTime?: string; endTime?: string },
	ctx: z.RefinementCtx,
) => {
	if (value.startTime && value.endTime && value.startTime >= value.endTime) {
		ctx.addIssue({
			code: "custom",
			path: ["endTime"],
			message: "endTime must be after startTime",
		});
	}
};

export const selectTimeSlotSchema = createSelectSchema(timeSlots);
export const insertTimeSlotSchema = createInsertSchema(
	timeSlots,
	timeSlotRefine,
).superRefine(checkSlotOrder);
export const updateTimeSlotSchema = createUpdateSchema(
	timeSlots,
	timeSlotRefine,
).superRefine(checkSlotOrder);

const eventRefine = {
	id: ulid,
	venueId: ulid,
	programId: ulid,
	spaceId: ulid,
	topicId: ulid,
	title: len(1, 200),
	description: maxLen(2000),
	eventType: () => typeKeySchema,
	status: () => scheduleEventStatusSchema,
	timeSlotId: ulid,
	dayOfWeek: () => dayOfWeekSchema,
	weekParity: () => weekParitySchema,
	startsAt: () => isoDateTimeSchema,
	endsAt: () => isoDateTimeSchema,
	note: maxLen(500),
	maxAttendees: (schema: z.ZodNumber) => schema.int().min(0),
	...actionRefine,
	metadata,
};

type EventShape = {
	timeSlotId?: string | null;
	dayOfWeek?: string | null;
	startsAt?: string | null;
	endsAt?: string | null;
	title?: string | null;
	topicId?: string | null;
};

/**
 * Mirrors the SQL CHECKs: recurring mode (`timeSlotId` + `dayOfWeek`) or exact
 * mode (`startsAt` < `endsAt`), and `title` or `topicId`.
 * For updates only touched groups of fields are validated.
 */
export const checkScheduleEvent = (
	value: EventShape,
	ctx: z.RefinementCtx,
	partial = false,
) => {
	const timeTouched =
		!partial ||
		[value.timeSlotId, value.dayOfWeek, value.startsAt, value.endsAt].some(
			(field) => field !== undefined,
		);
	if (timeTouched) {
		const recurring = isSet(value.timeSlotId) && isSet(value.dayOfWeek);
		const exact = isSet(value.startsAt) && isSet(value.endsAt);
		if (!recurring && !exact) {
			ctx.addIssue({
				code: "custom",
				path: ["startsAt"],
				message:
					"set timeSlotId + dayOfWeek (recurring) or startsAt + endsAt (exact)",
			});
		}
	}
	if (value.startsAt && value.endsAt && value.startsAt >= value.endsAt) {
		ctx.addIssue({
			code: "custom",
			path: ["endsAt"],
			message: "endsAt must be after startsAt",
		});
	}
	const nameTouched =
		!partial || value.title !== undefined || value.topicId !== undefined;
	if (nameTouched && !isSet(value.title) && !isSet(value.topicId)) {
		ctx.addIssue({
			code: "custom",
			path: ["title"],
			message: "title or topicId is required",
		});
	}
};

export const selectScheduleEventSchema = createSelectSchema(scheduleEvents, {
	metadata,
});
export const insertScheduleEventSchema = createInsertSchema(
	scheduleEvents,
	eventRefine,
).superRefine((value, ctx) => checkScheduleEvent(value, ctx));
export const updateScheduleEventSchema = createUpdateSchema(
	scheduleEvents,
	eventRefine,
).superRefine((value, ctx) => checkScheduleEvent(value, ctx, true));

const roleRefine = () => typeKeySchema;

const spacePeopleRefine = { spaceId: ulid, personId: ulid, role: roleRefine };
export const selectSpacePersonSchema = createSelectSchema(spacePeople);
export const insertSpacePersonSchema = createInsertSchema(
	spacePeople,
	spacePeopleRefine,
);
export const updateSpacePersonSchema = createUpdateSchema(
	spacePeople,
	spacePeopleRefine,
);

const topicPeopleRefine = { topicId: ulid, personId: ulid, role: roleRefine };
export const selectTopicPersonSchema = createSelectSchema(topicPeople);
export const insertTopicPersonSchema = createInsertSchema(
	topicPeople,
	topicPeopleRefine,
);
export const updateTopicPersonSchema = createUpdateSchema(
	topicPeople,
	topicPeopleRefine,
);

const eventPeopleRefine = { eventId: ulid, personId: ulid, role: roleRefine };
export const selectScheduleEventPersonSchema =
	createSelectSchema(scheduleEventPeople);
export const insertScheduleEventPersonSchema = createInsertSchema(
	scheduleEventPeople,
	eventPeopleRefine,
);
export const updateScheduleEventPersonSchema = createUpdateSchema(
	scheduleEventPeople,
	eventPeopleRefine,
);

const eventAudienceRefine = { eventId: ulid, audienceId: ulid };
export const selectScheduleEventAudienceSchema = createSelectSchema(
	scheduleEventAudiences,
);
export const insertScheduleEventAudienceSchema = createInsertSchema(
	scheduleEventAudiences,
	eventAudienceRefine,
);
export const updateScheduleEventAudienceSchema = createUpdateSchema(
	scheduleEventAudiences,
	eventAudienceRefine,
);

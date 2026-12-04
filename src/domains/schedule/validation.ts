import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { z } from "zod";
import {
	dayOfWeekSchema,
	programStatusSchema,
	scheduleEventStatusSchema,
	weekParitySchema,
} from "../../shared/enums.ts";
import {
	hhmmTimeSchema,
	isoDateOrDateTimeSchema,
	isoDateTimeSchema,
	typeKeySchema,
} from "../../shared/primitives.ts";
import {
	actionRefine,
	isSet,
	len,
	maxLen,
	metadataRefine,
	slugRefine,
	ulid,
} from "../../shared/validation-helpers.ts";
import {
	programs,
	scheduleEventAudiences,
	scheduleEventPeople,
	scheduleEvents,
	timeSlots,
} from "./schema.ts";

/**
 * Validates chronological order using parsed epoch timestamps (`Date.parse`).
 *
 * Persisted timestamps should be normalized to UTC (`Z`) so SQLite's
 * lexicographical `CHECK` constraints and `ORDER BY` queries agree with
 * real chronological order.
 */
const checkTimestampOrder = (
	startsAt: string | null | undefined,
	endsAt: string | null | undefined,
	ctx: z.RefinementCtx,
	allowEqual: boolean,
) => {
	if (!startsAt || !endsAt) return;
	const startMs = Date.parse(startsAt);
	const endMs = Date.parse(endsAt);
	if (Number.isNaN(startMs)) {
		ctx.addIssue({
			code: "custom",
			path: ["startsAt"],
			message: "startsAt must be a valid ISO 8601 date/time",
		});
		return;
	}
	if (Number.isNaN(endMs)) {
		ctx.addIssue({
			code: "custom",
			path: ["endsAt"],
			message: "endsAt must be a valid ISO 8601 date/time",
		});
		return;
	}
	const invalid = allowEqual ? startMs > endMs : startMs >= endMs;
	if (invalid) {
		ctx.addIssue({
			code: "custom",
			path: ["endsAt"],
			message: allowEqual
				? "endsAt must not be before startsAt"
				: "endsAt must be after startsAt",
		});
	}
};

const programRefine = {
	id: ulid,
	venueId: ulid,
	locationId: ulid,
	slug: slugRefine(80),
	name: len(1, 200),
	description: maxLen(4000),
	programType: () => typeKeySchema,
	status: () => programStatusSchema,
	startsAt: () => isoDateOrDateTimeSchema,
	endsAt: () => isoDateOrDateTimeSchema,
	...actionRefine,
	metadata: metadataRefine,
};

/**
 * Validates `Date.parse(startsAt) <= Date.parse(endsAt)` when both are present.
 * Store timestamps in UTC (`Z`) to align with SQLite's lexicographical CHECK.
 */
export const checkProgramPeriod = (
	value: { startsAt?: string | null; endsAt?: string | null },
	ctx: z.RefinementCtx,
) => checkTimestampOrder(value.startsAt, value.endsAt, ctx, true);

export const selectProgramSchema = createSelectSchema(programs, {
	metadata: metadataRefine,
});
export const insertProgramSchema = createInsertSchema(
	programs,
	programRefine,
).superRefine(checkProgramPeriod);
export const updateProgramSchema = createUpdateSchema(
	programs,
	programRefine,
).superRefine(checkProgramPeriod);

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
	metadata: metadataRefine,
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
 * mode (`Date.parse(startsAt) < Date.parse(endsAt)`), and `title` or `topicId`.
 * Store timestamps in UTC (`Z`) so SQLite's lexicographical CHECK and sorting
 * match chronological order. For updates only touched field groups are checked.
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
	checkTimestampOrder(value.startsAt, value.endsAt, ctx, false);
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
	metadata: metadataRefine,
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

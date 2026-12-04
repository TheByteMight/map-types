import { z } from "zod";
import { daysOfWeek } from "../../shared/enums.ts";
import { hhmmTimeSchema, isoDateSchema } from "../../shared/primitives.ts";

export const openingIntervalSchema = z.object({
	open: hhmmTimeSchema,
	close: hhmmTimeSchema,
});
export type OpeningInterval = z.infer<typeof openingIntervalSchema>;

/** Intervals for one day. Empty array means closed. */
export const dayIntervalsSchema = z.array(openingIntervalSchema).max(8);

export const openingExceptionSchema = z.object({
	date: isoDateSchema,
	closed: z.boolean().optional(),
	intervals: dayIntervalsSchema.optional(),
	note: z.string().max(200).optional(),
});
export type OpeningException = z.infer<typeof openingExceptionSchema>;

/** Shape of `locations.opening_hours_json`. */
export const openingHoursSchema = z.object({
	is24x7: z.boolean().optional(),
	regular: z.object(
		Object.fromEntries(
			daysOfWeek.map((day) => [day, dayIntervalsSchema.optional()]),
		) as Record<
			(typeof daysOfWeek)[number],
			z.ZodOptional<typeof dayIntervalsSchema>
		>,
	),
	exceptions: z.array(openingExceptionSchema).max(366).optional(),
});
export type OpeningHours = z.infer<typeof openingHoursSchema>;

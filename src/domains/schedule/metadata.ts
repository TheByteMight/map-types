import { z } from "zod";

/** `schedule_events.metadata` for the `event` preset. */
export const eventSessionMetadataSchema = z.object({
	language: z.string().min(2).max(16).optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
	subgroup: z.string().max(32).optional(),
});
export type EventSessionMetadata = z.infer<typeof eventSessionMetadataSchema>;

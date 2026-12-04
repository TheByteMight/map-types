import { z } from "zod";
import { urlSchema } from "./primitives.ts";

/** Default shape of every `metadata` JSON column. */
export const genericMetadataSchema = z.record(z.string(), z.unknown());
export type GenericMetadata = z.infer<typeof genericMetadataSchema>;

/** `audiences.metadata` for the `education` preset. */
export const educationAudienceMetadataSchema = z.object({
	faculty: z.string().max(150).optional(),
	specialty: z.string().max(150).optional(),
	courseYear: z.number().int().min(1).max(12).optional(),
});
export type EducationAudienceMetadata = z.infer<
	typeof educationAudienceMetadataSchema
>;

/** `people.metadata` for the `event` preset. */
export const eventPersonMetadataSchema = z.object({
	socialLinks: z.record(z.string(), urlSchema).optional(),
	languages: z.array(z.string().min(2).max(16)).max(16).optional(),
});
export type EventPersonMetadata = z.infer<typeof eventPersonMetadataSchema>;

/** `schedule_events.metadata` for the `event` preset. */
export const eventSessionMetadataSchema = z.object({
	language: z.string().min(2).max(16).optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
	subgroup: z.string().max(32).optional(),
});
export type EventSessionMetadata = z.infer<typeof eventSessionMetadataSchema>;

import { z } from "zod";
import { urlSchema } from "../../shared/primitives.ts";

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

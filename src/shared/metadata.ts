import { z } from "zod";

/** Default shape of every `metadata` JSON column. */
export const genericMetadataSchema = z.record(z.string(), z.unknown());
export type GenericMetadata = z.infer<typeof genericMetadataSchema>;

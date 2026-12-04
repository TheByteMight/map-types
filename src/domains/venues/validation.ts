import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { domainPresetSchema } from "../../shared/enums.ts";
import { localeSchema, urlSchema } from "../../shared/primitives.ts";
import {
	actionRefine,
	len,
	maxLen,
	metadataRefine,
	slugRefine,
	ulid,
} from "../../shared/validation-helpers.ts";
import { venueConfigSchema } from "./config.ts";
import { venues } from "./schema.ts";

const venueRefine = {
	id: ulid,
	slug: slugRefine(80),
	name: len(1, 200),
	shortName: maxLen(40),
	description: maxLen(2000),
	website: () => urlSchema.max(255),
	domainPreset: () => domainPresetSchema,
	defaultLocale: () => localeSchema,
	timezone: () =>
		z
			.string()
			.min(1)
			.max(64)
			.regex(/^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)*$/),
	...actionRefine,
	configJson: () => venueConfigSchema,
	metadata: metadataRefine,
};

export const selectVenueSchema = createSelectSchema(venues, {
	configJson: () => venueConfigSchema,
	metadata: metadataRefine,
});
export const insertVenueSchema = createInsertSchema(venues, venueRefine);
export const updateVenueSchema = createUpdateSchema(venues, venueRefine);

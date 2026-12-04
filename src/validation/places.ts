import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import {
	floors,
	locations,
	programs,
	spaces,
	venues,
} from "../db/schema/index.ts";
import {
	domainPresetSchema,
	locationTypeSchema,
	programStatusSchema,
} from "../schemas/enums.ts";
import { genericMetadataSchema } from "../schemas/metadata.ts";
import { openingHoursSchema } from "../schemas/opening-hours.ts";
import {
	isoDateOrDateTimeSchema,
	localeSchema,
	slugSchema,
	typeKeySchema,
	urlSchema,
} from "../schemas/primitives.ts";
import { venueConfigSchema } from "../schemas/venue-config.ts";
import { actionRefine, isSet, len, maxLen, ulid } from "./helpers.ts";

const metadata = () => genericMetadataSchema;
const slug = (max: number) => () => slugSchema.max(max);

const venueRefine = {
	id: ulid,
	slug: slug(80),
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
	metadata,
};

export const selectVenueSchema = createSelectSchema(venues, {
	configJson: () => venueConfigSchema,
	metadata,
});
export const insertVenueSchema = createInsertSchema(venues, venueRefine);
export const updateVenueSchema = createUpdateSchema(venues, venueRefine);

/** Coordinates are set as a pair: both numbers or both empty. */
export const checkCoordinatePair = (
	value: { lat?: number | null; lng?: number | null },
	ctx: z.RefinementCtx,
	partial = false,
) => {
	if (partial && value.lat === undefined && value.lng === undefined) return;
	if (isSet(value.lat) !== isSet(value.lng)) {
		ctx.addIssue({
			code: "custom",
			path: [isSet(value.lat) ? "lng" : "lat"],
			message: "lat and lng must be set together",
		});
	}
};

const locationRefine = {
	id: ulid,
	venueId: ulid,
	slug: slug(80),
	name: len(1, 150),
	address: maxLen(255),
	description: maxLen(4000),
	lat: (schema: z.ZodNumber) => schema.min(-90).max(90),
	lng: (schema: z.ZodNumber) => schema.min(-180).max(180),
	locationType: () => locationTypeSchema,
	mapGeojsonKey: maxLen(255),
	openingHoursJson: () => openingHoursSchema,
	...actionRefine,
	metadata,
};

export const selectLocationSchema = createSelectSchema(locations, {
	openingHoursJson: () => openingHoursSchema,
	metadata,
});
export const insertLocationSchema = createInsertSchema(
	locations,
	locationRefine,
).superRefine((value, ctx) => checkCoordinatePair(value, ctx));
export const updateLocationSchema = createUpdateSchema(
	locations,
	locationRefine,
).superRefine((value, ctx) => checkCoordinatePair(value, ctx, true));

const floorRefine = {
	id: ulid,
	locationId: ulid,
	levelNumber: (schema: z.ZodNumber) => schema.int().min(-20).max(200),
	name: len(1, 80),
	mapGeojsonKey: maxLen(255),
	metadata,
};

export const selectFloorSchema = createSelectSchema(floors, { metadata });
export const insertFloorSchema = createInsertSchema(floors, floorRefine);
export const updateFloorSchema = createUpdateSchema(floors, floorRefine);

const spaceRefine = {
	id: ulid,
	locationId: ulid,
	floorId: ulid,
	code: len(1, 32),
	name: len(1, 150),
	spaceType: () => typeKeySchema,
	featureId: maxLen(128),
	capacity: (schema: z.ZodNumber) => schema.int().min(0).max(50000),
	description: maxLen(2000),
	...actionRefine,
	metadata,
};

export const selectSpaceSchema = createSelectSchema(spaces, { metadata });
export const insertSpaceSchema = createInsertSchema(spaces, spaceRefine);
export const updateSpaceSchema = createUpdateSchema(spaces, spaceRefine);

const programRefine = {
	id: ulid,
	venueId: ulid,
	locationId: ulid,
	slug: slug(80),
	name: len(1, 200),
	description: maxLen(4000),
	programType: () => typeKeySchema,
	status: () => programStatusSchema,
	startsAt: () => isoDateOrDateTimeSchema,
	endsAt: () => isoDateOrDateTimeSchema,
	...actionRefine,
	metadata,
};

/** `starts_at <= ends_at` when both are present. */
const checkProgramPeriod = (
	value: { startsAt?: string | null; endsAt?: string | null },
	ctx: z.RefinementCtx,
) => {
	if (value.startsAt && value.endsAt && value.startsAt > value.endsAt) {
		ctx.addIssue({
			code: "custom",
			path: ["endsAt"],
			message: "endsAt must not be before startsAt",
		});
	}
};

export const selectProgramSchema = createSelectSchema(programs, { metadata });
export const insertProgramSchema = createInsertSchema(
	programs,
	programRefine,
).superRefine(checkProgramPeriod);
export const updateProgramSchema = createUpdateSchema(
	programs,
	programRefine,
).superRefine(checkProgramPeriod);

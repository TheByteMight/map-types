import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { z } from "zod";
import { locationTypeSchema } from "../../shared/enums.ts";
import { typeKeySchema } from "../../shared/primitives.ts";
import {
	actionRefine,
	isSet,
	len,
	maxLen,
	metadataRefine,
	slugRefine,
	ulid,
} from "../../shared/validation-helpers.ts";
import { openingHoursSchema } from "./opening-hours.ts";
import { floors, locations, spaces } from "./schema.ts";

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
	slug: slugRefine(80),
	name: len(1, 150),
	address: maxLen(255),
	description: maxLen(4000),
	lat: (schema: z.ZodNumber) => schema.min(-90).max(90),
	lng: (schema: z.ZodNumber) => schema.min(-180).max(180),
	locationType: () => locationTypeSchema,
	mapGeojsonKey: maxLen(255),
	openingHoursJson: () => openingHoursSchema,
	...actionRefine,
	metadata: metadataRefine,
};

export const selectLocationSchema = createSelectSchema(locations, {
	openingHoursJson: () => openingHoursSchema,
	metadata: metadataRefine,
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
	metadata: metadataRefine,
};

export const selectFloorSchema = createSelectSchema(floors, {
	metadata: metadataRefine,
});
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
	metadata: metadataRefine,
};

export const selectSpaceSchema = createSelectSchema(spaces, {
	metadata: metadataRefine,
});
export const insertSpaceSchema = createInsertSchema(spaces, spaceRefine);
export const updateSpaceSchema = createUpdateSchema(spaces, spaceRefine);

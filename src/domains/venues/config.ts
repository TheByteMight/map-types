import { z } from "zod";
import { hexColorSchema } from "../../shared/primitives.ts";

export const venueThemeSchema = z.looseObject({
	primary: hexColorSchema.optional(),
	secondary: hexColorSchema.optional(),
	accent: hexColorSchema.optional(),
	background: hexColorSchema.optional(),
	surface: hexColorSchema.optional(),
	text: hexColorSchema.optional(),
});
export type VenueTheme = z.infer<typeof venueThemeSchema>;

export const venueFeaturesSchema = z.object({
	aiChat: z.boolean().optional(),
	mode3d: z.boolean().optional(),
	panoramas: z.boolean().optional(),
	booking: z.boolean().optional(),
});
export type VenueFeatures = z.infer<typeof venueFeaturesSchema>;

/** Shape of `venues.config_json` (white-label settings). */
export const venueConfigSchema = z.object({
	theme: venueThemeSchema.optional(),
	features: venueFeaturesSchema.optional(),
	terminologyOverrides: z.record(z.string(), z.string().max(80)).optional(),
});
export type VenueConfig = z.infer<typeof venueConfigSchema>;

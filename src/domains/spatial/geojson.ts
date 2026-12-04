import type {
	Feature,
	FeatureCollection,
	LineString,
	Point,
	Polygon,
	Position,
} from "geojson";
import { z } from "zod";
import { typeKeySchema, ulidSchema } from "../../shared/primitives.ts";

export const geoCoordinatesSchema = z.object({
	lat: z.number().min(-90).max(90),
	lng: z.number().min(-180).max(180),
});
export type GeoCoordinates = z.infer<typeof geoCoordinatesSchema>;

export const positionSchema: z.ZodType<Position> = z.tuple([
	z.number(),
	z.number(),
]);

/** Polygon of a `spaces` row; `featureId` links it to `spaces.feature_id`. */
export const spaceFeaturePropertiesSchema = z.object({
	kind: z.literal("space"),
	featureId: z.string().min(1).max(128),
	spaceId: ulidSchema.optional(),
	spaceType: typeKeySchema.optional(),
	floorLevel: z.number().int(),
	height: z.number().positive().optional(),
	label: z.string().max(80).optional(),
});
export type SpaceFeatureProperties = z.infer<
	typeof spaceFeaturePropertiesSchema
>;

export const wallFeaturePropertiesSchema = z.object({
	kind: z.literal("wall"),
	floorLevel: z.number().int(),
	height: z.number().positive().optional(),
	thickness: z.number().positive().optional(),
});
export type WallFeatureProperties = z.infer<typeof wallFeaturePropertiesSchema>;

export const openingFeaturePropertiesSchema = z.object({
	kind: z.literal("opening"),
	openingType: z.enum(["door", "entrance", "stairs", "elevator"]),
	floorLevel: z.number().int(),
	spaceId: ulidSchema.optional(),
});
export type OpeningFeatureProperties = z.infer<
	typeof openingFeaturePropertiesSchema
>;

export const navNodeKindSchema = z.enum([
	"corridor",
	"space_entry",
	"stairs",
	"elevator",
	"entrance",
]);
export type NavNodeKind = z.infer<typeof navNodeKindSchema>;

export const navEdgeSchema = z.object({
	targetNodeId: z.string().min(1).max(64),
	weight: z.number().positive(),
	isAccessible: z.boolean().default(true),
});
export type NavEdge = z.infer<typeof navEdgeSchema>;

export const navNodePropertiesSchema = z.object({
	kind: z.literal("nav_node"),
	nodeId: z.string().min(1).max(64),
	nodeKind: navNodeKindSchema,
	floorLevel: z.number().int(),
	spaceId: ulidSchema.optional(),
	neighbors: z.array(navEdgeSchema),
});
export type NavNodeProperties = z.infer<typeof navNodePropertiesSchema>;

export type SpaceFeature = Feature<Polygon, SpaceFeatureProperties>;
export type WallFeature = Feature<LineString, WallFeatureProperties>;
export type OpeningFeature = Feature<LineString, OpeningFeatureProperties>;
export type NavNodeFeature = Feature<Point, NavNodeProperties>;

export type MapFeature =
	| SpaceFeature
	| WallFeature
	| OpeningFeature
	| NavNodeFeature;

export type LocationMapGeoJSON = FeatureCollection<
	Polygon | LineString | Point,
	| SpaceFeatureProperties
	| WallFeatureProperties
	| OpeningFeatureProperties
	| NavNodeProperties
> & {
	locationId: string;
	floorLevel?: number;
};

export const mapFeatureSchema = z.union([
	z.object({
		type: z.literal("Feature"),
		geometry: z.object({
			type: z.literal("Polygon"),
			coordinates: z.array(z.array(positionSchema).min(4)).min(1),
		}),
		properties: spaceFeaturePropertiesSchema,
	}),
	z.object({
		type: z.literal("Feature"),
		geometry: z.object({
			type: z.literal("LineString"),
			coordinates: z.array(positionSchema).min(2),
		}),
		properties: wallFeaturePropertiesSchema,
	}),
	z.object({
		type: z.literal("Feature"),
		geometry: z.object({
			type: z.literal("LineString"),
			coordinates: z.array(positionSchema).min(2),
		}),
		properties: openingFeaturePropertiesSchema,
	}),
	z.object({
		type: z.literal("Feature"),
		geometry: z.object({
			type: z.literal("Point"),
			coordinates: positionSchema,
		}),
		properties: navNodePropertiesSchema,
	}),
]);

export const locationMapGeoJSONSchema = z.object({
	type: z.literal("FeatureCollection"),
	locationId: ulidSchema,
	floorLevel: z.number().int().optional(),
	features: z.array(mapFeatureSchema),
});

export const routeSegmentSchema = z.object({
	floorLevel: z.number().int(),
	coordinates: z.array(positionSchema).min(2),
	nodeIds: z.array(z.string().min(1).max(64)).min(2),
});
export type RouteSegment = z.infer<typeof routeSegmentSchema>;

export const routePathSchema = z.object({
	locationId: ulidSchema,
	fromNodeId: z.string().min(1).max(64),
	toNodeId: z.string().min(1).max(64),
	totalDistance: z.number().nonnegative(),
	segments: z.array(routeSegmentSchema),
});
export type RoutePath = z.infer<typeof routePathSchema>;

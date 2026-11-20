import type {
  Feature,
  FeatureCollection,
  LineString,
  Point,
  Polygon,
  Position,
} from 'geojson';
import { z } from 'zod';
import { entityIdSchema } from '../shared/types';

export const geoCoordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
export type GeoCoordinates = z.infer<typeof geoCoordinatesSchema>;

export const positionSchema: z.ZodType<Position> = z.tuple([
  z.number(),
  z.number(),
]);

export const roomFeaturePropertiesSchema = z.object({
  kind: z.literal('room'),
  roomId: entityIdSchema,
  floorLevel: z.number().int(),
  height: z.number().positive().optional(),
  label: z.string().max(80).optional(),
});
export type RoomFeatureProperties = z.infer<typeof roomFeaturePropertiesSchema>;

export const wallFeaturePropertiesSchema = z.object({
  kind: z.literal('wall'),
  floorLevel: z.number().int(),
  height: z.number().positive().optional(),
  thickness: z.number().positive().optional(),
});
export type WallFeatureProperties = z.infer<typeof wallFeaturePropertiesSchema>;

export const openingFeaturePropertiesSchema = z.object({
  kind: z.literal('opening'),
  openingType: z.enum(['door', 'entrance', 'stairs', 'elevator']),
  floorLevel: z.number().int(),
  roomId: entityIdSchema.optional(),
});
export type OpeningFeatureProperties = z.infer<typeof openingFeaturePropertiesSchema>;

export const navNodeKindSchema = z.enum([
  'corridor',
  'room_entry',
  'stairs',
  'elevator',
  'entrance',
]);
export type NavNodeKind = z.infer<typeof navNodeKindSchema>;

export const navEdgeSchema = z.object({
  targetNodeId: z.string().min(1).max(64),
  weight: z.number().positive(),
  isAccessible: z.boolean().default(true),
});
export type NavEdge = z.infer<typeof navEdgeSchema>;

export const navNodePropertiesSchema = z.object({
  kind: z.literal('nav_node'),
  nodeId: z.string().min(1).max(64),
  nodeKind: navNodeKindSchema,
  floorLevel: z.number().int(),
  roomId: entityIdSchema.optional(),
  neighbors: z.array(navEdgeSchema),
});
export type NavNodeProperties = z.infer<typeof navNodePropertiesSchema>;

export type RoomFeature = Feature<Polygon, RoomFeatureProperties>;
export type WallFeature = Feature<LineString, WallFeatureProperties>;
export type OpeningFeature = Feature<LineString, OpeningFeatureProperties>;
export type NavNodeFeature = Feature<Point, NavNodeProperties>;

export type MapFeature =
  | RoomFeature
  | WallFeature
  | OpeningFeature
  | NavNodeFeature;

export type BuildingMapGeoJSON = FeatureCollection<
  Polygon | LineString | Point,
  RoomFeatureProperties | WallFeatureProperties | OpeningFeatureProperties | NavNodeProperties
> & {
  buildingId: string;
  floorLevel?: number;
};

export const mapFeatureSchema = z.union([
  z.object({
    type: z.literal('Feature'),
    geometry: z.object({
      type: z.literal('Polygon'),
      coordinates: z.array(z.array(positionSchema).min(4)).min(1),
    }),
    properties: roomFeaturePropertiesSchema,
  }),
  z.object({
    type: z.literal('Feature'),
    geometry: z.object({
      type: z.literal('LineString'),
      coordinates: z.array(positionSchema).min(2),
    }),
    properties: wallFeaturePropertiesSchema,
  }),
  z.object({
    type: z.literal('Feature'),
    geometry: z.object({
      type: z.literal('LineString'),
      coordinates: z.array(positionSchema).min(2),
    }),
    properties: openingFeaturePropertiesSchema,
  }),
  z.object({
    type: z.literal('Feature'),
    geometry: z.object({
      type: z.literal('Point'),
      coordinates: positionSchema,
    }),
    properties: navNodePropertiesSchema,
  }),
]);

export const buildingMapGeoJSONSchema = z.object({
  type: z.literal('FeatureCollection'),
  buildingId: entityIdSchema,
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
  buildingId: entityIdSchema,
  fromNodeId: z.string().min(1).max(64),
  toNodeId: z.string().min(1).max(64),
  totalDistance: z.number().nonnegative(),
  segments: z.array(routeSegmentSchema),
});
export type RoutePath = z.infer<typeof routePathSchema>;

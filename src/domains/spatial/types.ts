import type { Venue } from "../venues/types.ts";
import type { floors, locations, spaces } from "./schema.ts";

export type Location = typeof locations.$inferSelect;
export type NewLocation = typeof locations.$inferInsert;

export type Floor = typeof floors.$inferSelect;
export type NewFloor = typeof floors.$inferInsert;

export type Space = typeof spaces.$inferSelect;
export type NewSpace = typeof spaces.$inferInsert;

export interface VenueWithLocations extends Venue {
	locations: Location[];
}

export interface LocationWithFloors extends Location {
	floors: Floor[];
}

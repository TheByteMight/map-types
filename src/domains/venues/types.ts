import type { venues } from "./schema.ts";

export type Venue = typeof venues.$inferSelect;
export type NewVenue = typeof venues.$inferInsert;

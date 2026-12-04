/** Row types inferred from Drizzle tables. Type-only: no runtime code. */
import type * as db from "./db/schema/index.ts";

export type Venue = typeof db.venues.$inferSelect;
export type NewVenue = typeof db.venues.$inferInsert;
export type Location = typeof db.locations.$inferSelect;
export type NewLocation = typeof db.locations.$inferInsert;
export type Floor = typeof db.floors.$inferSelect;
export type NewFloor = typeof db.floors.$inferInsert;
export type Space = typeof db.spaces.$inferSelect;
export type NewSpace = typeof db.spaces.$inferInsert;
export type Program = typeof db.programs.$inferSelect;
export type NewProgram = typeof db.programs.$inferInsert;
export type Person = typeof db.people.$inferSelect;
export type NewPerson = typeof db.people.$inferInsert;
export type Topic = typeof db.topics.$inferSelect;
export type NewTopic = typeof db.topics.$inferInsert;
export type Audience = typeof db.audiences.$inferSelect;
export type NewAudience = typeof db.audiences.$inferInsert;
export type TimeSlot = typeof db.timeSlots.$inferSelect;
export type NewTimeSlot = typeof db.timeSlots.$inferInsert;
export type ScheduleEvent = typeof db.scheduleEvents.$inferSelect;
export type NewScheduleEvent = typeof db.scheduleEvents.$inferInsert;
export type SpacePerson = typeof db.spacePeople.$inferSelect;
export type NewSpacePerson = typeof db.spacePeople.$inferInsert;
export type TopicPerson = typeof db.topicPeople.$inferSelect;
export type NewTopicPerson = typeof db.topicPeople.$inferInsert;
export type ScheduleEventPerson = typeof db.scheduleEventPeople.$inferSelect;
export type NewScheduleEventPerson = typeof db.scheduleEventPeople.$inferInsert;
export type ScheduleEventAudience =
	typeof db.scheduleEventAudiences.$inferSelect;
export type NewScheduleEventAudience =
	typeof db.scheduleEventAudiences.$inferInsert;
export type Tag = typeof db.tags.$inferSelect;
export type NewTag = typeof db.tags.$inferInsert;
export type EntityTag = typeof db.entityTags.$inferSelect;
export type NewEntityTag = typeof db.entityTags.$inferInsert;
export type MediaAsset = typeof db.mediaAssets.$inferSelect;
export type NewMediaAsset = typeof db.mediaAssets.$inferInsert;
export type EntityMedia = typeof db.entityMedia.$inferSelect;
export type NewEntityMedia = typeof db.entityMedia.$inferInsert;
export type FaqItem = typeof db.faqItems.$inferSelect;
export type NewFaqItem = typeof db.faqItems.$inferInsert;
export type EntityTranslation = typeof db.entityTranslations.$inferSelect;
export type NewEntityTranslation = typeof db.entityTranslations.$inferInsert;

export interface VenueWithLocations extends Venue {
	locations: Location[];
}

export interface LocationWithFloors extends Location {
	floors: Floor[];
}

export interface SpaceDetails extends Space {
	people: Array<Person & { role: string }>;
	tags: Tag[];
}

export interface ScheduleEventDetails extends ScheduleEvent {
	topic: Topic | null;
	space: Space;
	timeSlot: TimeSlot | null;
	people: Array<Person & { role: string }>;
	audiences: Audience[];
}

export interface PersonLocationStatus {
	personId: string;
	isBusy: boolean;
	currentSpaceId: string | null;
	currentSpaceCode: string | null;
	currentEventId: string | null;
	until: string | null;
}

/** Minimal projection used by workers to prune orphaned R2 objects. */
export interface MediaCleanupCandidate {
	id: string;
	r2Key: string;
	deletedAt: string | null;
}

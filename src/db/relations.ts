import { relations } from "drizzle-orm";
import { faqItems, mediaAssets, tags } from "../domains/content/schema.ts";
import {
	audiences,
	people,
	spacePeople,
	topicPeople,
	topics,
} from "../domains/directory/schema.ts";
import { entityTranslations } from "../domains/i18n/schema.ts";
import {
	programs,
	scheduleEventAudiences,
	scheduleEventPeople,
	scheduleEvents,
	timeSlots,
} from "../domains/schedule/schema.ts";
import { floors, locations, spaces } from "../domains/spatial/schema.ts";
import { venues } from "../domains/venues/schema.ts";

export const venuesRelations = relations(venues, ({ many }) => ({
	locations: many(locations),
	programs: many(programs),
	people: many(people),
	topics: many(topics),
	audiences: many(audiences),
	timeSlots: many(timeSlots),
	scheduleEvents: many(scheduleEvents),
	tags: many(tags),
	mediaAssets: many(mediaAssets),
	faqItems: many(faqItems),
	translations: many(entityTranslations),
}));

export const locationsRelations = relations(locations, ({ one, many }) => ({
	venue: one(venues, { fields: [locations.venueId], references: [venues.id] }),
	floors: many(floors),
	spaces: many(spaces),
	programs: many(programs),
	faqItems: many(faqItems),
}));

export const floorsRelations = relations(floors, ({ one, many }) => ({
	location: one(locations, {
		fields: [floors.locationId],
		references: [locations.id],
	}),
	spaces: many(spaces),
}));

export const spacesRelations = relations(spaces, ({ one, many }) => ({
	location: one(locations, {
		fields: [spaces.locationId],
		references: [locations.id],
	}),
	floor: one(floors, { fields: [spaces.floorId], references: [floors.id] }),
	people: many(spacePeople),
	scheduleEvents: many(scheduleEvents),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
	venue: one(venues, { fields: [programs.venueId], references: [venues.id] }),
	location: one(locations, {
		fields: [programs.locationId],
		references: [locations.id],
	}),
	scheduleEvents: many(scheduleEvents),
}));

export const peopleRelations = relations(people, ({ one, many }) => ({
	venue: one(venues, { fields: [people.venueId], references: [venues.id] }),
	avatar: one(mediaAssets, {
		fields: [people.avatarMediaId],
		references: [mediaAssets.id],
	}),
	spaces: many(spacePeople),
	topics: many(topicPeople),
	scheduleEvents: many(scheduleEventPeople),
}));

export const topicsRelations = relations(topics, ({ one, many }) => ({
	venue: one(venues, { fields: [topics.venueId], references: [venues.id] }),
	people: many(topicPeople),
	scheduleEvents: many(scheduleEvents),
}));

export const audiencesRelations = relations(audiences, ({ one, many }) => ({
	venue: one(venues, { fields: [audiences.venueId], references: [venues.id] }),
	scheduleEvents: many(scheduleEventAudiences),
}));

export const timeSlotsRelations = relations(timeSlots, ({ one, many }) => ({
	venue: one(venues, { fields: [timeSlots.venueId], references: [venues.id] }),
	scheduleEvents: many(scheduleEvents),
}));

export const scheduleEventsRelations = relations(
	scheduleEvents,
	({ one, many }) => ({
		venue: one(venues, {
			fields: [scheduleEvents.venueId],
			references: [venues.id],
		}),
		program: one(programs, {
			fields: [scheduleEvents.programId],
			references: [programs.id],
		}),
		space: one(spaces, {
			fields: [scheduleEvents.spaceId],
			references: [spaces.id],
		}),
		topic: one(topics, {
			fields: [scheduleEvents.topicId],
			references: [topics.id],
		}),
		timeSlot: one(timeSlots, {
			fields: [scheduleEvents.timeSlotId],
			references: [timeSlots.id],
		}),
		people: many(scheduleEventPeople),
		audiences: many(scheduleEventAudiences),
	}),
);

export const spacePeopleRelations = relations(spacePeople, ({ one }) => ({
	space: one(spaces, {
		fields: [spacePeople.spaceId],
		references: [spaces.id],
	}),
	person: one(people, {
		fields: [spacePeople.personId],
		references: [people.id],
	}),
}));

export const topicPeopleRelations = relations(topicPeople, ({ one }) => ({
	topic: one(topics, {
		fields: [topicPeople.topicId],
		references: [topics.id],
	}),
	person: one(people, {
		fields: [topicPeople.personId],
		references: [people.id],
	}),
}));

export const scheduleEventPeopleRelations = relations(
	scheduleEventPeople,
	({ one }) => ({
		event: one(scheduleEvents, {
			fields: [scheduleEventPeople.eventId],
			references: [scheduleEvents.id],
		}),
		person: one(people, {
			fields: [scheduleEventPeople.personId],
			references: [people.id],
		}),
	}),
);

export const scheduleEventAudiencesRelations = relations(
	scheduleEventAudiences,
	({ one }) => ({
		event: one(scheduleEvents, {
			fields: [scheduleEventAudiences.eventId],
			references: [scheduleEvents.id],
		}),
		audience: one(audiences, {
			fields: [scheduleEventAudiences.audienceId],
			references: [audiences.id],
		}),
	}),
);

export const tagsRelations = relations(tags, ({ one }) => ({
	venue: one(venues, { fields: [tags.venueId], references: [venues.id] }),
}));

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
	venue: one(venues, {
		fields: [mediaAssets.venueId],
		references: [venues.id],
	}),
}));

export const faqItemsRelations = relations(faqItems, ({ one }) => ({
	venue: one(venues, { fields: [faqItems.venueId], references: [venues.id] }),
	location: one(locations, {
		fields: [faqItems.locationId],
		references: [locations.id],
	}),
}));

export const entityTranslationsRelations = relations(
	entityTranslations,
	({ one }) => ({
		venue: one(venues, {
			fields: [entityTranslations.venueId],
			references: [venues.id],
		}),
	}),
);

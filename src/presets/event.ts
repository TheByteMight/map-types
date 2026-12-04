import type { DomainPreset } from "./types.ts";

export const eventPreset = {
	id: "event",
	spaceTypes: [
		"stage",
		"booth",
		"hall",
		"food_court",
		"registration",
		"restroom",
		"info_point",
		"other",
	],
	eventTypes: ["keynote", "talk", "workshop", "panel", "activity", "break"],
	personTypes: ["speaker", "moderator", "organizer", "exhibitor", "staff"],
	personRoles: ["speaker", "moderator", "host", "responsible", "curator"],
	programTypes: ["conference", "festival", "exhibition", "workshop_series"],
	terminology: {
		venue: "terms.event.venue",
		location: "terms.event.location",
		space: "terms.event.space",
		person: "terms.event.person",
		topic: "terms.event.topic",
		audience: "terms.event.audience",
		program: "terms.event.program",
		scheduleEvent: "terms.event.scheduleEvent",
	},
	aiHints: {
		venue: "event",
		location: "pavilion",
		space: "stage",
		person: "speaker",
		topic: "track",
		audience: "ticket type",
		program: "event program",
		scheduleEvent: "session",
	},
} as const satisfies DomainPreset;

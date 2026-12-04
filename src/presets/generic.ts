import type { DomainPreset } from "./types.ts";

export const genericPreset = {
	id: "generic",
	spaceTypes: ["room", "area", "entrance", "restroom", "other"],
	eventTypes: ["session", "meeting", "activity", "other"],
	personTypes: ["member", "staff"],
	personRoles: ["assigned", "responsible"],
	programTypes: ["general"],
	terminology: {
		venue: "terms.generic.venue",
		location: "terms.generic.location",
		space: "terms.generic.space",
		person: "terms.generic.person",
		topic: "terms.generic.topic",
		audience: "terms.generic.audience",
		program: "terms.generic.program",
		scheduleEvent: "terms.generic.scheduleEvent",
	},
	aiHints: {
		venue: "venue",
		location: "location",
		space: "space",
		person: "person",
		topic: "topic",
		audience: "audience",
		program: "program",
		scheduleEvent: "event",
	},
} as const satisfies DomainPreset;

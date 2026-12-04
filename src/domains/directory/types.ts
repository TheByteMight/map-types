import type { Tag } from "../content/types.ts";
import type { Space } from "../spatial/types.ts";
import type {
	audiences,
	people,
	spacePeople,
	topicPeople,
	topics,
} from "./schema.ts";

export type Person = typeof people.$inferSelect;
export type NewPerson = typeof people.$inferInsert;

export type Topic = typeof topics.$inferSelect;
export type NewTopic = typeof topics.$inferInsert;

export type Audience = typeof audiences.$inferSelect;
export type NewAudience = typeof audiences.$inferInsert;

export type SpacePerson = typeof spacePeople.$inferSelect;
export type NewSpacePerson = typeof spacePeople.$inferInsert;

export type TopicPerson = typeof topicPeople.$inferSelect;
export type NewTopicPerson = typeof topicPeople.$inferInsert;

export interface SpaceDetails extends Space {
	people: Array<Person & { role: string }>;
	tags: Tag[];
}

export interface PersonLocationStatus {
	personId: string;
	isBusy: boolean;
	currentSpaceId: string | null;
	currentSpaceCode: string | null;
	currentEventId: string | null;
	until: string | null;
}

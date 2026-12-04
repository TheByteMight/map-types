import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { hexColorSchema, typeKeySchema } from "../../shared/primitives.ts";
import {
	len,
	maxLen,
	metadataRefine,
	slugRefine,
	ulid,
} from "../../shared/validation-helpers.ts";
import {
	audiences,
	people,
	spacePeople,
	topicPeople,
	topics,
} from "./schema.ts";

const personRefine = {
	id: ulid,
	venueId: ulid,
	slug: slugRefine(100),
	fullName: len(1, 150),
	headline: maxLen(150),
	affiliation: maxLen(150),
	personType: () => typeKeySchema,
	email: () => z.email().max(254),
	phone: maxLen(32),
	bio: maxLen(2000),
	avatarMediaId: ulid,
	metadata: metadataRefine,
};

export const selectPersonSchema = createSelectSchema(people, {
	metadata: metadataRefine,
});
export const insertPersonSchema = createInsertSchema(people, personRefine);
export const updatePersonSchema = createUpdateSchema(people, personRefine);

const topicRefine = {
	id: ulid,
	venueId: ulid,
	code: maxLen(32),
	name: len(1, 200),
	shortName: maxLen(40),
	description: maxLen(2000),
	color: () => hexColorSchema,
	metadata: metadataRefine,
};

export const selectTopicSchema = createSelectSchema(topics, {
	metadata: metadataRefine,
});
export const insertTopicSchema = createInsertSchema(topics, topicRefine);
export const updateTopicSchema = createUpdateSchema(topics, topicRefine);

const audienceRefine = {
	id: ulid,
	venueId: ulid,
	slug: slugRefine(64),
	name: len(1, 64),
	category: maxLen(150),
	metadata: metadataRefine,
};

export const selectAudienceSchema = createSelectSchema(audiences, {
	metadata: metadataRefine,
});
export const insertAudienceSchema = createInsertSchema(
	audiences,
	audienceRefine,
);
export const updateAudienceSchema = createUpdateSchema(
	audiences,
	audienceRefine,
);

const roleRefine = () => typeKeySchema;

const spacePeopleRefine = { spaceId: ulid, personId: ulid, role: roleRefine };
export const selectSpacePersonSchema = createSelectSchema(spacePeople);
export const insertSpacePersonSchema = createInsertSchema(
	spacePeople,
	spacePeopleRefine,
);
export const updateSpacePersonSchema = createUpdateSchema(
	spacePeople,
	spacePeopleRefine,
);

const topicPeopleRefine = { topicId: ulid, personId: ulid, role: roleRefine };
export const selectTopicPersonSchema = createSelectSchema(topicPeople);
export const insertTopicPersonSchema = createInsertSchema(
	topicPeople,
	topicPeopleRefine,
);
export const updateTopicPersonSchema = createUpdateSchema(
	topicPeople,
	topicPeopleRefine,
);

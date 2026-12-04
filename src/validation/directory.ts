import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { audiences, people, topics } from "../db/schema/index.ts";
import { genericMetadataSchema } from "../schemas/metadata.ts";
import {
	hexColorSchema,
	slugSchema,
	typeKeySchema,
} from "../schemas/primitives.ts";
import { len, maxLen, ulid } from "./helpers.ts";

const metadata = () => genericMetadataSchema;

const personRefine = {
	id: ulid,
	venueId: ulid,
	slug: () => slugSchema.max(100),
	fullName: len(1, 150),
	headline: maxLen(150),
	affiliation: maxLen(150),
	personType: () => typeKeySchema,
	email: () => z.email().max(254),
	phone: maxLen(32),
	bio: maxLen(2000),
	avatarMediaId: ulid,
	metadata,
};

export const selectPersonSchema = createSelectSchema(people, { metadata });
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
	metadata,
};

export const selectTopicSchema = createSelectSchema(topics, { metadata });
export const insertTopicSchema = createInsertSchema(topics, topicRefine);
export const updateTopicSchema = createUpdateSchema(topics, topicRefine);

const audienceRefine = {
	id: ulid,
	venueId: ulid,
	slug: () => slugSchema.max(64),
	name: len(1, 64),
	category: maxLen(150),
	metadata,
};

export const selectAudienceSchema = createSelectSchema(audiences, {
	metadata,
});
export const insertAudienceSchema = createInsertSchema(
	audiences,
	audienceRefine,
);
export const updateAudienceSchema = createUpdateSchema(
	audiences,
	audienceRefine,
);

import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { z } from "zod";
import {
	mediaEntityTypeSchema,
	mediaKindSchema,
	tagEntityTypeSchema,
} from "../../shared/enums.ts";
import { hexColorSchema } from "../../shared/primitives.ts";
import {
	len,
	maxLen,
	slugRefine,
	ulid,
} from "../../shared/validation-helpers.ts";
import {
	entityMedia,
	entityTags,
	faqItems,
	mediaAssets,
	tags,
} from "./schema.ts";

const tagRefine = {
	id: ulid,
	venueId: ulid,
	slug: slugRefine(64),
	label: len(1, 64),
	color: () => hexColorSchema,
};
export const selectTagSchema = createSelectSchema(tags);
export const insertTagSchema = createInsertSchema(tags, tagRefine);
export const updateTagSchema = createUpdateSchema(tags, tagRefine);

const entityTagRefine = {
	tagId: ulid,
	entityType: () => tagEntityTypeSchema,
	entityId: ulid,
};
export const selectEntityTagSchema = createSelectSchema(entityTags);
export const insertEntityTagSchema = createInsertSchema(
	entityTags,
	entityTagRefine,
);
export const updateEntityTagSchema = createUpdateSchema(
	entityTags,
	entityTagRefine,
);

const mediaAssetRefine = {
	id: ulid,
	venueId: ulid,
	r2Key: len(1, 512),
	kind: () => mediaKindSchema,
	mimeType: len(3, 128),
	sizeBytes: (schema: z.ZodNumber) => schema.int().nonnegative(),
	altText: maxLen(300),
};
export const selectMediaAssetSchema = createSelectSchema(mediaAssets);
export const insertMediaAssetSchema = createInsertSchema(
	mediaAssets,
	mediaAssetRefine,
);
export const updateMediaAssetSchema = createUpdateSchema(
	mediaAssets,
	mediaAssetRefine,
);

const entityMediaRefine = {
	mediaId: ulid,
	entityType: () => mediaEntityTypeSchema,
	entityId: ulid,
};
export const selectEntityMediaSchema = createSelectSchema(entityMedia);
export const insertEntityMediaSchema = createInsertSchema(
	entityMedia,
	entityMediaRefine,
);
export const updateEntityMediaSchema = createUpdateSchema(
	entityMedia,
	entityMediaRefine,
);

const faqRefine = {
	id: ulid,
	venueId: ulid,
	locationId: ulid,
	question: len(1, 300),
	answer: len(1, 4000),
	category: maxLen(64),
};
export const selectFaqItemSchema = createSelectSchema(faqItems);
export const insertFaqItemSchema = createInsertSchema(faqItems, faqRefine);
export const updateFaqItemSchema = createUpdateSchema(faqItems, faqRefine);

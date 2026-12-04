import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { z } from "zod";
import {
	entityMedia,
	entityTags,
	entityTranslations,
	faqItems,
	mediaAssets,
	tags,
} from "../db/schema/index.ts";
import {
	mediaEntityTypeSchema,
	mediaKindSchema,
	tagEntityTypeSchema,
} from "../schemas/enums.ts";
import {
	hexColorSchema,
	localeSchema,
	slugSchema,
} from "../schemas/primitives.ts";
import { translationFieldsSchema } from "../schemas/translations.ts";
import { len, maxLen, ulid } from "./helpers.ts";

const tagRefine = {
	id: ulid,
	venueId: ulid,
	slug: () => slugSchema.max(64),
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

/** Validates `fieldsJson` against the field set of its `entityType`. */
const checkTranslationFields = (
	value: { entityType?: string; fieldsJson?: unknown },
	ctx: z.RefinementCtx,
) => {
	if (value.entityType === undefined || value.fieldsJson === undefined) return;
	const result = translationFieldsSchema.safeParse({
		entityType: value.entityType,
		fieldsJson: value.fieldsJson,
	});
	if (result.success) return;
	for (const issue of result.error.issues) {
		ctx.addIssue({
			code: "custom",
			path: issue.path[0] === "entityType" ? ["entityType"] : issue.path,
			message: issue.message,
		});
	}
};

const translationRefine = {
	venueId: ulid,
	entityId: ulid,
	locale: () => localeSchema,
};
export const selectEntityTranslationSchema =
	createSelectSchema(entityTranslations);
export const insertEntityTranslationSchema = createInsertSchema(
	entityTranslations,
	translationRefine,
).superRefine(checkTranslationFields);
export const updateEntityTranslationSchema = createUpdateSchema(
	entityTranslations,
	translationRefine,
).superRefine(checkTranslationFields);

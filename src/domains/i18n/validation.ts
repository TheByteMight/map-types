import {
	createInsertSchema,
	createSelectSchema,
	createUpdateSchema,
} from "drizzle-zod";
import type { z } from "zod";
import { localeSchema } from "../../shared/primitives.ts";
import { ulid } from "../../shared/validation-helpers.ts";
import { translationFieldsSchema } from "./fields.ts";
import { entityTranslations } from "./schema.ts";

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

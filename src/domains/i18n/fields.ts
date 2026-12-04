import { z } from "zod";

const str = (max: number) => z.string().min(1).max(max).optional();

const fields = {
	venue: z.strictObject({
		name: str(200),
		shortName: str(40),
		description: str(2000),
		actionLabel: str(80),
	}),
	location: z.strictObject({
		name: str(150),
		address: str(255),
		description: str(4000),
		actionLabel: str(80),
	}),
	floor: z.strictObject({ name: str(80) }),
	space: z.strictObject({
		name: str(150),
		description: str(2000),
		actionLabel: str(80),
	}),
	person: z.strictObject({
		fullName: str(150),
		headline: str(150),
		affiliation: str(150),
		bio: str(2000),
	}),
	topic: z.strictObject({
		name: str(200),
		shortName: str(40),
		description: str(2000),
	}),
	audience: z.strictObject({ name: str(64), category: str(150) }),
	program: z.strictObject({
		name: str(200),
		description: str(4000),
		actionLabel: str(80),
	}),
	schedule_event: z.strictObject({
		title: str(200),
		description: str(2000),
		note: str(500),
		actionLabel: str(80),
	}),
	faq_item: z.strictObject({ question: str(300), answer: str(4000) }),
	tag: z.strictObject({ label: str(64) }),
};

/** Per-entity translatable field schemas, keyed by `entity_type`. */
export const translationFieldSchemas = fields;

const nonEmpty = (value: object) => Object.keys(value).length > 0;

/** `entity_translations.fields_json` discriminated by `entityType`. */
export const translationFieldsSchema = z.discriminatedUnion("entityType", [
	z.object({
		entityType: z.literal("venue"),
		fieldsJson: fields.venue.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("location"),
		fieldsJson: fields.location.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("floor"),
		fieldsJson: fields.floor.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("space"),
		fieldsJson: fields.space.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("person"),
		fieldsJson: fields.person.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("topic"),
		fieldsJson: fields.topic.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("audience"),
		fieldsJson: fields.audience.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("program"),
		fieldsJson: fields.program.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("schedule_event"),
		fieldsJson: fields.schedule_event.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("faq_item"),
		fieldsJson: fields.faq_item.refine(nonEmpty),
	}),
	z.object({
		entityType: z.literal("tag"),
		fieldsJson: fields.tag.refine(nonEmpty),
	}),
]);
export type TranslationPayload = z.infer<typeof translationFieldsSchema>;

/** Union of every translatable field bag (type of `fields_json`). */
export type TranslationFields = TranslationPayload["fieldsJson"];

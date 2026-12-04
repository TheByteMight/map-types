import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	insertEntityTranslationSchema,
	translationFieldsSchema,
} from "../src/domains/i18n/index.ts";
import {
	type TranslationEntityType,
	translationEntityTypes,
} from "../src/shared/index.ts";
import { SPACE_ID, VENUE_ID } from "./fixtures.ts";

const validFields: Record<TranslationEntityType, Record<string, string>> = {
	venue: { name: "University", shortName: "Uni", actionLabel: "Apply" },
	location: { name: "Hall", address: "1 Main St", description: "Main hall" },
	floor: { name: "Ground floor" },
	space: { name: "Room 101", description: "Lecture room" },
	person: { fullName: "Jane Doe", headline: "Dr.", bio: "Bio" },
	topic: { name: "Algebra", shortName: "Alg" },
	audience: { name: "CS-21", category: "Faculty" },
	program: { name: "Fall", description: "Semester" },
	schedule_event: { title: "Talk", note: "Bring ID" },
	faq_item: { question: "Where?", answer: "Here" },
	tag: { label: "Accessible" },
};

describe("translationFieldsSchema", () => {
	it("covers every entity type", () => {
		assert.deepEqual(
			Object.keys(validFields).sort(),
			[...translationEntityTypes].sort(),
		);
	});

	for (const entityType of translationEntityTypes) {
		it(`accepts valid fields for ${entityType}`, () => {
			const result = translationFieldsSchema.safeParse({
				entityType,
				fieldsJson: validFields[entityType],
			});
			assert.equal(result.success, true);
		});

		it(`rejects unknown fields for ${entityType}`, () => {
			const result = translationFieldsSchema.safeParse({
				entityType,
				fieldsJson: { unknownField: "x" },
			});
			assert.equal(result.success, false);
		});
	}

	it("rejects fields that belong to another entity type", () => {
		assert.equal(
			translationFieldsSchema.safeParse({
				entityType: "floor",
				fieldsJson: { address: "x" },
			}).success,
			false,
		);
	});

	it("rejects empty, over-long and non-string values", () => {
		assert.equal(
			translationFieldsSchema.safeParse({
				entityType: "tag",
				fieldsJson: {},
			}).success,
			false,
		);
		assert.equal(
			translationFieldsSchema.safeParse({
				entityType: "venue",
				fieldsJson: { shortName: "x".repeat(41) },
			}).success,
			false,
		);
		assert.equal(
			translationFieldsSchema.safeParse({
				entityType: "venue",
				fieldsJson: { name: 42 },
			}).success,
			false,
		);
	});

	it("rejects unknown entity types", () => {
		assert.equal(
			translationFieldsSchema.safeParse({
				entityType: "building",
				fieldsJson: { name: "x" },
			}).success,
			false,
		);
	});
});

describe("insertEntityTranslationSchema", () => {
	const row = {
		venueId: VENUE_ID,
		entityId: SPACE_ID,
		locale: "en",
		entityType: "space",
		fieldsJson: { name: "Room 101" },
	};

	it("accepts a valid row", () => {
		assert.equal(insertEntityTranslationSchema.safeParse(row).success, true);
	});

	it("rejects fieldsJson that mismatches entityType", () => {
		assert.equal(
			insertEntityTranslationSchema.safeParse({
				...row,
				fieldsJson: { fullName: "Jane" },
			}).success,
			false,
		);
	});

	it("rejects bad locale and unknown entity type", () => {
		assert.equal(
			insertEntityTranslationSchema.safeParse({ ...row, locale: "x" }).success,
			false,
		);
		assert.equal(
			insertEntityTranslationSchema.safeParse({ ...row, entityType: "room" })
				.success,
			false,
		);
	});
});

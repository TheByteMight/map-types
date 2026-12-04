import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	insertProgramSchema,
	insertScheduleEventSchema,
	updateProgramSchema,
	updateScheduleEventSchema,
} from "../src/domains/schedule/index.ts";
import {
	EVENT_ID,
	SLOT_ID,
	SPACE_ID,
	TOPIC_ID,
	ulid,
	VENUE_ID,
} from "./fixtures.ts";

const base = { id: EVENT_ID, venueId: VENUE_ID, spaceId: SPACE_ID };
const recurring = { timeSlotId: SLOT_ID, dayOfWeek: "monday" };
const exact = {
	startsAt: "2026-09-01T10:00:00Z",
	endsAt: "2026-09-01T11:00:00Z",
};

describe("insertScheduleEventSchema", () => {
	it("accepts recurring mode", () => {
		const result = insertScheduleEventSchema.safeParse({
			...base,
			...recurring,
			topicId: TOPIC_ID,
		});
		assert.equal(result.success, true);
	});

	it("accepts exact mode", () => {
		const result = insertScheduleEventSchema.safeParse({
			...base,
			...exact,
			title: "Keynote",
			eventType: "keynote",
		});
		assert.equal(result.success, true);
	});

	it("rejects when neither time mode is set", () => {
		const result = insertScheduleEventSchema.safeParse({
			...base,
			title: "No time",
		});
		assert.equal(result.success, false);
	});

	it("rejects a half-filled recurring mode", () => {
		const result = insertScheduleEventSchema.safeParse({
			...base,
			timeSlotId: SLOT_ID,
			title: "No day",
		});
		assert.equal(result.success, false);
	});

	it("rejects startsAt >= endsAt", () => {
		for (const endsAt of ["2026-09-01T10:00:00Z", "2026-09-01T09:00:00Z"]) {
			const result = insertScheduleEventSchema.safeParse({
				...base,
				startsAt: "2026-09-01T10:00:00Z",
				endsAt,
				title: "Bad range",
			});
			assert.equal(result.success, false);
		}
	});

	it("rejects missing both title and topicId", () => {
		const result = insertScheduleEventSchema.safeParse({
			...base,
			...exact,
		});
		assert.equal(result.success, false);
	});

	it("accepts open-ended event types and rejects invalid keys", () => {
		const ok = insertScheduleEventSchema.safeParse({
			...base,
			...exact,
			title: "Jam",
			eventType: "hackathon_round",
		});
		const bad = insertScheduleEventSchema.safeParse({
			...base,
			...exact,
			title: "Jam",
			eventType: "Not A Key",
		});
		assert.equal(ok.success, true);
		assert.equal(bad.success, false);
	});

	it("rejects invalid ids and unknown day names", () => {
		assert.equal(
			insertScheduleEventSchema.safeParse({
				...base,
				spaceId: "short",
				...exact,
				title: "x",
			}).success,
			false,
		);
		assert.equal(
			insertScheduleEventSchema.safeParse({
				...base,
				timeSlotId: SLOT_ID,
				dayOfWeek: "funday",
				title: "x",
			}).success,
			false,
		);
		assert.equal(ulid("Z").length, 26);
	});
});

describe("updateScheduleEventSchema", () => {
	it("allows partial patches that do not touch grouped rules", () => {
		assert.equal(
			updateScheduleEventSchema.safeParse({ note: "Moved" }).success,
			true,
		);
	});

	it("validates touched time fields", () => {
		assert.equal(
			updateScheduleEventSchema.safeParse({ startsAt: exact.startsAt }).success,
			false,
		);
		assert.equal(
			updateScheduleEventSchema.safeParse({
				startsAt: exact.endsAt,
				endsAt: exact.startsAt,
			}).success,
			false,
		);
		assert.equal(updateScheduleEventSchema.safeParse(exact).success, true);
	});

	it("rejects clearing both title and topicId", () => {
		assert.equal(
			updateScheduleEventSchema.safeParse({ title: null, topicId: null })
				.success,
			false,
		);
	});
});

describe("timestamp ordering with timezone offsets", () => {
	it("accepts schedule events where startsAt < endsAt across offsets", () => {
		// 12:00+03:00 is 09:00Z, which is before 10:00Z
		const result = insertScheduleEventSchema.safeParse({
			...base,
			startsAt: "2026-09-01T12:00:00+03:00",
			endsAt: "2026-09-01T10:00:00Z",
			title: "Offset talk",
		});
		assert.equal(result.success, true);
	});

	it("rejects schedule events where startsAt >= endsAt across offsets", () => {
		// 11:00+02:00 is 09:00Z, which is before 10:00Z
		const result = insertScheduleEventSchema.safeParse({
			...base,
			startsAt: "2026-09-01T10:00:00Z",
			endsAt: "2026-09-01T11:00:00+02:00",
			title: "Reversed offset talk",
		});
		assert.equal(result.success, false);
	});

	it("rejects invalid calendar dates that match ISO regex", () => {
		const result = insertScheduleEventSchema.safeParse({
			...base,
			startsAt: "2026-13-01T10:00:00Z",
			endsAt: "2026-13-01T11:00:00Z",
			title: "Invalid month",
		});
		assert.equal(result.success, false);
	});

	it("validates program period using parsed timestamps", () => {
		const programBase = {
			id: ulid("P"),
			venueId: VENUE_ID,
			slug: "fall-2026",
			name: "Fall 2026",
		};
		assert.equal(
			insertProgramSchema.safeParse({
				...programBase,
				startsAt: "2026-09-01",
				endsAt: "2026-09-01",
			}).success,
			true,
		);
		assert.equal(
			insertProgramSchema.safeParse({
				...programBase,
				startsAt: "2026-09-01T12:00:00+03:00",
				endsAt: "2026-09-01T09:00:00Z",
			}).success,
			true,
		);
		assert.equal(
			insertProgramSchema.safeParse({
				...programBase,
				startsAt: "2026-09-01T10:00:00Z",
				endsAt: "2026-09-01T11:00:00+02:00",
			}).success,
			false,
		);
		assert.equal(
			updateProgramSchema.safeParse({
				startsAt: "2026-12-31",
				endsAt: "2026-09-01",
			}).success,
			false,
		);
	});
});

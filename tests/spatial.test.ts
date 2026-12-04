import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	insertLocationSchema,
	updateLocationSchema,
} from "../src/domains/spatial/index.ts";
import { LOCATION_ID, VENUE_ID } from "./fixtures.ts";

const base = {
	id: LOCATION_ID,
	venueId: VENUE_ID,
	slug: "main-hall",
	name: "Main Hall",
};

describe("insertLocationSchema", () => {
	it("accepts both coordinates", () => {
		assert.equal(
			insertLocationSchema.safeParse({ ...base, lat: 50.45, lng: 30.52 })
				.success,
			true,
		);
	});

	it("accepts both coordinates null or omitted", () => {
		assert.equal(
			insertLocationSchema.safeParse({ ...base, lat: null, lng: null }).success,
			true,
		);
		assert.equal(insertLocationSchema.safeParse(base).success, true);
	});

	it("rejects a single coordinate", () => {
		assert.equal(
			insertLocationSchema.safeParse({ ...base, lat: 50.45 }).success,
			false,
		);
		assert.equal(
			insertLocationSchema.safeParse({ ...base, lat: null, lng: 30.5 }).success,
			false,
		);
	});

	it("rejects out-of-range coordinates and unknown location types", () => {
		assert.equal(
			insertLocationSchema.safeParse({ ...base, lat: 91, lng: 0 }).success,
			false,
		);
		assert.equal(
			insertLocationSchema.safeParse({ ...base, locationType: "space" })
				.success,
			false,
		);
	});

	it("validates openingHoursJson", () => {
		const ok = insertLocationSchema.safeParse({
			...base,
			openingHoursJson: {
				regular: { monday: [{ open: "08:00", close: "20:00" }], sunday: [] },
				exceptions: [{ date: "2026-12-25", closed: true, note: "Holiday" }],
			},
		});
		assert.equal(ok.success, true);
		const open24 = insertLocationSchema.safeParse({
			...base,
			openingHoursJson: { is24x7: true, regular: {} },
		});
		assert.equal(open24.success, true);
		const badTime = insertLocationSchema.safeParse({
			...base,
			openingHoursJson: {
				regular: { monday: [{ open: "8am", close: "20:00" }] },
			},
		});
		assert.equal(badTime.success, false);
		const badDay = insertLocationSchema.safeParse({
			...base,
			openingHoursJson: { regular: { monday: "open" } },
		});
		assert.equal(badDay.success, false);
	});
});

describe("updateLocationSchema", () => {
	it("allows patches without coordinates and rejects half pairs", () => {
		assert.equal(updateLocationSchema.safeParse({ name: "New" }).success, true);
		assert.equal(updateLocationSchema.safeParse({ lng: 10 }).success, false);
		assert.equal(
			updateLocationSchema.safeParse({ lat: null, lng: null }).success,
			true,
		);
	});
});

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
	EVENT_ID,
	FLOOR_ID,
	LOCATION_ID,
	SLOT_ID,
	SPACE_ID,
	ulid,
	VENUE_ID,
} from "./fixtures.ts";

const migrationsDir = fileURLToPath(new URL("../migrations/", import.meta.url));

const migrationFiles = readdirSync(migrationsDir)
	.filter((file) => file.endsWith(".sql"))
	.sort();

const stripSqlComments = (sql: string): string => sql.replace(/--[^\n]*/g, "");

const createDb = (): DatabaseSync => {
	const db = new DatabaseSync(":memory:");
	db.exec("PRAGMA foreign_keys = ON");
	for (const file of migrationFiles) {
		const sql = readFileSync(`${migrationsDir}${file}`, "utf8");
		for (const statement of sql.split("--> statement-breakpoint")) {
			db.exec(statement);
		}
	}
	return db;
};

/** Runs a statement and returns the error message, or null on success. */
const attempt = (db: DatabaseSync, sql: string): string | null => {
	try {
		db.exec(sql);
		return null;
	} catch (error) {
		return error instanceof Error ? error.message : String(error);
	}
};

const seed = (db: DatabaseSync) => {
	db.exec(`
		INSERT INTO venues (id, slug, name) VALUES ('${VENUE_ID}', 'uni', 'University');
		INSERT INTO locations (id, venue_id, slug, name) VALUES ('${LOCATION_ID}', '${VENUE_ID}', 'main', 'Main');
		INSERT INTO floors (id, location_id, level_number, name) VALUES ('${FLOOR_ID}', '${LOCATION_ID}', 1, 'First');
		INSERT INTO spaces (id, location_id, floor_id, code, name, space_type) VALUES ('${SPACE_ID}', '${LOCATION_ID}', '${FLOOR_ID}', '101', 'Room', 'anything_goes');
		INSERT INTO time_slots (id, venue_id, slot_number, start_time, end_time) VALUES ('${SLOT_ID}', '${VENUE_ID}', 1, '08:30', '09:50');
	`);
};

const eventInsert = (columns: string, values: string, id = EVENT_ID) =>
	`INSERT INTO schedule_events (id, venue_id, space_id, ${columns}) VALUES ('${id}', '${VENUE_ID}', '${SPACE_ID}', ${values})`;

const tableNames = (db: DatabaseSync): string[] =>
	db
		.prepare(
			"SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
		)
		.all()
		.map((row) => String(row.name));

describe("subdomain migrations", () => {
	it("defines the six ordered subdomain migrations", () => {
		assert.deepEqual(migrationFiles, [
			"0000_venues.sql",
			"0001_spatial.sql",
			"0002_content.sql",
			"0003_directory.sql",
			"0004_schedule.sql",
			"0005_i18n.sql",
		]);
	});

	it("documents every table with SQL comments", () => {
		for (const file of migrationFiles) {
			const sql = readFileSync(`${migrationsDir}${file}`, "utf8");
			const createdTables = [...sql.matchAll(/CREATE TABLE `(\w+)`/g)].map(
				(match) => match[1],
			);
			assert.ok(createdTables.length > 0, `${file} creates at least one table`);
			for (const table of createdTables) {
				assert.match(
					sql,
					new RegExp(`^-- Table: ${table}$`, "m"),
					`${file} documents table ${table}`,
				);
			}
		}
	});

	it("creates exactly the expected tables", () => {
		const db = createDb();
		assert.deepEqual(tableNames(db), [
			"audiences",
			"entity_media",
			"entity_tags",
			"entity_translations",
			"faq_items",
			"floors",
			"locations",
			"media_assets",
			"people",
			"programs",
			"schedule_event_audiences",
			"schedule_event_people",
			"schedule_events",
			"space_people",
			"spaces",
			"tags",
			"time_slots",
			"topic_people",
			"topics",
			"venues",
		]);
	});

	it("contains no legacy names or business enums in SQL DDL", () => {
		for (const file of migrationFiles) {
			const ddl = stripSqlComments(
				readFileSync(`${migrationsDir}${file}`, "utf8"),
			);
			assert.doesNotMatch(
				ddl,
				/institutions|buildings|rooms|teachers|subjects|student_groups|lesson_type|academic_title|course_year/,
				`${file} contains no legacy identifiers`,
			);
			assert.doesNotMatch(
				ddl,
				/space_type" IN|event_type" IN|"kind" IN/,
				`${file} contains no rigid business enums`,
			);
		}
	});

	it("applies column defaults to venues", () => {
		const db = createDb();
		seed(db);
		const row = db.prepare("SELECT * FROM venues").get();
		assert.equal(row?.domain_preset, "generic");
		assert.equal(row?.default_locale, "uk");
		assert.equal(row?.timezone, "Europe/Kyiv");
		assert.equal(row?.is_deleted, 0);
	});

	it("enforces ULID length and json_valid", () => {
		const db = createDb();
		assert.match(
			attempt(
				db,
				"INSERT INTO venues (id, slug, name) VALUES ('short', 's', 'n')",
			) ?? "",
			/venues_id_len/,
		);
		assert.match(
			attempt(
				db,
				`INSERT INTO venues (id, slug, name, config_json) VALUES ('${VENUE_ID}', 's', 'n', '{bad')`,
			) ?? "",
			/venues_config_json_valid/,
		);
		assert.equal(
			attempt(
				db,
				`INSERT INTO venues (id, slug, name, config_json) VALUES ('${VENUE_ID}', 's', 'n', '{"features":{"mode3d":true}}')`,
			),
			null,
		);
	});

	it("enforces location coordinate pairing and ranges", () => {
		const db = createDb();
		seed(db);
		const insert = (suffix: string, lat: string, lng: string) =>
			attempt(
				db,
				`INSERT INTO locations (id, venue_id, slug, name, lat, lng) VALUES ('${ulid(suffix)}', '${VENUE_ID}', 'loc-${suffix}', 'L', ${lat}, ${lng})`,
			);
		assert.equal(insert("A", "NULL", "NULL"), null);
		assert.equal(insert("B", "50.4", "30.5"), null);
		assert.match(insert("C", "50.4", "NULL") ?? "", /locations_coords_pair/);
		assert.match(insert("D", "95", "30.5") ?? "", /locations_lat_range/);
		assert.match(insert("E", "50", "190") ?? "", /locations_lng_range/);
	});

	it("enforces hybrid time mode and title-or-topic on schedule_events", () => {
		const db = createDb();
		seed(db);
		const recurring = eventInsert(
			"title, time_slot_id, day_of_week",
			`'Lecture', '${SLOT_ID}', 'monday'`,
		);
		assert.equal(attempt(db, recurring), null);
		const exact = eventInsert(
			"title, starts_at, ends_at",
			"'Keynote', '2026-09-01T10:00:00Z', '2026-09-01T11:00:00Z'",
			ulid("8"),
		);
		assert.equal(attempt(db, exact), null);

		const noTime = eventInsert("title", "'No time'", ulid("9"));
		assert.match(attempt(db, noTime) ?? "", /schedule_events_time_mode/);
		const reversed = eventInsert(
			"title, starts_at, ends_at",
			"'Bad', '2026-09-01T11:00:00Z', '2026-09-01T10:00:00Z'",
			ulid("A"),
		);
		assert.match(attempt(db, reversed) ?? "", /schedule_events_time_mode/);
		const noTitle = eventInsert(
			"starts_at, ends_at",
			"'2026-09-01T10:00:00Z', '2026-09-01T11:00:00Z'",
			ulid("B"),
		);
		assert.match(attempt(db, noTitle) ?? "", /schedule_events_title_or_topic/);
		const badDay = eventInsert(
			"title, time_slot_id, day_of_week",
			`'x', '${SLOT_ID}', 'funday'`,
			ulid("C"),
		);
		assert.match(attempt(db, badDay) ?? "", /schedule_events_day_enum/);
	});

	it("accepts open-ended space and event types", () => {
		const db = createDb();
		seed(db);
		assert.equal(
			attempt(
				db,
				eventInsert(
					"title, event_type, starts_at, ends_at",
					"'x', 'hackathon_round', '2026-09-01T10:00:00Z', '2026-09-01T11:00:00Z'",
					ulid("D"),
				),
			),
			null,
		);
	});

	it("enforces program status and period order", () => {
		const db = createDb();
		seed(db);
		const insert = (suffix: string, extra: string) =>
			attempt(
				db,
				`INSERT INTO programs (id, venue_id, slug, name${extra ? ", " : ""}${extra.split("|")[0] ?? ""}) VALUES ('${ulid(suffix)}', '${VENUE_ID}', 'p-${suffix}', 'P'${extra ? ", " : ""}${extra.split("|")[1] ?? ""})`,
			);
		assert.equal(insert("1", ""), null);
		assert.equal(
			insert("2", "starts_at, ends_at|'2026-09-01', '2026-12-31'"),
			null,
		);
		assert.match(
			insert("3", "starts_at, ends_at|'2026-12-31', '2026-09-01'") ?? "",
			/programs_period_order/,
		);
		assert.match(insert("4", "status|'unknown'") ?? "", /programs_status_enum/);
	});

	it("enforces partial unique indexes on active rows", () => {
		const db = createDb();
		seed(db);
		const dupSlug = `INSERT INTO venues (id, slug, name) VALUES ('${ulid("E")}', 'uni', 'Other')`;
		assert.match(attempt(db, dupSlug) ?? "", /UNIQUE/);
		db.exec("UPDATE venues SET is_deleted = 1 WHERE slug = 'uni'");
		assert.equal(attempt(db, dupSlug), null);

		const ext = (id: string) =>
			`INSERT INTO venues (id, slug, name, external_id) VALUES ('${ulid(id)}', 'ext-${id}', 'n', 'EXT-1')`;
		assert.equal(attempt(db, ext("F")), null);
		assert.match(attempt(db, ext("G")) ?? "", /UNIQUE/);
		const nullExt = (id: string) =>
			`INSERT INTO venues (id, slug, name) VALUES ('${ulid(id)}', 'n-${id}', 'n')`;
		assert.equal(attempt(db, nullExt("H")), null);
		assert.equal(attempt(db, nullExt("J")), null);
	});

	it("restricts polymorphic entity types", () => {
		const db = createDb();
		seed(db);
		db.exec(
			`INSERT INTO tags (id, venue_id, slug, label) VALUES ('${ulid("K")}', '${VENUE_ID}', 't', 'T')`,
		);
		const tagInsert = (type: string) =>
			attempt(
				db,
				`INSERT INTO entity_tags (tag_id, entity_type, entity_id) VALUES ('${ulid("K")}', '${type}', '${SPACE_ID}')`,
			);
		assert.equal(tagInsert("program"), null);
		assert.match(tagInsert("room") ?? "", /entity_tags_type_enum/);
		assert.equal(
			attempt(
				db,
				`INSERT INTO entity_translations (venue_id, entity_type, entity_id, locale, fields_json) VALUES ('${VENUE_ID}', 'space', '${SPACE_ID}', 'en', '{"name":"Room"}')`,
			),
			null,
		);
		assert.match(
			attempt(
				db,
				`INSERT INTO entity_translations (venue_id, entity_type, entity_id, locale, fields_json) VALUES ('${VENUE_ID}', 'space', '${SPACE_ID}', 'en', '{"name":"Dup"}')`,
			) ?? "",
			/UNIQUE|PRIMARY/,
		);
		assert.match(
			attempt(
				db,
				`INSERT INTO entity_translations (venue_id, entity_type, entity_id, locale, fields_json) VALUES ('${VENUE_ID}', 'space', '${SPACE_ID}', 'de', 'nope')`,
			) ?? "",
			/entity_translations_fields_valid/,
		);
		assert.match(
			attempt(
				db,
				`INSERT INTO entity_media (media_id, entity_type, entity_id) VALUES ('${ulid("K")}', 'audience', '${SPACE_ID}')`,
			) ?? "",
			/entity_media_type_enum|FOREIGN/,
		);
	});

	it("enforces foreign keys", () => {
		const db = createDb();
		assert.match(
			attempt(
				db,
				`INSERT INTO locations (id, venue_id, slug, name) VALUES ('${LOCATION_ID}', '${VENUE_ID}', 'x', 'X')`,
			) ?? "",
			/FOREIGN KEY/,
		);
	});
});

-- ============================================================================
-- Migration 0005: i18n Subdomain (Hybrid Entity Localization)
-- ============================================================================
-- Base-locale text (`venues.default_locale`) lives directly in primary tables
-- as a zero-JOIN NOT NULL fallback. Additional locales are stored here, one
-- row per (entity_type, entity_id, locale) tuple.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table: entity_translations
-- Centralized polymorphic translation store for all 11 localizable entity types.
--
-- Columns:
--   - venue_id: Tenant root for single-query locale bundle loading/R2 caching.
--   - entity_type: Target entity kind (venue, location, floor, space, person,
--     topic, audience, program, schedule_event, faq_item, tag).
--   - entity_id: 26-char ULID of the translated record.
--   - locale: BCP 47-like language tag (e.g. 'en', 'pl'); composite PK with
--     (entity_type, entity_id) enables idempotent UPSERT during sync.
--   - fields_json: Strict JSON map of translated fields validated per entity_type
--     via Zod discriminatedUnion (`translationFieldsSchema`).
-- ----------------------------------------------------------------------------
CREATE TABLE `entity_translations` (
	`venue_id` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`locale` text NOT NULL,
	`fields_json` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`sync_session_id` text,
	PRIMARY KEY(`entity_type`, `entity_id`, `locale`),
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "entity_translations_type_enum" CHECK("entity_translations"."entity_type" IN ('venue', 'location', 'floor', 'space', 'person', 'topic', 'audience', 'program', 'schedule_event', 'faq_item', 'tag')),
	CONSTRAINT "entity_translations_entity_id_len" CHECK(length("entity_translations"."entity_id") = 26),
	CONSTRAINT "entity_translations_locale_len" CHECK(length("entity_translations"."locale") BETWEEN 2 AND 16),
	CONSTRAINT "entity_translations_fields_valid" CHECK(json_valid("entity_translations"."fields_json"))
);
--> statement-breakpoint
CREATE INDEX `entity_translations_venue_locale_idx` ON `entity_translations` (`venue_id`,`locale`) WHERE "entity_translations"."is_deleted" = 0;

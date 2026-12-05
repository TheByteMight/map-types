-- ============================================================================
-- Migration 0000: Venues Subdomain (Tenant Root & White-Label Configuration)
-- ============================================================================
-- Shared column conventions across all migrations (omitted from per-table notes):
--   - id: 26-char Crockford Base32 ULID primary key, sortable by creation time.
--   - created_at / updated_at: UTC audit timestamps managed via defaults/app.
--   - is_deleted / deleted_at: Soft-delete flags (ON DELETE no action); active
--     uniqueness is enforced via partial indexes (WHERE is_deleted = 0).
--   - external_id / sync_session_id: External source ID for idempotent UPSERT
--     and sync-run marker used to soft-delete stale imported rows.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table: venues
-- Top-level multi-tenant root uniting locations, directories, schedules, and
-- localization under one institution, conference, festival, or complex.
--
-- Columns:
--   - slug: URL identifier and active project selector (unique when active).
--   - name / short_name: Full base-locale title and compact UI abbreviation.
--   - description / website: Overview for info cards, AI context, and org URL.
--   - domain_preset: Active UI terminology and AI hints (education/event/generic).
--   - default_locale: Base language stored directly in columns (i18n fallback).
--   - timezone: IANA timezone for live schedule and opening-hours evaluation.
--   - action_url / action_label: External CTA link and button text (tickets/portal).
--   - config_json: White-label theme palette, feature flags, terminology overrides.
--   - metadata: Extensible domain-specific attributes (JSON).
-- ----------------------------------------------------------------------------
CREATE TABLE `venues` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`short_name` text,
	`description` text,
	`website` text,
	`domain_preset` text DEFAULT 'generic' NOT NULL,
	`default_locale` text DEFAULT 'uk' NOT NULL,
	`timezone` text DEFAULT 'Europe/Kyiv' NOT NULL,
	`action_url` text,
	`action_label` text,
	`config_json` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	CONSTRAINT "venues_id_len" CHECK(length("venues"."id") = 26),
	CONSTRAINT "venues_slug_len" CHECK(length("venues"."slug") BETWEEN 1 AND 80),
	CONSTRAINT "venues_name_len" CHECK(length("venues"."name") BETWEEN 1 AND 200),
	CONSTRAINT "venues_short_name_len" CHECK("venues"."short_name" IS NULL OR length("venues"."short_name") <= 40),
	CONSTRAINT "venues_desc_len" CHECK("venues"."description" IS NULL OR length("venues"."description") <= 2000),
	CONSTRAINT "venues_website_len" CHECK("venues"."website" IS NULL OR length("venues"."website") <= 255),
	CONSTRAINT "venues_domain_preset_len" CHECK(length("venues"."domain_preset") BETWEEN 1 AND 32),
	CONSTRAINT "venues_default_locale_len" CHECK(length("venues"."default_locale") BETWEEN 2 AND 16),
	CONSTRAINT "venues_timezone_len" CHECK(length("venues"."timezone") BETWEEN 1 AND 64),
	CONSTRAINT "venues_action_url_len" CHECK("venues"."action_url" IS NULL OR length("venues"."action_url") <= 512),
	CONSTRAINT "venues_action_label_len" CHECK("venues"."action_label" IS NULL OR length("venues"."action_label") <= 80),
	CONSTRAINT "venues_config_json_valid" CHECK("venues"."config_json" IS NULL OR json_valid("venues"."config_json")),
	CONSTRAINT "venues_metadata_valid" CHECK("venues"."metadata" IS NULL OR json_valid("venues"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `venues_slug_active_idx` ON `venues` (`slug`) WHERE "venues"."is_deleted" = 0;
--> statement-breakpoint
CREATE UNIQUE INDEX `venues_external_id_idx` ON `venues` (`external_id`) WHERE "venues"."external_id" IS NOT NULL;

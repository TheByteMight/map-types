-- ============================================================================
-- Migration 0002: Content Subdomain (Tags, R2 Media Assets & FAQ)
-- ============================================================================
-- Polymorphic enrichment layer for tagging, Cloudflare R2 media galleries,
-- and venue-wide or location-specific FAQs. Applied before `directory` so
-- `people.avatar_media_id` can reference `media_assets.id`.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table: tags
-- Venue-scoped tag catalog for filtering and badge rendering.
--
-- Columns:
--   - venue_id: Owning venue.
--   - slug / label: Unique active tag key per venue and display caption.
--   - color: Optional HEX badge color.
-- ----------------------------------------------------------------------------
CREATE TABLE `tags` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`slug` text NOT NULL,
	`label` text NOT NULL,
	`color` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "tags_id_len" CHECK(length("tags"."id") = 26),
	CONSTRAINT "tags_slug_len" CHECK(length("tags"."slug") BETWEEN 1 AND 64),
	CONSTRAINT "tags_label_len" CHECK(length("tags"."label") BETWEEN 1 AND 64),
	CONSTRAINT "tags_color_len" CHECK("tags"."color" IS NULL OR length("tags"."color") <= 16)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_venue_slug_active_idx` ON `tags` (`venue_id`,`slug`) WHERE "tags"."is_deleted" = 0;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: entity_tags
-- Polymorphic many-to-many link attaching tags to any of 9 entity types
-- (venue, location, floor, space, person, topic, audience, program, schedule_event).
--
-- Columns:
--   - tag_id / entity_type / entity_id: Composite PK identifying one tag binding.
-- ----------------------------------------------------------------------------
CREATE TABLE `entity_tags` (
	`tag_id` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`tag_id`, `entity_type`, `entity_id`),
	FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "entity_tags_type_enum" CHECK("entity_tags"."entity_type" IN ('venue', 'location', 'floor', 'space', 'person', 'topic', 'audience', 'program', 'schedule_event')),
	CONSTRAINT "entity_tags_entity_id_len" CHECK(length("entity_tags"."entity_id") = 26)
);
--> statement-breakpoint
CREATE INDEX `entity_tags_target_idx` ON `entity_tags` (`entity_type`,`entity_id`);
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: media_assets
-- Registry of files stored in Cloudflare R2 (photos, 360 panoramas, avatars,
-- GeoJSON, 3D models, banners, documents). Soft-delete index supports pruning.
--
-- Columns:
--   - venue_id: Owning venue.
--   - r2_key: Unique object path in the R2 bucket.
--   - kind: Asset category (validated via Zod enum; open text in SQL).
--   - mime_type / size_bytes: Delivery header metadata and size validation.
--   - alt_text: Accessible image description (a11y).
-- ----------------------------------------------------------------------------
CREATE TABLE `media_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`r2_key` text NOT NULL,
	`kind` text NOT NULL,
	`mime_type` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`alt_text` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "media_assets_id_len" CHECK(length("media_assets"."id") = 26),
	CONSTRAINT "media_assets_r2_key_len" CHECK(length("media_assets"."r2_key") BETWEEN 1 AND 512),
	CONSTRAINT "media_assets_kind_len" CHECK(length("media_assets"."kind") BETWEEN 1 AND 32),
	CONSTRAINT "media_assets_mime_len" CHECK(length("media_assets"."mime_type") BETWEEN 3 AND 128),
	CONSTRAINT "media_assets_size_range" CHECK("media_assets"."size_bytes" >= 0),
	CONSTRAINT "media_assets_alt_len" CHECK("media_assets"."alt_text" IS NULL OR length("media_assets"."alt_text") <= 300)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `media_assets_r2_key_idx` ON `media_assets` (`r2_key`);
--> statement-breakpoint
CREATE INDEX `media_assets_deleted_idx` ON `media_assets` (`is_deleted`,`deleted_at`);
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: entity_media
-- Polymorphic gallery binding attaching media assets to 8 entity types
-- (venue, location, floor, space, person, topic, program, schedule_event).
--
-- Columns:
--   - media_id / entity_type / entity_id: Composite PK for one media attachment.
--   - sort_order: Display order within an entity gallery.
-- ----------------------------------------------------------------------------
CREATE TABLE `entity_media` (
	`media_id` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`media_id`, `entity_type`, `entity_id`),
	FOREIGN KEY (`media_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "entity_media_type_enum" CHECK("entity_media"."entity_type" IN ('venue', 'location', 'floor', 'space', 'person', 'topic', 'program', 'schedule_event')),
	CONSTRAINT "entity_media_entity_id_len" CHECK(length("entity_media"."entity_id") = 26)
);
--> statement-breakpoint
CREATE INDEX `entity_media_target_idx` ON `entity_media` (`entity_type`,`entity_id`);
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: faq_items
-- Frequently asked questions for the /faq page and AI assistant quick answers.
--
-- Columns:
--   - venue_id: Owning venue.
--   - location_id: Optional building scope (NULL = venue-wide FAQ).
--   - question / answer: Question prompt and detailed answer text.
--   - category / sort_order: Accordion group label and display ordering.
-- ----------------------------------------------------------------------------
CREATE TABLE `faq_items` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`location_id` text,
	`question` text NOT NULL,
	`answer` text NOT NULL,
	`category` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "faq_items_id_len" CHECK(length("faq_items"."id") = 26),
	CONSTRAINT "faq_items_question_len" CHECK(length("faq_items"."question") BETWEEN 1 AND 300),
	CONSTRAINT "faq_items_answer_len" CHECK(length("faq_items"."answer") BETWEEN 1 AND 4000),
	CONSTRAINT "faq_items_category_len" CHECK("faq_items"."category" IS NULL OR length("faq_items"."category") <= 64)
);
--> statement-breakpoint
CREATE INDEX `faq_items_venue_idx` ON `faq_items` (`venue_id`);
--> statement-breakpoint
CREATE INDEX `faq_items_location_idx` ON `faq_items` (`location_id`) WHERE "faq_items"."location_id" IS NOT NULL;

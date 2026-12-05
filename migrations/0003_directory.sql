-- ============================================================================
-- Migration 0003: Directory Subdomain (People, Topics, Audiences & Links)
-- ============================================================================
-- Reference entities for participants, thematic tracks/subjects, and target
-- groups, plus static assignments to spaces and topics.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table: people
-- Universal person profile: teacher, department head, speaker, moderator,
-- organizer, staff member, or booth exhibitor.
--
-- Columns:
--   - venue_id: Owning venue.
--   - slug / full_name: URL/AI lookup key (unique active) and display full name.
--   - headline / affiliation: Academic title or role, and department/company.
--   - person_type: Open-ended snake_case category guided by domain presets.
--   - email / phone / bio: Public contact details and short biography.
--   - avatar_media_id: Optional FK to `media_assets` for profile photo.
--   - metadata: Domain attributes (social links, office hours, languages).
-- ----------------------------------------------------------------------------
CREATE TABLE `people` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`slug` text NOT NULL,
	`full_name` text NOT NULL,
	`headline` text,
	`affiliation` text,
	`person_type` text DEFAULT 'member' NOT NULL,
	`email` text,
	`phone` text,
	`bio` text,
	`avatar_media_id` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`avatar_media_id`) REFERENCES `media_assets`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "people_id_len" CHECK(length("people"."id") = 26),
	CONSTRAINT "people_slug_len" CHECK(length("people"."slug") BETWEEN 1 AND 100),
	CONSTRAINT "people_full_name_len" CHECK(length("people"."full_name") BETWEEN 1 AND 150),
	CONSTRAINT "people_headline_len" CHECK("people"."headline" IS NULL OR length("people"."headline") <= 150),
	CONSTRAINT "people_affiliation_len" CHECK("people"."affiliation" IS NULL OR length("people"."affiliation") <= 150),
	CONSTRAINT "people_type_len" CHECK(length("people"."person_type") BETWEEN 1 AND 64),
	CONSTRAINT "people_email_len" CHECK("people"."email" IS NULL OR length("people"."email") <= 254),
	CONSTRAINT "people_phone_len" CHECK("people"."phone" IS NULL OR length("people"."phone") <= 32),
	CONSTRAINT "people_bio_len" CHECK("people"."bio" IS NULL OR length("people"."bio") <= 2000),
	CONSTRAINT "people_avatar_media_id_len" CHECK("people"."avatar_media_id" IS NULL OR length("people"."avatar_media_id") BETWEEN 26 AND 26),
	CONSTRAINT "people_metadata_valid" CHECK("people"."metadata" IS NULL OR json_valid("people"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `people_venue_slug_active_idx` ON `people` (`venue_id`,`slug`) WHERE "people"."is_deleted" = 0;
--> statement-breakpoint
CREATE INDEX `people_venue_idx` ON `people` (`venue_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX `people_venue_external_idx` ON `people` (`venue_id`,`external_id`) WHERE "people"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: topics
-- Cross-cutting thematic entity: academic subject in education or talk track
-- at conferences and festivals.
--
-- Columns:
--   - venue_id: Owning venue.
--   - code: Optional official course code or short track cipher.
--   - name / short_name: Full title (fallback event title) and compact label.
--   - description: Subject overview or thematic track summary.
--   - color: Optional HEX color for visual track distinction in timelines.
--   - metadata: Domain attributes (ECTS credits, difficulty level).
-- ----------------------------------------------------------------------------
CREATE TABLE `topics` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`code` text,
	`name` text NOT NULL,
	`short_name` text,
	`description` text,
	`color` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "topics_id_len" CHECK(length("topics"."id") = 26),
	CONSTRAINT "topics_code_len" CHECK("topics"."code" IS NULL OR length("topics"."code") <= 32),
	CONSTRAINT "topics_name_len" CHECK(length("topics"."name") BETWEEN 1 AND 200),
	CONSTRAINT "topics_short_name_len" CHECK("topics"."short_name" IS NULL OR length("topics"."short_name") <= 40),
	CONSTRAINT "topics_desc_len" CHECK("topics"."description" IS NULL OR length("topics"."description") <= 2000),
	CONSTRAINT "topics_color_len" CHECK("topics"."color" IS NULL OR length("topics"."color") <= 16),
	CONSTRAINT "topics_metadata_valid" CHECK("topics"."metadata" IS NULL OR json_valid("topics"."metadata"))
);
--> statement-breakpoint
CREATE INDEX `topics_venue_idx` ON `topics` (`venue_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX `topics_venue_external_idx` ON `topics` (`venue_id`,`external_id`) WHERE "topics"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: audiences
-- Target group for scheduled events: academic student group (e.g. CS-21),
-- department, or event attendee/ticket segment (e.g. VIP, Developers).
--
-- Columns:
--   - venue_id: Owning venue.
--   - slug / name: URL/AI filter slug (unique active) and display group name.
--   - category: Parent grouping label (faculty, department, or ticket tier).
--   - metadata: Domain attributes (education preset stores faculty/specialty/courseYear).
-- ----------------------------------------------------------------------------
CREATE TABLE `audiences` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`category` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "audiences_id_len" CHECK(length("audiences"."id") = 26),
	CONSTRAINT "audiences_slug_len" CHECK(length("audiences"."slug") BETWEEN 1 AND 64),
	CONSTRAINT "audiences_name_len" CHECK(length("audiences"."name") BETWEEN 1 AND 64),
	CONSTRAINT "audiences_category_len" CHECK("audiences"."category" IS NULL OR length("audiences"."category") <= 150),
	CONSTRAINT "audiences_metadata_valid" CHECK("audiences"."metadata" IS NULL OR json_valid("audiences"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `audiences_venue_slug_active_idx` ON `audiences` (`venue_id`,`slug`) WHERE "audiences"."is_deleted" = 0;
--> statement-breakpoint
CREATE INDEX `audiences_venue_idx` ON `audiences` (`venue_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX `audiences_venue_external_idx` ON `audiences` (`venue_id`,`external_id`) WHERE "audiences"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: space_people
-- Static assignment of people to spaces (lab head, assistant, booth host).
--
-- Columns:
--   - space_id / person_id: Composite PK linking a person to a space.
--   - role: Open-ended snake_case assignment role (default 'assigned').
-- ----------------------------------------------------------------------------
CREATE TABLE `space_people` (
	`space_id` text NOT NULL,
	`person_id` text NOT NULL,
	`role` text DEFAULT 'assigned' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`space_id`, `person_id`),
	FOREIGN KEY (`space_id`) REFERENCES `spaces`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "space_people_role_len" CHECK(length("space_people"."role") BETWEEN 1 AND 64)
);
--> statement-breakpoint
CREATE INDEX `space_people_person_idx` ON `space_people` (`person_id`);
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: topic_people
-- Static link between topics and their regular instructors or track curators.
--
-- Columns:
--   - topic_id / person_id: Composite PK linking a person to a topic.
--   - role: Open-ended snake_case teaching/curation role (default 'primary').
-- ----------------------------------------------------------------------------
CREATE TABLE `topic_people` (
	`topic_id` text NOT NULL,
	`person_id` text NOT NULL,
	`role` text DEFAULT 'primary' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`topic_id`, `person_id`),
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "topic_people_role_len" CHECK(length("topic_people"."role") BETWEEN 1 AND 64)
);
--> statement-breakpoint
CREATE INDEX `topic_people_person_idx` ON `topic_people` (`person_id`);

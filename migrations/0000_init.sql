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
CREATE UNIQUE INDEX `audiences_venue_slug_active_idx` ON `audiences` (`venue_id`,`slug`) WHERE "audiences"."is_deleted" = 0;--> statement-breakpoint
CREATE INDEX `audiences_venue_idx` ON `audiences` (`venue_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `audiences_venue_external_idx` ON `audiences` (`venue_id`,`external_id`) WHERE "audiences"."external_id" IS NOT NULL;--> statement-breakpoint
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
CREATE UNIQUE INDEX `people_venue_slug_active_idx` ON `people` (`venue_id`,`slug`) WHERE "people"."is_deleted" = 0;--> statement-breakpoint
CREATE INDEX `people_venue_idx` ON `people` (`venue_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `people_venue_external_idx` ON `people` (`venue_id`,`external_id`) WHERE "people"."external_id" IS NOT NULL;--> statement-breakpoint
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
CREATE INDEX `topics_venue_idx` ON `topics` (`venue_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `topics_venue_external_idx` ON `topics` (`venue_id`,`external_id`) WHERE "topics"."external_id" IS NOT NULL;--> statement-breakpoint
CREATE TABLE `floors` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`level_number` integer NOT NULL,
	`name` text NOT NULL,
	`map_geojson_key` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "floors_id_len" CHECK(length("floors"."id") = 26),
	CONSTRAINT "floors_level_range" CHECK("floors"."level_number" BETWEEN -20 AND 200),
	CONSTRAINT "floors_name_len" CHECK(length("floors"."name") BETWEEN 1 AND 80),
	CONSTRAINT "floors_geojson_key_len" CHECK("floors"."map_geojson_key" IS NULL OR length("floors"."map_geojson_key") <= 255),
	CONSTRAINT "floors_metadata_valid" CHECK("floors"."metadata" IS NULL OR json_valid("floors"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `floors_location_level_active_idx` ON `floors` (`location_id`,`level_number`) WHERE "floors"."is_deleted" = 0;--> statement-breakpoint
CREATE UNIQUE INDEX `floors_location_external_idx` ON `floors` (`location_id`,`external_id`) WHERE "floors"."external_id" IS NOT NULL;--> statement-breakpoint
CREATE TABLE `locations` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`description` text,
	`lat` real,
	`lng` real,
	`location_type` text DEFAULT 'indoor' NOT NULL,
	`map_geojson_key` text,
	`opening_hours_json` text,
	`action_url` text,
	`action_label` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "locations_id_len" CHECK(length("locations"."id") = 26),
	CONSTRAINT "locations_slug_len" CHECK(length("locations"."slug") BETWEEN 1 AND 80),
	CONSTRAINT "locations_name_len" CHECK(length("locations"."name") BETWEEN 1 AND 150),
	CONSTRAINT "locations_address_len" CHECK("locations"."address" IS NULL OR length("locations"."address") <= 255),
	CONSTRAINT "locations_desc_len" CHECK("locations"."description" IS NULL OR length("locations"."description") <= 4000),
	CONSTRAINT "locations_lat_range" CHECK("locations"."lat" IS NULL OR "locations"."lat" BETWEEN -90 AND 90),
	CONSTRAINT "locations_lng_range" CHECK("locations"."lng" IS NULL OR "locations"."lng" BETWEEN -180 AND 180),
	CONSTRAINT "locations_coords_pair" CHECK(("locations"."lat" IS NULL) = ("locations"."lng" IS NULL)),
	CONSTRAINT "locations_type_len" CHECK(length("locations"."location_type") BETWEEN 1 AND 32),
	CONSTRAINT "locations_geojson_key_len" CHECK("locations"."map_geojson_key" IS NULL OR length("locations"."map_geojson_key") <= 255),
	CONSTRAINT "locations_opening_hours_valid" CHECK("locations"."opening_hours_json" IS NULL OR json_valid("locations"."opening_hours_json")),
	CONSTRAINT "locations_action_url_len" CHECK("locations"."action_url" IS NULL OR length("locations"."action_url") <= 512),
	CONSTRAINT "locations_action_label_len" CHECK("locations"."action_label" IS NULL OR length("locations"."action_label") <= 80),
	CONSTRAINT "locations_metadata_valid" CHECK("locations"."metadata" IS NULL OR json_valid("locations"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `locations_venue_slug_active_idx` ON `locations` (`venue_id`,`slug`) WHERE "locations"."is_deleted" = 0;--> statement-breakpoint
CREATE INDEX `locations_venue_idx` ON `locations` (`venue_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `locations_venue_external_idx` ON `locations` (`venue_id`,`external_id`) WHERE "locations"."external_id" IS NOT NULL;--> statement-breakpoint
CREATE TABLE `spaces` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`floor_id` text NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`space_type` text NOT NULL,
	`feature_id` text,
	`capacity` integer,
	`description` text,
	`is_accessible` integer DEFAULT false NOT NULL,
	`is_bookable` integer DEFAULT false NOT NULL,
	`action_url` text,
	`action_label` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`floor_id`) REFERENCES `floors`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "spaces_id_len" CHECK(length("spaces"."id") = 26),
	CONSTRAINT "spaces_code_len" CHECK(length("spaces"."code") BETWEEN 1 AND 32),
	CONSTRAINT "spaces_name_len" CHECK(length("spaces"."name") BETWEEN 1 AND 150),
	CONSTRAINT "spaces_type_len" CHECK(length("spaces"."space_type") BETWEEN 1 AND 64),
	CONSTRAINT "spaces_feature_id_len" CHECK("spaces"."feature_id" IS NULL OR length("spaces"."feature_id") <= 128),
	CONSTRAINT "spaces_capacity_range" CHECK("spaces"."capacity" IS NULL OR "spaces"."capacity" BETWEEN 0 AND 50000),
	CONSTRAINT "spaces_desc_len" CHECK("spaces"."description" IS NULL OR length("spaces"."description") <= 2000),
	CONSTRAINT "spaces_action_url_len" CHECK("spaces"."action_url" IS NULL OR length("spaces"."action_url") <= 512),
	CONSTRAINT "spaces_action_label_len" CHECK("spaces"."action_label" IS NULL OR length("spaces"."action_label") <= 80),
	CONSTRAINT "spaces_metadata_valid" CHECK("spaces"."metadata" IS NULL OR json_valid("spaces"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `spaces_location_code_active_idx` ON `spaces` (`location_id`,`code`) WHERE "spaces"."is_deleted" = 0;--> statement-breakpoint
CREATE INDEX `spaces_floor_idx` ON `spaces` (`floor_id`);--> statement-breakpoint
CREATE INDEX `spaces_floor_feature_idx` ON `spaces` (`floor_id`,`feature_id`) WHERE "spaces"."feature_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `spaces_location_external_idx` ON `spaces` (`location_id`,`external_id`) WHERE "spaces"."external_id" IS NOT NULL;--> statement-breakpoint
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
CREATE INDEX `entity_media_target_idx` ON `entity_media` (`entity_type`,`entity_id`);--> statement-breakpoint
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
CREATE INDEX `entity_tags_target_idx` ON `entity_tags` (`entity_type`,`entity_id`);--> statement-breakpoint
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
CREATE INDEX `entity_translations_venue_locale_idx` ON `entity_translations` (`venue_id`,`locale`) WHERE "entity_translations"."is_deleted" = 0;--> statement-breakpoint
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
CREATE INDEX `faq_items_venue_idx` ON `faq_items` (`venue_id`);--> statement-breakpoint
CREATE INDEX `faq_items_location_idx` ON `faq_items` (`location_id`) WHERE "faq_items"."location_id" IS NOT NULL;--> statement-breakpoint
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
CREATE UNIQUE INDEX `media_assets_r2_key_idx` ON `media_assets` (`r2_key`);--> statement-breakpoint
CREATE INDEX `media_assets_deleted_idx` ON `media_assets` (`is_deleted`,`deleted_at`);--> statement-breakpoint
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
CREATE UNIQUE INDEX `tags_venue_slug_active_idx` ON `tags` (`venue_id`,`slug`) WHERE "tags"."is_deleted" = 0;--> statement-breakpoint
CREATE TABLE `programs` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`location_id` text,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`program_type` text DEFAULT 'general' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`starts_at` text,
	`ends_at` text,
	`action_url` text,
	`action_label` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "programs_id_len" CHECK(length("programs"."id") = 26),
	CONSTRAINT "programs_slug_len" CHECK(length("programs"."slug") BETWEEN 1 AND 80),
	CONSTRAINT "programs_name_len" CHECK(length("programs"."name") BETWEEN 1 AND 200),
	CONSTRAINT "programs_desc_len" CHECK("programs"."description" IS NULL OR length("programs"."description") <= 4000),
	CONSTRAINT "programs_type_len" CHECK(length("programs"."program_type") BETWEEN 1 AND 64),
	CONSTRAINT "programs_status_enum" CHECK("programs"."status" IN ('draft', 'active', 'archived', 'cancelled')),
	CONSTRAINT "programs_starts_at_len" CHECK("programs"."starts_at" IS NULL OR length("programs"."starts_at") BETWEEN 10 AND 35),
	CONSTRAINT "programs_ends_at_len" CHECK("programs"."ends_at" IS NULL OR length("programs"."ends_at") BETWEEN 10 AND 35),
	CONSTRAINT "programs_period_order" CHECK("programs"."starts_at" IS NULL OR "programs"."ends_at" IS NULL OR "programs"."starts_at" <= "programs"."ends_at"),
	CONSTRAINT "programs_action_url_len" CHECK("programs"."action_url" IS NULL OR length("programs"."action_url") <= 512),
	CONSTRAINT "programs_action_label_len" CHECK("programs"."action_label" IS NULL OR length("programs"."action_label") <= 80),
	CONSTRAINT "programs_metadata_valid" CHECK("programs"."metadata" IS NULL OR json_valid("programs"."metadata"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `programs_venue_slug_active_idx` ON `programs` (`venue_id`,`slug`) WHERE "programs"."is_deleted" = 0;--> statement-breakpoint
CREATE INDEX `programs_venue_status_idx` ON `programs` (`venue_id`,`status`);--> statement-breakpoint
CREATE INDEX `programs_location_idx` ON `programs` (`location_id`) WHERE "programs"."location_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `programs_venue_external_idx` ON `programs` (`venue_id`,`external_id`) WHERE "programs"."external_id" IS NOT NULL;--> statement-breakpoint
CREATE TABLE `schedule_event_audiences` (
	`event_id` text NOT NULL,
	`audience_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`event_id`, `audience_id`),
	FOREIGN KEY (`event_id`) REFERENCES `schedule_events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`audience_id`) REFERENCES `audiences`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `schedule_event_audiences_audience_idx` ON `schedule_event_audiences` (`audience_id`);--> statement-breakpoint
CREATE TABLE `schedule_event_people` (
	`event_id` text NOT NULL,
	`person_id` text NOT NULL,
	`role` text DEFAULT 'speaker' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`event_id`, `person_id`),
	FOREIGN KEY (`event_id`) REFERENCES `schedule_events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "schedule_event_people_role_len" CHECK(length("schedule_event_people"."role") BETWEEN 1 AND 64)
);
--> statement-breakpoint
CREATE INDEX `schedule_event_people_person_idx` ON `schedule_event_people` (`person_id`);--> statement-breakpoint
CREATE TABLE `schedule_events` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`program_id` text,
	`space_id` text NOT NULL,
	`topic_id` text,
	`title` text,
	`description` text,
	`event_type` text DEFAULT 'session' NOT NULL,
	`status` text DEFAULT 'scheduled' NOT NULL,
	`time_slot_id` text,
	`day_of_week` text,
	`week_parity` text DEFAULT 'all' NOT NULL,
	`starts_at` text,
	`ends_at` text,
	`note` text,
	`is_bookable` integer DEFAULT false NOT NULL,
	`max_attendees` integer,
	`action_url` text,
	`action_label` text,
	`metadata` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`program_id`) REFERENCES `programs`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`space_id`) REFERENCES `spaces`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`time_slot_id`) REFERENCES `time_slots`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "schedule_events_id_len" CHECK(length("schedule_events"."id") = 26),
	CONSTRAINT "schedule_events_title_len" CHECK("schedule_events"."title" IS NULL OR length("schedule_events"."title") <= 200),
	CONSTRAINT "schedule_events_desc_len" CHECK("schedule_events"."description" IS NULL OR length("schedule_events"."description") <= 2000),
	CONSTRAINT "schedule_events_type_len" CHECK(length("schedule_events"."event_type") BETWEEN 1 AND 64),
	CONSTRAINT "schedule_events_status_enum" CHECK("schedule_events"."status" IN ('scheduled', 'live', 'cancelled', 'postponed')),
	CONSTRAINT "schedule_events_day_enum" CHECK("schedule_events"."day_of_week" IS NULL OR "schedule_events"."day_of_week" IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
	CONSTRAINT "schedule_events_parity_enum" CHECK("schedule_events"."week_parity" IN ('all', 'odd', 'even')),
	CONSTRAINT "schedule_events_starts_at_len" CHECK("schedule_events"."starts_at" IS NULL OR length("schedule_events"."starts_at") BETWEEN 19 AND 35),
	CONSTRAINT "schedule_events_ends_at_len" CHECK("schedule_events"."ends_at" IS NULL OR length("schedule_events"."ends_at") BETWEEN 19 AND 35),
	CONSTRAINT "schedule_events_note_len" CHECK("schedule_events"."note" IS NULL OR length("schedule_events"."note") <= 500),
	CONSTRAINT "schedule_events_max_attendees" CHECK("schedule_events"."max_attendees" IS NULL OR "schedule_events"."max_attendees" >= 0),
	CONSTRAINT "schedule_events_time_mode" CHECK(("schedule_events"."time_slot_id" IS NOT NULL AND "schedule_events"."day_of_week" IS NOT NULL) OR ("schedule_events"."starts_at" IS NOT NULL AND "schedule_events"."ends_at" IS NOT NULL AND "schedule_events"."starts_at" < "schedule_events"."ends_at")),
	CONSTRAINT "schedule_events_title_or_topic" CHECK("schedule_events"."title" IS NOT NULL OR "schedule_events"."topic_id" IS NOT NULL),
	CONSTRAINT "schedule_events_action_url_len" CHECK("schedule_events"."action_url" IS NULL OR length("schedule_events"."action_url") <= 512),
	CONSTRAINT "schedule_events_action_label_len" CHECK("schedule_events"."action_label" IS NULL OR length("schedule_events"."action_label") <= 80),
	CONSTRAINT "schedule_events_metadata_valid" CHECK("schedule_events"."metadata" IS NULL OR json_valid("schedule_events"."metadata"))
);
--> statement-breakpoint
CREATE INDEX `schedule_events_space_recurring_idx` ON `schedule_events` (`space_id`,`day_of_week`,`week_parity`);--> statement-breakpoint
CREATE INDEX `schedule_events_space_time_idx` ON `schedule_events` (`space_id`,`starts_at`,`ends_at`);--> statement-breakpoint
CREATE INDEX `schedule_events_venue_time_idx` ON `schedule_events` (`venue_id`,`starts_at`);--> statement-breakpoint
CREATE INDEX `schedule_events_program_idx` ON `schedule_events` (`program_id`) WHERE "schedule_events"."program_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `schedule_events_venue_external_idx` ON `schedule_events` (`venue_id`,`external_id`) WHERE "schedule_events"."external_id" IS NOT NULL;--> statement-breakpoint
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
CREATE INDEX `space_people_person_idx` ON `space_people` (`person_id`);--> statement-breakpoint
CREATE TABLE `time_slots` (
	`id` text PRIMARY KEY NOT NULL,
	`venue_id` text NOT NULL,
	`slot_number` integer NOT NULL,
	`label` text,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "time_slots_id_len" CHECK(length("time_slots"."id") = 26),
	CONSTRAINT "time_slots_number_range" CHECK("time_slots"."slot_number" BETWEEN 1 AND 24),
	CONSTRAINT "time_slots_label_len" CHECK("time_slots"."label" IS NULL OR length("time_slots"."label") <= 64),
	CONSTRAINT "time_slots_start_len" CHECK(length("time_slots"."start_time") = 5),
	CONSTRAINT "time_slots_end_len" CHECK(length("time_slots"."end_time") = 5),
	CONSTRAINT "time_slots_order" CHECK("time_slots"."start_time" < "time_slots"."end_time")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `time_slots_venue_slot_active_idx` ON `time_slots` (`venue_id`,`slot_number`) WHERE "time_slots"."is_deleted" = 0;--> statement-breakpoint
CREATE UNIQUE INDEX `time_slots_venue_external_idx` ON `time_slots` (`venue_id`,`external_id`) WHERE "time_slots"."external_id" IS NOT NULL;--> statement-breakpoint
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
CREATE INDEX `topic_people_person_idx` ON `topic_people` (`person_id`);--> statement-breakpoint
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
CREATE UNIQUE INDEX `venues_slug_active_idx` ON `venues` (`slug`) WHERE "venues"."is_deleted" = 0;--> statement-breakpoint
CREATE UNIQUE INDEX `venues_external_id_idx` ON `venues` (`external_id`) WHERE "venues"."external_id" IS NOT NULL;
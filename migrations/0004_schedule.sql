-- ============================================================================
-- Migration 0004: Schedule Subdomain (Programs, Time Slots & Hybrid Events)
-- ============================================================================
-- Dynamic temporal layer overlaid onto static spatial geometry without
-- duplicating buildings or floors. Supports both recurring bell grids and
-- exact UTC event intervals.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table: programs
-- Top-level program grouping schedule events over time: academic semester,
-- exam session, conference, festival, or single-building event program.
--
-- Columns:
--   - venue_id: Owning venue.
--   - location_id: Optional building scope (NULL = venue-wide program).
--   - slug / name / description: URL selector (unique active), title, details.
--   - program_type: Open-ended snake_case type (semester, conference, festival...).
--   - status: Lifecycle state (draft, active, archived, cancelled).
--   - starts_at / ends_at: Optional ISO 8601 UTC bounds (starts_at <= ends_at).
--   - action_url / action_label: Registration, tickets, or PDF program CTA.
--   - metadata: Program settings (e.g. week-parity anchor date).
-- ----------------------------------------------------------------------------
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
CREATE UNIQUE INDEX `programs_venue_slug_active_idx` ON `programs` (`venue_id`,`slug`) WHERE "programs"."is_deleted" = 0;
--> statement-breakpoint
CREATE INDEX `programs_venue_status_idx` ON `programs` (`venue_id`,`status`);
--> statement-breakpoint
CREATE INDEX `programs_location_idx` ON `programs` (`location_id`) WHERE "programs"."location_id" IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX `programs_venue_external_idx` ON `programs` (`venue_id`,`external_id`) WHERE "programs"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: time_slots
-- Optional fixed daily time grid (academic bell schedule or standard session
-- blocks) referenced by recurring `schedule_events`.
--
-- Columns:
--   - venue_id: Owning venue.
--   - slot_number: Ordinal slot index per day (1..24, unique active per venue).
--   - label: Optional readable name ("1st Class", "Morning Session").
--   - start_time / end_time: Local HH:MM bounds in `venues.timezone` (start < end).
-- ----------------------------------------------------------------------------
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
CREATE UNIQUE INDEX `time_slots_venue_slot_active_idx` ON `time_slots` (`venue_id`,`slot_number`) WHERE "time_slots"."is_deleted" = 0;
--> statement-breakpoint
CREATE UNIQUE INDEX `time_slots_venue_external_idx` ON `time_slots` (`venue_id`,`external_id`) WHERE "time_slots"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: schedule_events
-- Core schedule entry binding a space to a time window, topic, people, and
-- audiences. Enforces two key invariants:
--   1. Hybrid time mode: recurring (`time_slot_id` + `day_of_week`) OR exact
--      UTC interval (`starts_at` < `ends_at`, normalized to `Z`).
--   2. Identity: at least one of `title` or `topic_id` must be non-null.
--
-- Columns:
--   - venue_id / program_id / space_id / topic_id: Tenant, program, room/stage,
--     and subject/track links.
--   - title / description: Session title (fallback: topic name) and abstract.
--   - event_type: Open-ended snake_case format (lecture, lab, keynote, workshop...).
--   - status: Operational state (scheduled, live, cancelled, postponed).
--   - time_slot_id / day_of_week / week_parity: Recurring grid fields (Mode A).
--   - starts_at / ends_at: Exact ISO 8601 UTC interval fields (Mode B).
--   - note: Short practical remark (subgroup, requirements, online link note).
--   - is_bookable / max_attendees: Future booking flag and participant cap.
--   - action_url / action_label: External registration, stream, or slides link.
--   - metadata: Session-specific attributes (language, level, subgroup).
-- ----------------------------------------------------------------------------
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
CREATE INDEX `schedule_events_space_recurring_idx` ON `schedule_events` (`space_id`,`day_of_week`,`week_parity`);
--> statement-breakpoint
CREATE INDEX `schedule_events_space_time_idx` ON `schedule_events` (`space_id`,`starts_at`,`ends_at`);
--> statement-breakpoint
CREATE INDEX `schedule_events_venue_time_idx` ON `schedule_events` (`venue_id`,`starts_at`);
--> statement-breakpoint
CREATE INDEX `schedule_events_program_idx` ON `schedule_events` (`program_id`) WHERE "schedule_events"."program_id" IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX `schedule_events_venue_external_idx` ON `schedule_events` (`venue_id`,`external_id`) WHERE "schedule_events"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: schedule_event_people
-- Links teachers, speakers, or moderators to a scheduled event; indexed on
-- `person_id` for live "where is this person now?" lookups.
--
-- Columns:
--   - event_id / person_id: Composite PK for one participant binding.
--   - role: Open-ended snake_case participation role (default 'speaker').
-- ----------------------------------------------------------------------------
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
CREATE INDEX `schedule_event_people_person_idx` ON `schedule_event_people` (`person_id`);
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: schedule_event_audiences
-- Links academic student groups or event attendee tiers to a scheduled event.
--
-- Columns:
--   - event_id / audience_id: Composite PK for one target-audience binding.
-- ----------------------------------------------------------------------------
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
CREATE INDEX `schedule_event_audiences_audience_idx` ON `schedule_event_audiences` (`audience_id`);

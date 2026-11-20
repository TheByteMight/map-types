CREATE TABLE `buildings` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`description` text,
	`lat` real NOT NULL,
	`lng` real NOT NULL,
	`map_geojson_key` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "buildings_id_len" CHECK(length("buildings"."id") = 26),
	CONSTRAINT "buildings_slug_len" CHECK(length("buildings"."slug") BETWEEN 1 AND 80),
	CONSTRAINT "buildings_name_len" CHECK(length("buildings"."name") BETWEEN 1 AND 150),
	CONSTRAINT "buildings_address_len" CHECK("buildings"."address" IS NULL OR length("buildings"."address") <= 255),
	CONSTRAINT "buildings_desc_len" CHECK("buildings"."description" IS NULL OR length("buildings"."description") <= 2000),
	CONSTRAINT "buildings_lat_range" CHECK("buildings"."lat" BETWEEN -90 AND 90),
	CONSTRAINT "buildings_lng_range" CHECK("buildings"."lng" BETWEEN -180 AND 180),
	CONSTRAINT "buildings_geojson_key_len" CHECK("buildings"."map_geojson_key" IS NULL OR length("buildings"."map_geojson_key") <= 255)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `buildings_institution_slug_idx` ON `buildings` (`institution_id`,`slug`);--> statement-breakpoint
CREATE INDEX `buildings_institution_idx` ON `buildings` (`institution_id`);--> statement-breakpoint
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
	CONSTRAINT "entity_tags_type_enum" CHECK("entity_tags"."entity_type" IN ('building', 'room', 'teacher', 'subject')),
	CONSTRAINT "entity_tags_entity_id_len" CHECK(length("entity_tags"."entity_id") = 26)
);
--> statement-breakpoint
CREATE INDEX `entity_tags_target_idx` ON `entity_tags` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE TABLE `faq_items` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`question` text NOT NULL,
	`answer` text NOT NULL,
	`category` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "faq_items_id_len" CHECK(length("faq_items"."id") = 26),
	CONSTRAINT "faq_items_question_len" CHECK(length("faq_items"."question") BETWEEN 1 AND 300),
	CONSTRAINT "faq_items_answer_len" CHECK(length("faq_items"."answer") BETWEEN 1 AND 4000),
	CONSTRAINT "faq_items_category_len" CHECK("faq_items"."category" IS NULL OR length("faq_items"."category") <= 64)
);
--> statement-breakpoint
CREATE INDEX `faq_items_institution_idx` ON `faq_items` (`institution_id`);--> statement-breakpoint
CREATE TABLE `floors` (
	`id` text PRIMARY KEY NOT NULL,
	`building_id` text NOT NULL,
	`level_number` integer NOT NULL,
	`name` text NOT NULL,
	`map_geojson_key` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`building_id`) REFERENCES `buildings`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "floors_id_len" CHECK(length("floors"."id") = 26),
	CONSTRAINT "floors_level_range" CHECK("floors"."level_number" BETWEEN -20 AND 200),
	CONSTRAINT "floors_name_len" CHECK(length("floors"."name") BETWEEN 1 AND 80),
	CONSTRAINT "floors_geojson_key_len" CHECK("floors"."map_geojson_key" IS NULL OR length("floors"."map_geojson_key") <= 255)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `floors_building_level_idx` ON `floors` (`building_id`,`level_number`);--> statement-breakpoint
CREATE TABLE `institutions` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`short_name` text,
	`description` text,
	`website` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	CONSTRAINT "institutions_id_len" CHECK(length("institutions"."id") = 26),
	CONSTRAINT "institutions_slug_len" CHECK(length("institutions"."slug") BETWEEN 1 AND 80),
	CONSTRAINT "institutions_name_len" CHECK(length("institutions"."name") BETWEEN 1 AND 200),
	CONSTRAINT "institutions_short_name_len" CHECK("institutions"."short_name" IS NULL OR length("institutions"."short_name") <= 40),
	CONSTRAINT "institutions_desc_len" CHECK("institutions"."description" IS NULL OR length("institutions"."description") <= 2000),
	CONSTRAINT "institutions_website_len" CHECK("institutions"."website" IS NULL OR length("institutions"."website") <= 255)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `institutions_slug_idx` ON `institutions` (`slug`);--> statement-breakpoint
CREATE TABLE `room_teachers` (
	`room_id` text NOT NULL,
	`teacher_id` text NOT NULL,
	`role` text DEFAULT 'assigned' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`room_id`, `teacher_id`),
	FOREIGN KEY (`room_id`) REFERENCES `rooms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`teacher_id`) REFERENCES `teachers`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "room_teachers_role_enum" CHECK("room_teachers"."role" IN ('head', 'assigned', 'assistant'))
);
--> statement-breakpoint
CREATE INDEX `room_teachers_teacher_idx` ON `room_teachers` (`teacher_id`);--> statement-breakpoint
CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`building_id` text NOT NULL,
	`floor_id` text NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`room_type` text NOT NULL,
	`capacity` integer,
	`description` text,
	`is_accessible` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`building_id`) REFERENCES `buildings`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`floor_id`) REFERENCES `floors`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "rooms_id_len" CHECK(length("rooms"."id") = 26),
	CONSTRAINT "rooms_code_len" CHECK(length("rooms"."code") BETWEEN 1 AND 32),
	CONSTRAINT "rooms_name_len" CHECK(length("rooms"."name") BETWEEN 1 AND 150),
	CONSTRAINT "rooms_type_enum" CHECK("rooms"."room_type" IN ('classroom', 'lecture_hall', 'lab', 'office', 'restroom', 'library', 'cafeteria', 'shelter', 'other')),
	CONSTRAINT "rooms_capacity_range" CHECK("rooms"."capacity" IS NULL OR "rooms"."capacity" BETWEEN 0 AND 5000),
	CONSTRAINT "rooms_desc_len" CHECK("rooms"."description" IS NULL OR length("rooms"."description") <= 2000)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rooms_building_code_idx` ON `rooms` (`building_id`,`code`);--> statement-breakpoint
CREATE INDEX `rooms_floor_idx` ON `rooms` (`floor_id`);--> statement-breakpoint
CREATE TABLE `tags` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`slug` text NOT NULL,
	`label` text NOT NULL,
	`color` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "tags_id_len" CHECK(length("tags"."id") = 26),
	CONSTRAINT "tags_slug_len" CHECK(length("tags"."slug") BETWEEN 1 AND 64),
	CONSTRAINT "tags_label_len" CHECK(length("tags"."label") BETWEEN 1 AND 64),
	CONSTRAINT "tags_color_len" CHECK("tags"."color" IS NULL OR length("tags"."color") <= 16)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_institution_slug_idx` ON `tags` (`institution_id`,`slug`);--> statement-breakpoint
CREATE TABLE `teachers` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`slug` text NOT NULL,
	`full_name` text NOT NULL,
	`academic_title` text,
	`department` text,
	`email` text,
	`phone` text,
	`bio` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "teachers_id_len" CHECK(length("teachers"."id") = 26),
	CONSTRAINT "teachers_slug_len" CHECK(length("teachers"."slug") BETWEEN 1 AND 100),
	CONSTRAINT "teachers_full_name_len" CHECK(length("teachers"."full_name") BETWEEN 1 AND 150),
	CONSTRAINT "teachers_title_len" CHECK("teachers"."academic_title" IS NULL OR length("teachers"."academic_title") <= 100),
	CONSTRAINT "teachers_dept_len" CHECK("teachers"."department" IS NULL OR length("teachers"."department") <= 150),
	CONSTRAINT "teachers_email_len" CHECK("teachers"."email" IS NULL OR length("teachers"."email") <= 254),
	CONSTRAINT "teachers_phone_len" CHECK("teachers"."phone" IS NULL OR length("teachers"."phone") <= 32),
	CONSTRAINT "teachers_bio_len" CHECK("teachers"."bio" IS NULL OR length("teachers"."bio") <= 2000)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `teachers_institution_slug_idx` ON `teachers` (`institution_id`,`slug`);--> statement-breakpoint
CREATE INDEX `teachers_institution_idx` ON `teachers` (`institution_id`);--> statement-breakpoint
CREATE TABLE `schedule_event_groups` (
	`event_id` text NOT NULL,
	`group_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`event_id`, `group_id`),
	FOREIGN KEY (`event_id`) REFERENCES `schedule_events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`group_id`) REFERENCES `student_groups`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `schedule_event_groups_group_idx` ON `schedule_event_groups` (`group_id`);--> statement-breakpoint
CREATE TABLE `schedule_event_teachers` (
	`event_id` text NOT NULL,
	`teacher_id` text NOT NULL,
	`role` text DEFAULT 'primary' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`event_id`, `teacher_id`),
	FOREIGN KEY (`event_id`) REFERENCES `schedule_events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`teacher_id`) REFERENCES `teachers`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "schedule_event_teachers_role_enum" CHECK("schedule_event_teachers"."role" IN ('primary', 'assistant'))
);
--> statement-breakpoint
CREATE INDEX `schedule_event_teachers_teacher_idx` ON `schedule_event_teachers` (`teacher_id`);--> statement-breakpoint
CREATE TABLE `schedule_events` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`room_id` text NOT NULL,
	`subject_id` text NOT NULL,
	`time_slot_id` text NOT NULL,
	`day_of_week` text NOT NULL,
	`week_parity` text DEFAULT 'all' NOT NULL,
	`lesson_type` text DEFAULT 'lecture' NOT NULL,
	`event_date` text,
	`note` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`room_id`) REFERENCES `rooms`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`time_slot_id`) REFERENCES `time_slots`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "schedule_events_id_len" CHECK(length("schedule_events"."id") = 26),
	CONSTRAINT "schedule_events_day_enum" CHECK("schedule_events"."day_of_week" IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
	CONSTRAINT "schedule_events_parity_enum" CHECK("schedule_events"."week_parity" IN ('all', 'odd', 'even')),
	CONSTRAINT "schedule_events_lesson_enum" CHECK("schedule_events"."lesson_type" IN ('lecture', 'practice', 'lab', 'seminar', 'exam', 'consultation', 'other')),
	CONSTRAINT "schedule_events_date_len" CHECK("schedule_events"."event_date" IS NULL OR length("schedule_events"."event_date") = 10),
	CONSTRAINT "schedule_events_note_len" CHECK("schedule_events"."note" IS NULL OR length("schedule_events"."note") <= 500)
);
--> statement-breakpoint
CREATE INDEX `schedule_events_room_day_idx` ON `schedule_events` (`room_id`,`day_of_week`,`week_parity`);--> statement-breakpoint
CREATE INDEX `schedule_events_date_idx` ON `schedule_events` (`event_date`);--> statement-breakpoint
CREATE TABLE `student_groups` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`faculty` text,
	`course_year` integer,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "student_groups_id_len" CHECK(length("student_groups"."id") = 26),
	CONSTRAINT "student_groups_slug_len" CHECK(length("student_groups"."slug") BETWEEN 1 AND 64),
	CONSTRAINT "student_groups_name_len" CHECK(length("student_groups"."name") BETWEEN 1 AND 64),
	CONSTRAINT "student_groups_faculty_len" CHECK("student_groups"."faculty" IS NULL OR length("student_groups"."faculty") <= 150),
	CONSTRAINT "student_groups_year_range" CHECK("student_groups"."course_year" IS NULL OR "student_groups"."course_year" BETWEEN 1 AND 12)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `student_groups_institution_slug_idx` ON `student_groups` (`institution_id`,`slug`);--> statement-breakpoint
CREATE INDEX `student_groups_institution_idx` ON `student_groups` (`institution_id`);--> statement-breakpoint
CREATE TABLE `subject_teachers` (
	`subject_id` text NOT NULL,
	`teacher_id` text NOT NULL,
	`role` text DEFAULT 'primary' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	PRIMARY KEY(`subject_id`, `teacher_id`),
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`teacher_id`) REFERENCES `teachers`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "subject_teachers_role_enum" CHECK("subject_teachers"."role" IN ('primary', 'assistant'))
);
--> statement-breakpoint
CREATE INDEX `subject_teachers_teacher_idx` ON `subject_teachers` (`teacher_id`);--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`code` text,
	`name` text NOT NULL,
	`short_name` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "subjects_id_len" CHECK(length("subjects"."id") = 26),
	CONSTRAINT "subjects_code_len" CHECK("subjects"."code" IS NULL OR length("subjects"."code") <= 32),
	CONSTRAINT "subjects_name_len" CHECK(length("subjects"."name") BETWEEN 1 AND 200),
	CONSTRAINT "subjects_short_name_len" CHECK("subjects"."short_name" IS NULL OR length("subjects"."short_name") <= 40)
);
--> statement-breakpoint
CREATE INDEX `subjects_institution_idx` ON `subjects` (`institution_id`);--> statement-breakpoint
CREATE TABLE `time_slots` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`slot_number` integer NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	`external_id` text,
	`sync_session_id` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "time_slots_id_len" CHECK(length("time_slots"."id") = 26),
	CONSTRAINT "time_slots_number_range" CHECK("time_slots"."slot_number" BETWEEN 1 AND 24),
	CONSTRAINT "time_slots_start_len" CHECK(length("time_slots"."start_time") = 5),
	CONSTRAINT "time_slots_end_len" CHECK(length("time_slots"."end_time") = 5),
	CONSTRAINT "time_slots_order" CHECK("time_slots"."start_time" < "time_slots"."end_time")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `time_slots_institution_slot_idx` ON `time_slots` (`institution_id`,`slot_number`);--> statement-breakpoint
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
	CONSTRAINT "entity_media_type_enum" CHECK("entity_media"."entity_type" IN ('institution', 'building', 'floor', 'room', 'teacher')),
	CONSTRAINT "entity_media_entity_id_len" CHECK(length("entity_media"."entity_id") = 26)
);
--> statement-breakpoint
CREATE INDEX `entity_media_target_idx` ON `entity_media` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE TABLE `media_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`institution_id` text NOT NULL,
	`r2_key` text NOT NULL,
	`kind` text NOT NULL,
	`mime_type` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`alt_text` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "media_assets_id_len" CHECK(length("media_assets"."id") = 26),
	CONSTRAINT "media_assets_r2_key_len" CHECK(length("media_assets"."r2_key") BETWEEN 1 AND 512),
	CONSTRAINT "media_assets_kind_enum" CHECK("media_assets"."kind" IN ('photo', 'panorama_360', 'avatar', 'geojson', 'document')),
	CONSTRAINT "media_assets_mime_len" CHECK(length("media_assets"."mime_type") BETWEEN 3 AND 128),
	CONSTRAINT "media_assets_size_nonneg" CHECK("media_assets"."size_bytes" >= 0),
	CONSTRAINT "media_assets_alt_len" CHECK("media_assets"."alt_text" IS NULL OR length("media_assets"."alt_text") <= 300)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `media_assets_r2_key_idx` ON `media_assets` (`r2_key`);--> statement-breakpoint
CREATE INDEX `media_assets_deleted_idx` ON `media_assets` (`is_deleted`,`deleted_at`);
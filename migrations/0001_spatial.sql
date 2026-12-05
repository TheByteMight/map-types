-- ============================================================================
-- Migration 0001: Spatial Subdomain (Physical Geometry & Indoor Navigation)
-- ============================================================================
-- Static geometry layer: venues -> locations -> floors -> spaces.
-- Built once and reused across semesters or events without duplicating maps.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Table: locations
-- Physical site on a city map (campus building, exhibition pavilion, park, or
-- open-air ground) with coordinates, overview, and operating schedule.
--
-- Columns:
--   - venue_id: Owning venue root.
--   - slug / name: URL map segment (/map/[slug]) and display title.
--   - address / description: Postal address and building or on-site event info.
--   - lat / lng: Optional Leaflet map coordinates; must be set as a pair.
--   - location_type: Space mode (indoor, outdoor, hybrid) without extra tables.
--   - map_geojson_key: Cloudflare R2 key for building footprint or overview map.
--   - opening_hours_json: Structured weekly hours, 24/7 flag, and date exceptions.
--   - action_url / action_label: External link (directions, parking, check-in).
--   - metadata: Physical attributes (entrances, elevators, render hints).
-- ----------------------------------------------------------------------------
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
CREATE UNIQUE INDEX `locations_venue_slug_active_idx` ON `locations` (`venue_id`,`slug`) WHERE "locations"."is_deleted" = 0;
--> statement-breakpoint
CREATE INDEX `locations_venue_idx` ON `locations` (`venue_id`);
--> statement-breakpoint
CREATE UNIQUE INDEX `locations_venue_external_idx` ON `locations` (`venue_id`,`external_id`) WHERE "locations"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: floors
-- Individual level within a location for 2D/3D layer switching and multi-floor
-- pathfinding (A* / Dijkstra).
--
-- Columns:
--   - location_id: Parent location.
--   - level_number: Sortable level index (-20..200; negative = basements/shelters,
--     0 = ground or single open-air plane, 1+ = upper levels).
--   - name: Human-readable floor label ("1st Floor", "Shelter", "Ground").
--   - map_geojson_key: R2 key for RFC 7946 GeoJSON with walls, spaces, nav_nodes.
--   - metadata: Rendering hints (3D extrusion height, grid scale, camera angle).
-- ----------------------------------------------------------------------------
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
CREATE UNIQUE INDEX `floors_location_level_active_idx` ON `floors` (`location_id`,`level_number`) WHERE "floors"."is_deleted" = 0;
--> statement-breakpoint
CREATE UNIQUE INDEX `floors_location_external_idx` ON `floors` (`location_id`,`external_id`) WHERE "floors"."external_id" IS NOT NULL;
--> statement-breakpoint

-- ----------------------------------------------------------------------------
-- Table: spaces
-- Terminal room or POI on a floor: classroom, lab, shelter, stage, booth,
-- registration desk, food court, or restroom.
--
-- Columns:
--   - location_id / floor_id: Parent building (for fast queries and unique code)
--     and containing floor.
--   - code / name: Short search code ("305-A", "STAGE-1") and full space title.
--   - space_type: Open-ended snake_case category guided by domain presets for
--     map color coding and POI filtering (no rigid SQL enum).
--   - feature_id: Explicit link to a GeoJSON/3D polygon ID (indexed per floor)
--     so renaming `code` never breaks geometry bindings.
--   - capacity / description: Seat/zone capacity (0..50000) and static details.
--   - is_accessible: Step-free accessibility flag for inclusive routing.
--   - is_bookable: Readiness flag for future booking worker integration.
--   - action_url / action_label: External booking form or exhibitor link.
--   - metadata: Equipment list, local hours, department/booth specifics.
-- ----------------------------------------------------------------------------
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
CREATE UNIQUE INDEX `spaces_location_code_active_idx` ON `spaces` (`location_id`,`code`) WHERE "spaces"."is_deleted" = 0;
--> statement-breakpoint
CREATE INDEX `spaces_floor_idx` ON `spaces` (`floor_id`);
--> statement-breakpoint
CREATE INDEX `spaces_floor_feature_idx` ON `spaces` (`floor_id`,`feature_id`) WHERE "spaces"."feature_id" IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX `spaces_location_external_idx` ON `spaces` (`location_id`,`external_id`) WHERE "spaces"."external_id" IS NOT NULL;

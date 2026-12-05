# @the-byte-might/map-types

Single source of truth for the universal 2D/3D space and event navigator: Drizzle ORM schema for Cloudflare D1 (SQLite), SQL migrations, Zod validators, TypeScript types, GeoJSON and AI contracts.
Shared by `map-web`, `map-sync-worker` and `map-ai-worker`. Declarative code only: no queries, HTTP clients or routing logic. Pure ESM, runs in browsers, Cloudflare Pages and Workers.

## Architecture (Domain-First)

The codebase is organized by vertical domain slices with an acyclic dependency graph (`shared` → `venues` → `spatial` → `content` → `directory` → `schedule`; `i18n` and `ai` depend only on lower layers):

```text
src/
├── shared/             # Primitives, enums, API envelopes, Drizzle column helpers, validation helpers
├── presets/            # education, event, generic domain presets (depends only on shared)
├── domains/
│   ├── venues/         # venues table, venueConfigSchema, validators, types
│   ├── spatial/        # locations, floors, spaces, openingHoursSchema, GeoJSON, validators, types
│   ├── content/        # tags, entity_tags, media_assets, entity_media, faq_items
│   ├── directory/      # people, topics, audiences, space_people, topic_people, domain metadata
│   ├── schedule/       # programs, time_slots, schedule_events, junctions, session metadata
│   ├── i18n/           # entity_translations, discriminated translationFieldsSchema
│   └── ai/             # Chat SSE protocol, UI action tags, LLM tool schemas
├── db/                 # Composed schema barrel (20 tables) and cross-domain Drizzle relations
├── index.ts            # Root entrypoint (Zod contracts, GeoJSON, AI, shared primitives; drizzle-free)
├── validation.ts       # Aggregated drizzle-zod schemas across all domains
└── types.ts            # Aggregated type-only exports (row types and composite DTOs)
```

## Entrypoints

### Layer Entrypoints

| Import                      | Contents                                                                          | Peer deps                           |
| --------------------------- | --------------------------------------------------------------------------------- | ----------------------------------- |
| `@the-byte-might/map-types` | Zod primitives, enums, JSON sub-schemas, GeoJSON and AI/API contracts             | `zod`                               |
| `.../db`                    | Drizzle tables (20) and cross-domain `relations`                                  | `drizzle-orm`                       |
| `.../validation`            | `select`/`insert`/`update` Zod schemas per table (`drizzle-zod`) with refinements | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../types`                 | `Venue`, `NewVenue`, ... inferred row types and composite DTOs (type-only)        | `drizzle-orm` (types)               |
| `.../presets`               | `education`, `event`, `generic` domain presets                                    | none                                |
| `.../geojson`               | Space/wall/opening/nav-node features, location map, route path                    | `zod`                               |
| `.../ai`                    | Chat protocol, UI actions, tool schemas                                           | `zod`                               |
| `.../shared`                | Primitives, enums, API envelopes, generic metadata, validation helpers            | `zod`                               |

### Domain Entrypoints

| Import          | Contents                                                                | Peer deps                           |
| --------------- | ----------------------------------------------------------------------- | ----------------------------------- |
| `.../venues`    | `venues` table, `venueConfigSchema`, validators, types                  | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../spatial`   | `locations`, `floors`, `spaces`, `openingHoursSchema`, GeoJSON, types   | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../content`   | `tags`, `entity_tags`, `media_assets`, `entity_media`, `faq_items`      | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../directory` | `people`, `topics`, `audiences`, `space_people`, `topic_people`, DTOs   | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../schedule`  | `programs`, `time_slots`, `schedule_events`, junctions, timestamp rules | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../i18n`      | `entity_translations`, `translationFieldsSchema`, validators, types     | `drizzle-orm`, `drizzle-zod`, `zod` |

Frontend bundles (`map-web`) should import only the root, `/geojson`, `/ai`, `/presets`, `/shared`, or `/types` so `drizzle-orm` is never bundled.

## Data Model

Four layers on top of one white-label core:

1. **Geometry:** `venues` → `locations` → `floors` → `spaces`. Outdoor areas are a `location` with `location_type = 'outdoor'` and a level-0 floor.
2. **Program/time:** `programs` (venue-wide, or one location via nullable `location_id`) → `schedule_events`. Events use a recurring grid (`time_slot_id` + `day_of_week` + `week_parity`) or an exact interval (`starts_at` / `ends_at`).
3. **People and classification:** `people`, `topics`, `audiences`, `tags`, `media_assets`, `faq_items`, plus junctions `space_people`, `topic_people`, `schedule_event_people`, `schedule_event_audiences`, `entity_tags`, `entity_media`.
4. **Localization:** base locale (`venues.default_locale`) lives in table columns; other locales live in `entity_translations` (`fields_json`, PK `entity_type + entity_id + locale`).

20 tables total. All ids are 26-char ULIDs, rows are soft-deleted (`is_deleted`), sync-imported tables carry `external_id` / `sync_session_id`, and every JSON column is guarded by `json_valid`.

| Table             | Education               | Event                    |
| ----------------- | ----------------------- | ------------------------ |
| `venues`          | University              | Conference / festival    |
| `locations`       | Campus building         | Pavilion / park          |
| `spaces`          | Classroom, lab, shelter | Stage, booth, food court |
| `programs`        | Semester                | Event program            |
| `people`          | Teacher                 | Speaker, exhibitor       |
| `topics`          | Subject                 | Track                    |
| `audiences`       | Student group           | Ticket type              |
| `schedule_events` | Class, exam             | Talk, workshop           |

Domain-specific values (`space_type`, `event_type`, `person_type`, `program_type`, junction `role`) are open-ended snake_case keys; recommended values live in presets, not in SQL.

## Validation Rules

Each domain defines `select`/`insert`/`update` schemas via `drizzle-zod` with cross-field `.superRefine()` invariants:

- **`spatial`**: `locations` require `lat` and `lng` to be set together (or both `null`).
- **`schedule`**: `schedule_events` require recurring (`timeSlotId` + `dayOfWeek`) or exact (`startsAt` < `endsAt`) mode and either `title` or `topicId`; both `programs` and `schedule_events` compare parsed epoch timestamps (`Date.parse`). Normalize persisted timestamps to UTC (`Z`) so SQLite's lexicographical `CHECK` and `ORDER BY` agree with chronological order.
- **`i18n`**: `entity_translations` validates `fieldsJson` via a `z.discriminatedUnion` keyed by `entityType`.
- Update schemas validate only the field groups touched by a patch.

## Usage

### Importing by Domain (Workers / Backend)

```ts
import {
	insertSpaceSchema,
	spaces,
	type NewSpace,
} from "@the-byte-might/map-types/spatial";
import {
	insertScheduleEventSchema,
	scheduleEvents,
} from "@the-byte-might/map-types/schedule";

const space: NewSpace = insertSpaceSchema.parse(spaceInput);
await db.insert(spaces).values(space);

const event = insertScheduleEventSchema.parse(eventInput);
await db.insert(scheduleEvents).values(event);
```

### Importing in Frontend Bundles (Drizzle-Free)

```ts
import { locationMapGeoJSONSchema } from "@the-byte-might/map-types/geojson";
import { domainPresets } from "@the-byte-might/map-types/presets";
import type { LocationWithFloors } from "@the-byte-might/map-types/types";

const map = locationMapGeoJSONSchema.parse(rawGeoJson);
const spaceTypes = domainPresets.event.spaceTypes;
```

## Development

```bash
pnpm typecheck      # tsc --noEmit (src + tests)
pnpm build          # clean emit into dist/ (ESM + d.ts)
pnpm check:ci       # Biome lint & format check
pnpm test           # node:test, includes in-memory SQLite migration tests (Node 22.13+)
pnpm db:generate    # drizzle-kit generate
pnpm db:migrate:local
```

Migrations are split by subdomain in foreign-key dependency order (`migrations/0000_venues.sql` through `migrations/0005_i18n.sql`) with SQL comment documentation for each table and its business columns.

## License

MIT

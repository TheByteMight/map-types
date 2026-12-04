# @the-byte-might/map-types

Single source of truth for the universal 2D/3D space and event navigator: Drizzle ORM schema for Cloudflare D1 (SQLite), SQL migrations, Zod validators, TypeScript types, GeoJSON and AI contracts.
Shared by `map-web`, `map-sync-worker` and `map-ai-worker`. Declarative code only: no queries, HTTP clients or routing logic. Pure ESM, runs in browsers, Cloudflare Pages and Workers.

## Entrypoints

| Import                      | Contents                                                                          | Peer deps                           |
| --------------------------- | --------------------------------------------------------------------------------- | ----------------------------------- |
| `@the-byte-might/map-types` | Zod primitives, enums, JSON sub-schemas, GeoJSON and AI/API contracts             | `zod`                               |
| `.../db`                    | Drizzle tables and `relations`                                                    | `drizzle-orm`                       |
| `.../validation`            | `select`/`insert`/`update` Zod schemas per table (`drizzle-zod`) with refinements | `drizzle-orm`, `drizzle-zod`, `zod` |
| `.../types`                 | `Venue`, `NewVenue`, ... inferred row types and composite DTOs (type-only)        | `drizzle-orm` (types)               |
| `.../presets`               | `education`, `event`, `generic` domain presets                                    | none                                |
| `.../geojson`               | Space/wall/opening/nav-node features, location map, route path                    | `zod`                               |
| `.../ai`                    | Chat protocol, UI actions, tool schemas                                           | `zod`                               |

## Model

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

## Zod layers

- `src/schemas/`: primitives (`ulidSchema`, `slugSchema`, `isoDateTimeSchema`, `hhmmTimeSchema`, `urlSchema`, `localeSchema`, `hexColorSchema`), enums, `openingHoursSchema` (`locations.opening_hours_json`), `venueConfigSchema` (`venues.config_json`), `translationFieldsSchema` (discriminated by `entityType`), metadata schemas (`educationAudienceMetadataSchema`, `eventPersonMetadataSchema`, ...).
- `src/db/schema/`: tables typed with `.$type<...>()` for JSON columns.
- `src/validation/`: `drizzle-zod` schemas. Refinements: `locations` (lat/lng set together), `schedule_events` (recurring or exact mode, `startsAt < endsAt`, `title` or `topicId`), `programs` (period order), `entity_translations` (`fieldsJson` matches `entityType`). Update schemas validate only the field groups a patch touches.

## Presets

```ts
import { domainPresets } from "@the-byte-might/map-types/presets";

domainPresets.event.spaceTypes; // ["stage", "booth", ...]
domainPresets.education.aiHints; // { space: "classroom", person: "teacher", ... }
domainPresets.event.terminology; // i18n keys for map-web
```

## Usage

```ts
import { spaces } from "@the-byte-might/map-types/db";
import { insertSpaceSchema } from "@the-byte-might/map-types/validation";
import type { NewSpace } from "@the-byte-might/map-types/types";

const values: NewSpace = insertSpaceSchema.parse(input);
await db.insert(spaces).values(values);
```

Frontend bundles should import only the root, `/geojson`, `/ai`, `/presets` or `/types` so `drizzle-orm` is not bundled.

## Development

```bash
pnpm typecheck      # tsc --noEmit (src + tests)
pnpm build          # emit dist/ (ESM + d.ts)
pnpm check:ci       # Biome
pnpm test           # node:test, includes in-memory SQLite migration tests (Node 22.13+)
pnpm db:generate    # drizzle-kit generate
pnpm db:migrate:local
```

The project is pre-production: the schema is kept as a single baseline migration (`migrations/0000_init.sql`), regenerated with `drizzle-kit` when the schema changes.

## License

MIT

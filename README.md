# @the-byte-might/map-types

Shared domain models, Drizzle ORM database schemas, runtime Zod validators, GeoJSON spatial definitions, and AI streaming protocols for the Campus Map ecosystem.

---

## 📌 Why This Package Exists

The Campus Map platform consists of multiple decoupled applications and microservices:

- **`map-web`**: SvelteKit 5 web frontend with interactive Leaflet & Three.js 3D indoor maps.
- **`map-sync-worker`**: Cloudflare Worker responsible for ingesting, transforming, and synchronizing university schedule data.
- **`map-ai-worker`**: Cloudflare Worker running an LLM-powered campus concierge and navigation assistant.
- **Cloudflare D1 Database**: Relational SQLite database running at the edge.

Without a centralized contract repository, database models, API responses, GeoJSON structures, and AI protocol types would need to be re-declared across each service. This creates severe maintenance bottlenecks, version divergence, and runtime validation bugs.

**`@the-byte-might/map-types`** serves as the **Single Source of Truth (SSoT)** published to npm:

1. **End-to-End Type Safety**: Ensures full synchronization from Cloudflare D1 tables all the way to browser UI components.
2. **Dual-Layer Validation**: Provides compile-time TypeScript types alongside runtime Zod schemas for ingress API validation and database insertion constraints.
3. **Modular Subpath Exports**: Frontend clients can import clean GeoJSON interfaces or pure types without bundling database engines (`drizzle-orm`) into client-side bundles.

---

## 📦 Modular Entrypoints

This package provides granular entrypoints configured via package `exports`:

```json
{
	"@the-byte-might/map-types": "All shared types, DTOs, and runtime Zod schemas",
	"@the-byte-might/map-types/db": "Drizzle ORM table schemas for D1 database migrations and queries",
	"@the-byte-might/map-types/geojson": "Spatial models, GeoJSON schemas, navigation graphs, and routing paths",
	"@the-byte-might/map-types/ai": "Chat protocols, SSE stream chunks, function calling tools, and UI action triggers"
}
```

---

## 🏛️ Subdomains & Domain Model Architecture

The package is partitioned into focused, self-contained subdomains:

```
src/
├── shared/         # Universal primitives (ULID, audit timestamps, API envelopes)
├── institution/    # Physical campus hierarchy, staff, tags, and FAQs
├── spatial/        # Indoor maps, GeoJSON feature layers, and routing graphs
├── schedule/       # Academic schedules, time slots, and live teacher tracking
├── media/          # Cloudflare R2 asset metadata and polymorphic attachments
├── ai/             # LLM assistant streaming, tools, and UI action dispatchers
└── db/             # Aggregated schema export for Drizzle migrations
```

---

### 1. 🏛️ Institution Subdomain (`src/institution/`)

Models the physical and organizational structure of an educational institution.

- **Database Schemas (`schema.ts`)**:
  - `institutions`: Core university profile (slug, name, website).
  - `buildings`: Campus buildings with geographic lat/lng coordinates and GeoJSON map keys.
  - `floors`: Building levels (`levelNumber`, display names, floor map keys).
  - `rooms`: Specific locations (`code`, `name`, capacity, accessibility flag, and `roomType`).
  - `teachers`: Faculty directory (`fullName`, `academicTitle`, `department`, `avatarMediaId`).
  - `roomTeachers`: Assignment link table between rooms and teachers with roles (`head`, `assigned`, `assistant`).
  - `tags` & `entityTags`: Polymorphic tagging system for buildings, rooms, teachers, and subjects.
  - `faqItems`: Categorized campus FAQ entries with ordering.
- **TypeScript Types & DTOs (`types.ts`)**:
  - Select & Insert models: `Institution`, `NewInstitution`, `Building`, `Room`, `Teacher`, etc.
  - Composite joined types:
    - `InstitutionWithBuildings`: Institution with nested building arrays.
    - `BuildingWithFloors`: Building with level listings.
    - `RoomDetails`: Detailed room view including assigned teachers and attached tags.
- **Runtime Zod Schemas**:
  - `insertInstitutionSchema`, `insertBuildingSchema`, `insertRoomSchema`, `insertTeacherSchema`.
  - Enums: `roomTypeSchema` (`classroom`, `lecture_hall`, `lab`, `office`, `library`, `cafeteria`, `shelter`, etc.).

---

### 2. 🗺️ Spatial & Indoor Navigation Subdomain (`src/spatial/`, `./geojson`)

Defines the spatial geometry and topological network models required to render indoor multi-floor maps and compute pathfinding routes.

- **GeoJSON Feature Types**:
  - `RoomFeature`: GeoJSON `Polygon` with properties (`roomId`, `floorLevel`, `height`, `label`).
  - `WallFeature`: GeoJSON `LineString` representing structural walls (`thickness`, `height`).
  - `OpeningFeature`: GeoJSON `LineString` for doors, main entrances, elevators, and stairs.
  - `NavNodeFeature`: GeoJSON `Point` representing a wayfinding node with neighbor edges.
  - `BuildingMapGeoJSON`: Standard `FeatureCollection` for a full building or specific floor plan.
- **Navigation Graph & Routing**:
  - `NavEdge`: Directional edge with weights and wheelchair accessibility (`isAccessible`).
  - `NavNodeProperties`: Graph node data with connected neighbor edge lists.
  - `RouteSegment`: Floor-specific navigation segment containing sequential waypoint coordinates.
  - `RoutePath`: Full multi-floor routing path (`fromNodeId`, `toNodeId`, `totalDistance`, `segments`).
- **Runtime Zod Validation**:
  - `buildingMapGeoJSONSchema`: Validates GeoJSON payloads before rendering in WebGL/Leaflet.
  - `routePathSchema`: Validates computed navigation routes.

---

### 3. 📅 Schedule & Real-Time Availability Subdomain (`src/schedule/`)

Manages academic scheduling, recurring timetable events, and dynamic teacher location lookups.

- **Database Schemas (`schema.ts`)**:
  - `studentGroups`: Academic cohorts (faculty, specialty, course year).
  - `subjects`: Course catalogue (`code`, `name`, `shortName`).
  - `subjectTeachers`: Links courses with primary and assistant educators.
  - `timeSlots`: Scheduled period blocks (`startTime`, `endTime`, ordered by slot number).
  - `scheduleEvents`: Calendar lessons with recurrence rules (`dayOfWeek`, `weekParity`: `odd` | `even` | `all`, `lessonType`).
  - `scheduleEventTeachers` & `scheduleEventGroups`: Join tables binding events to educators and student cohorts.
- **TypeScript Types & DTOs (`types.ts`)**:
  - `ScheduleEventDetails`: Enriched event model containing full `Subject`, `Room`, `TimeSlot`, `teachers[]`, and `groups[]`.
  - `TeacherLocationStatus`: **Real-time computed status** indicating whether a teacher is currently lecturing, their current room, event ID, and when the session concludes.
- **Runtime Zod Schemas**:
  - `dayOfWeekSchema`, `weekParitySchema`, `lessonTypeSchema`, `timeStringSchema` (`HH:MM`), `isoDateSchema` (`YYYY-MM-DD`).

---

### 4. 🖼️ Media & Asset Storage Subdomain (`src/media/`)

Integrates Cloudflare R2 object storage with relational entity records.

- **Database Schemas (`schema.ts`)**:
  - `mediaAssets`: File storage metadata (`r2Key`, MIME type, byte size, alt text, and `kind`).
  - `entityMedia`: Polymorphic link table binding assets to institutions, buildings, floors, rooms, or teachers.
- **TypeScript Types & DTOs (`types.ts`)**:
  - `MediaKind`: `'photo' | 'panorama_360' | 'avatar' | 'geojson' | 'document'`.
  - `MediaEntityType`: Target entity classification.
  - `MediaCleanupCandidate`: Minimal projection DTO (`id`, `r2Key`, `deletedAt`) used by background pruning workers to delete orphaned files from Cloudflare R2.

---

### 5. 🤖 AI Assistant Subdomain (`src/ai/`, `./ai`)

Governs the communication protocol between the web client and the LLM concierge worker.

- **Streaming Protocols (`ChatStreamChunk`)**:
  Discriminated union for Server-Sent Events (SSE):
  - `{ kind: 'text', delta: string }`: Incremental response token.
  - `{ kind: 'action', action: UiActionTag }`: Dispatches interactive UI triggers to the client.
  - `{ kind: 'done' }`: Completion marker.
  - `{ kind: 'error', message: string }`: Stream error notification.
- **Client UI Actions (`UiActionTag`)**:
  Commands the frontend to perform camera or route navigation:
  - Types: `'route' | 'open_room' | 'open_teacher' | 'open_group'`.
- **LLM Tool Calling**:
  - `aiToolNameSchema`: Available function names (`get_group_schedule`, `get_teacher_location`, `get_room_info`, `search_rooms`).
  - `aiToolCallSchema` & `aiToolResultSchema`: Structured JSON payloads for model function calls.

---

### 6. 🧩 Shared Foundation (`src/shared/`)

- **Identifiers**: `entityIdSchema` enforces Crockford 26-character ULID strings (`/^[0-9A-HJKMNP-TV-Z]{26}$/`).
- **Database Mixins**:
  - `auditColumns`: `createdAt`, `updatedAt` with default SQL timestamps.
  - `softDeleteColumns`: `isDeleted` (boolean), `deletedAt` (nullable string).
  - `syncColumns`: `externalId`, `syncSessionId` for external integration tracking.
- **HTTP Envelopes**:
  - `ApiResponse<T>`: Standard `{ ok: true, data: T } | { ok: false, error: ApiError }` contract.

---

## 🚀 Installation & Usage

Install the package using your preferred package manager:

```bash
pnpm add @the-byte-might/map-types
# or
npm install @the-byte-might/map-types
```

### Dependency Architecture (`peerDependencies`)

To keep frontend bundles light and prevent ORM version conflicts:

- **`@types/geojson`** is in `dependencies`: automatically available in all consuming projects without separate installation.
- **`drizzle-orm`**, **`drizzle-zod`**, and **`zod`** are in `peerDependencies` (with Drizzle marked optional):
  - **Frontend (`map-web`)**: Uses `import type { ... }` from the root or imports from `./geojson`. `drizzle-orm` is not loaded or bundled.
  - **Backend Workers (`map-sync-worker`, `map-ai-worker`)**: Install their own `drizzle-orm` / `drizzle-zod` to execute queries and validate database inserts.

---

### Code Examples

#### 1. Consuming Types in Frontend (`map-web`)

```typescript
// Pure compile-time type import (zero runtime JS footprint)
import type {
	BuildingWithFloors,
	RoomDetails,
} from "@the-byte-might/map-types";

// Runtime spatial GeoJSON schemas from subpath
import {
	buildingMapGeoJSONSchema,
	type BuildingMapGeoJSON,
	type RoutePath,
} from "@the-byte-might/map-types/geojson";

function parseMap(data: unknown): BuildingMapGeoJSON {
	return buildingMapGeoJSONSchema.parse(data);
}
```

#### 2. Consuming Streaming AI Protocols (`map-web` & `map-ai-worker`)

```typescript
import {
	chatStreamChunkSchema,
	type ChatStreamChunk,
	type UiActionTag,
} from "@the-byte-might/map-types/ai";

function handleChunk(rawJson: unknown) {
	const chunk: ChatStreamChunk = chatStreamChunkSchema.parse(rawJson);
	if (chunk.kind === "action") {
		executeClientAction(chunk.action);
	}
}
```

#### 3. Database Operations & Ingress Validation (`map-sync-worker`)

```typescript
import { db } from "./db";
import { rooms } from "@the-byte-might/map-types/db";
import { insertRoomSchema, type NewRoom } from "@the-byte-might/map-types";

export async function createRoom(input: unknown) {
	// Validate incoming payload at runtime
	const validatedData: NewRoom = insertRoomSchema.parse(input);

	// Insert into Cloudflare D1
	await db.insert(rooms).values(validatedData);
}
```

---

## 🛠️ Development & Tooling

```bash
# Typecheck TypeScript definitions
pnpm typecheck

# Build declaration and JS bundles into dist/
pnpm build

# Lint and format code with Biome
pnpm lint
pnpm format

# Generate SQL migrations via Drizzle Kit
pnpm db:generate

# Apply local Cloudflare D1 migrations
pnpm db:migrate:local
```

---

## 📄 License

MIT

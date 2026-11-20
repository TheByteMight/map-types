import { sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	primaryKey,
	real,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { mediaAssets } from "../media/schema";
import {
	auditColumns,
	softDeleteColumns,
	syncColumns,
	ulidColumn,
} from "../shared/schema";

export const institutions = sqliteTable(
	"institutions",
	{
		id: ulidColumn("id").primaryKey(),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		shortName: text("short_name"),
		description: text("description"),
		website: text("website"),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("institutions_slug_idx").on(table.slug),
		check("institutions_id_len", sql`length(${table.id}) = 26`),
		check("institutions_slug_len", sql`length(${table.slug}) BETWEEN 1 AND 80`),
		check(
			"institutions_name_len",
			sql`length(${table.name}) BETWEEN 1 AND 200`,
		),
		check(
			"institutions_short_name_len",
			sql`${table.shortName} IS NULL OR length(${table.shortName}) <= 40`,
		),
		check(
			"institutions_desc_len",
			sql`${table.description} IS NULL OR length(${table.description}) <= 2000`,
		),
		check(
			"institutions_website_len",
			sql`${table.website} IS NULL OR length(${table.website}) <= 255`,
		),
	],
);

export const buildings = sqliteTable(
	"buildings",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		address: text("address"),
		description: text("description"),
		lat: real("lat").notNull(),
		lng: real("lng").notNull(),
		mapGeojsonKey: text("map_geojson_key"),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("buildings_institution_slug_idx").on(
			table.institutionId,
			table.slug,
		),
		index("buildings_institution_idx").on(table.institutionId),
		check("buildings_id_len", sql`length(${table.id}) = 26`),
		check("buildings_slug_len", sql`length(${table.slug}) BETWEEN 1 AND 80`),
		check("buildings_name_len", sql`length(${table.name}) BETWEEN 1 AND 150`),
		check(
			"buildings_address_len",
			sql`${table.address} IS NULL OR length(${table.address}) <= 255`,
		),
		check(
			"buildings_desc_len",
			sql`${table.description} IS NULL OR length(${table.description}) <= 2000`,
		),
		check("buildings_lat_range", sql`${table.lat} BETWEEN -90 AND 90`),
		check("buildings_lng_range", sql`${table.lng} BETWEEN -180 AND 180`),
		check(
			"buildings_geojson_key_len",
			sql`${table.mapGeojsonKey} IS NULL OR length(${table.mapGeojsonKey}) <= 255`,
		),
	],
);

export const floors = sqliteTable(
	"floors",
	{
		id: ulidColumn("id").primaryKey(),
		buildingId: ulidColumn("building_id").references(() => buildings.id),
		levelNumber: integer("level_number").notNull(),
		name: text("name").notNull(),
		mapGeojsonKey: text("map_geojson_key"),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("floors_building_level_idx").on(
			table.buildingId,
			table.levelNumber,
		),
		check("floors_id_len", sql`length(${table.id}) = 26`),
		check("floors_level_range", sql`${table.levelNumber} BETWEEN -20 AND 200`),
		check("floors_name_len", sql`length(${table.name}) BETWEEN 1 AND 80`),
		check(
			"floors_geojson_key_len",
			sql`${table.mapGeojsonKey} IS NULL OR length(${table.mapGeojsonKey}) <= 255`,
		),
	],
);

export const rooms = sqliteTable(
	"rooms",
	{
		id: ulidColumn("id").primaryKey(),
		buildingId: ulidColumn("building_id").references(() => buildings.id),
		floorId: ulidColumn("floor_id").references(() => floors.id),
		code: text("code").notNull(),
		name: text("name").notNull(),
		roomType: text("room_type").notNull(),
		capacity: integer("capacity"),
		description: text("description"),
		isAccessible: integer("is_accessible", { mode: "boolean" })
			.notNull()
			.default(false),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("rooms_building_code_idx").on(table.buildingId, table.code),
		index("rooms_floor_idx").on(table.floorId),
		check("rooms_id_len", sql`length(${table.id}) = 26`),
		check("rooms_code_len", sql`length(${table.code}) BETWEEN 1 AND 32`),
		check("rooms_name_len", sql`length(${table.name}) BETWEEN 1 AND 150`),
		check(
			"rooms_type_enum",
			sql`${table.roomType} IN ('classroom', 'lecture_hall', 'lab', 'office', 'restroom', 'library', 'cafeteria', 'shelter', 'other')`,
		),
		check(
			"rooms_capacity_range",
			sql`${table.capacity} IS NULL OR ${table.capacity} BETWEEN 0 AND 5000`,
		),
		check(
			"rooms_desc_len",
			sql`${table.description} IS NULL OR length(${table.description}) <= 2000`,
		),
	],
);

export const teachers = sqliteTable(
	"teachers",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		slug: text("slug").notNull(),
		fullName: text("full_name").notNull(),
		academicTitle: text("academic_title"),
		department: text("department"),
		email: text("email"),
		phone: text("phone"),
		bio: text("bio"),
		avatarMediaId: text("avatar_media_id").references(() => mediaAssets.id),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("teachers_institution_slug_idx").on(
			table.institutionId,
			table.slug,
		),
		index("teachers_institution_idx").on(table.institutionId),
		check("teachers_id_len", sql`length(${table.id}) = 26`),
		check("teachers_slug_len", sql`length(${table.slug}) BETWEEN 1 AND 100`),
		check(
			"teachers_full_name_len",
			sql`length(${table.fullName}) BETWEEN 1 AND 150`,
		),
		check(
			"teachers_title_len",
			sql`${table.academicTitle} IS NULL OR length(${table.academicTitle}) <= 100`,
		),
		check(
			"teachers_dept_len",
			sql`${table.department} IS NULL OR length(${table.department}) <= 150`,
		),
		check(
			"teachers_email_len",
			sql`${table.email} IS NULL OR length(${table.email}) <= 254`,
		),
		check(
			"teachers_phone_len",
			sql`${table.phone} IS NULL OR length(${table.phone}) <= 32`,
		),
		check(
			"teachers_bio_len",
			sql`${table.bio} IS NULL OR length(${table.bio}) <= 2000`,
		),
		check(
			"teachers_avatar_media_id_len",
			sql`${table.avatarMediaId} IS NULL OR length(${table.avatarMediaId}) = 26`,
		),
	],
);

export const roomTeachers = sqliteTable(
	"room_teachers",
	{
		roomId: ulidColumn("room_id").references(() => rooms.id),
		teacherId: ulidColumn("teacher_id").references(() => teachers.id),
		role: text("role").notNull().default("assigned"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.roomId, table.teacherId] }),
		index("room_teachers_teacher_idx").on(table.teacherId),
		check(
			"room_teachers_role_enum",
			sql`${table.role} IN ('head', 'assigned', 'assistant')`,
		),
	],
);

export const tags = sqliteTable(
	"tags",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		slug: text("slug").notNull(),
		label: text("label").notNull(),
		color: text("color"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		uniqueIndex("tags_institution_slug_idx").on(
			table.institutionId,
			table.slug,
		),
		check("tags_id_len", sql`length(${table.id}) = 26`),
		check("tags_slug_len", sql`length(${table.slug}) BETWEEN 1 AND 64`),
		check("tags_label_len", sql`length(${table.label}) BETWEEN 1 AND 64`),
		check(
			"tags_color_len",
			sql`${table.color} IS NULL OR length(${table.color}) <= 16`,
		),
	],
);

export const entityTags = sqliteTable(
	"entity_tags",
	{
		tagId: ulidColumn("tag_id").references(() => tags.id),
		entityType: text("entity_type").notNull(),
		entityId: ulidColumn("entity_id"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.tagId, table.entityType, table.entityId] }),
		index("entity_tags_target_idx").on(table.entityType, table.entityId),
		check(
			"entity_tags_type_enum",
			sql`${table.entityType} IN ('building', 'room', 'teacher', 'subject')`,
		),
		check("entity_tags_entity_id_len", sql`length(${table.entityId}) = 26`),
	],
);

export const faqItems = sqliteTable(
	"faq_items",
	{
		id: ulidColumn("id").primaryKey(),
		institutionId: ulidColumn("institution_id").references(
			() => institutions.id,
		),
		question: text("question").notNull(),
		answer: text("answer").notNull(),
		category: text("category"),
		sortOrder: integer("sort_order").notNull().default(0),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		index("faq_items_institution_idx").on(table.institutionId),
		check("faq_items_id_len", sql`length(${table.id}) = 26`),
		check(
			"faq_items_question_len",
			sql`length(${table.question}) BETWEEN 1 AND 300`,
		),
		check(
			"faq_items_answer_len",
			sql`length(${table.answer}) BETWEEN 1 AND 4000`,
		),
		check(
			"faq_items_category_len",
			sql`${table.category} IS NULL OR length(${table.category}) <= 64`,
		),
	],
);

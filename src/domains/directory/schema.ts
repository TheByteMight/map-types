import {
	index,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import {
	auditColumns,
	hasExternalId,
	idCheck,
	idColumn,
	jsonCheck,
	lenBetween,
	lenBetweenNullable,
	lenMax,
	metadataColumn,
	notDeleted,
	roleCheck,
	softDeleteColumns,
	syncColumns,
	ulidColumn,
} from "../../shared/db-columns.ts";
import { mediaAssets } from "../content/schema.ts";
import { spaces } from "../spatial/schema.ts";
import { venues } from "../venues/schema.ts";

/** Teacher, speaker, moderator, exhibitor, staff member. */
export const people = sqliteTable(
	"people",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		slug: text("slug").notNull(),
		fullName: text("full_name").notNull(),
		headline: text("headline"),
		affiliation: text("affiliation"),
		personType: text("person_type").notNull().default("member"),
		email: text("email"),
		phone: text("phone"),
		bio: text("bio"),
		avatarMediaId: text("avatar_media_id").references(() => mediaAssets.id),
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("people_venue_slug_active_idx")
			.on(table.venueId, table.slug)
			.where(notDeleted(table.isDeleted)),
		index("people_venue_idx").on(table.venueId),
		uniqueIndex("people_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("people", table.id),
		lenBetween("people_slug_len", table.slug, 1, 100),
		lenBetween("people_full_name_len", table.fullName, 1, 150),
		lenMax("people_headline_len", table.headline, 150),
		lenMax("people_affiliation_len", table.affiliation, 150),
		lenBetween("people_type_len", table.personType, 1, 64),
		lenMax("people_email_len", table.email, 254),
		lenMax("people_phone_len", table.phone, 32),
		lenMax("people_bio_len", table.bio, 2000),
		lenBetweenNullable(
			"people_avatar_media_id_len",
			table.avatarMediaId,
			26,
			26,
		),
		jsonCheck("people_metadata_valid", table.metadata),
	],
);

/** Academic subject or thematic track. */
export const topics = sqliteTable(
	"topics",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		code: text("code"),
		name: text("name").notNull(),
		shortName: text("short_name"),
		description: text("description"),
		color: text("color"),
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		index("topics_venue_idx").on(table.venueId),
		uniqueIndex("topics_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("topics", table.id),
		lenMax("topics_code_len", table.code, 32),
		lenBetween("topics_name_len", table.name, 1, 200),
		lenMax("topics_short_name_len", table.shortName, 40),
		lenMax("topics_desc_len", table.description, 2000),
		lenMax("topics_color_len", table.color, 16),
		jsonCheck("topics_metadata_valid", table.metadata),
	],
);

/** Student group, target audience or ticket type. */
export const audiences = sqliteTable(
	"audiences",
	{
		id: idColumn(),
		venueId: ulidColumn("venue_id").references(() => venues.id),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		category: text("category"),
		metadata: metadataColumn(),
		...auditColumns,
		...softDeleteColumns,
		...syncColumns,
	},
	(table) => [
		uniqueIndex("audiences_venue_slug_active_idx")
			.on(table.venueId, table.slug)
			.where(notDeleted(table.isDeleted)),
		index("audiences_venue_idx").on(table.venueId),
		uniqueIndex("audiences_venue_external_idx")
			.on(table.venueId, table.externalId)
			.where(hasExternalId(table.externalId)),
		idCheck("audiences", table.id),
		lenBetween("audiences_slug_len", table.slug, 1, 64),
		lenBetween("audiences_name_len", table.name, 1, 64),
		lenMax("audiences_category_len", table.category, 150),
		jsonCheck("audiences_metadata_valid", table.metadata),
	],
);

export const spacePeople = sqliteTable(
	"space_people",
	{
		spaceId: ulidColumn("space_id").references(() => spaces.id),
		personId: ulidColumn("person_id").references(() => people.id),
		role: text("role").notNull().default("assigned"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.spaceId, table.personId] }),
		index("space_people_person_idx").on(table.personId),
		roleCheck("space_people_role_len", table.role),
	],
);

export const topicPeople = sqliteTable(
	"topic_people",
	{
		topicId: ulidColumn("topic_id").references(() => topics.id),
		personId: ulidColumn("person_id").references(() => people.id),
		role: text("role").notNull().default("primary"),
		...auditColumns,
		...softDeleteColumns,
	},
	(table) => [
		primaryKey({ columns: [table.topicId, table.personId] }),
		index("topic_people_person_idx").on(table.personId),
		roleCheck("topic_people_role_len", table.role),
	],
);

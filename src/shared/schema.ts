import { sql } from "drizzle-orm";
import { integer, text } from "drizzle-orm/sqlite-core";

export const ulidColumn = (name: string) => text(name).notNull();

export const auditColumns = {
	createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
	updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
};

export const softDeleteColumns = {
	isDeleted: integer("is_deleted", { mode: "boolean" })
		.notNull()
		.default(false),
	deletedAt: text("deleted_at"),
};

export const syncColumns = {
	externalId: text("external_id"),
	syncSessionId: text("sync_session_id"),
};

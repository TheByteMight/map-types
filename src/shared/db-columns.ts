import { type SQL, sql } from "drizzle-orm";
import {
	type AnySQLiteColumn,
	check,
	integer,
	text,
} from "drizzle-orm/sqlite-core";
import type { GenericMetadata } from "./metadata.ts";

/** Primary key column: 26-char ULID text. */
export const idColumn = () => text("id").primaryKey();

/** Required ULID foreign key column (attach `.references` at call site). */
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

export const actionColumns = {
	actionUrl: text("action_url"),
	actionLabel: text("action_label"),
};

/** Nullable free-form JSON `metadata` column. */
export const metadataColumn = () =>
	text("metadata", { mode: "json" }).$type<GenericMetadata>();

const num = (value: number) => sql.raw(String(value));

/** `length(col) = 26`. */
export const idCheck = (table: string, column: AnySQLiteColumn) =>
	check(`${table}_id_len`, sql`length(${column}) = 26`);

/** `length(col) BETWEEN min AND max` for required text. */
export const lenBetween = (
	name: string,
	column: AnySQLiteColumn,
	min: number,
	max: number,
) => check(name, sql`length(${column}) BETWEEN ${num(min)} AND ${num(max)}`);

/** `col IS NULL OR length(col) <= max` for optional text. */
export const lenMax = (name: string, column: AnySQLiteColumn, max: number) =>
	check(name, sql`${column} IS NULL OR length(${column}) <= ${num(max)}`);

/** `col IS NULL OR length(col) BETWEEN min AND max` for optional text. */
export const lenBetweenNullable = (
	name: string,
	column: AnySQLiteColumn,
	min: number,
	max: number,
) =>
	check(
		name,
		sql`${column} IS NULL OR length(${column}) BETWEEN ${num(min)} AND ${num(max)}`,
	);

/** `json_valid(col)`, nullable-aware. */
export const jsonCheck = (
	name: string,
	column: AnySQLiteColumn,
	required = false,
) =>
	check(
		name,
		required
			? sql`json_valid(${column})`
			: sql`${column} IS NULL OR json_valid(${column})`,
	);

/** `col IN ('a', 'b', ...)` from a closed value list. */
export const inListCheck = (
	name: string,
	column: AnySQLiteColumn,
	values: readonly string[],
	nullable = false,
) => {
	const list = sql.raw(values.map((value) => `'${value}'`).join(", "));
	return check(
		name,
		nullable
			? sql`${column} IS NULL OR ${column} IN (${list})`
			: sql`${column} IN (${list})`,
	);
};

/** Partial-index predicate: row is not soft-deleted. */
export const notDeleted = (column: AnySQLiteColumn): SQL => sql`${column} = 0`;

/** Partial-index predicate: sync external id is present. */
export const hasExternalId = (column: AnySQLiteColumn): SQL =>
	sql`${column} IS NOT NULL`;

/** `action_url` / `action_label` length checks. */
export const actionChecks = (
	table: string,
	columns: { actionUrl: AnySQLiteColumn; actionLabel: AnySQLiteColumn },
) => [
	lenMax(`${table}_action_url_len`, columns.actionUrl, 512),
	lenMax(`${table}_action_label_len`, columns.actionLabel, 80),
];

/** Role column length check shared by junction tables. */
export const roleCheck = (name: string, column: AnySQLiteColumn) =>
	lenBetween(name, column, 1, 64);

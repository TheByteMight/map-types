import { z } from "zod";

/** Crockford Base32 ULID, exactly 26 characters. */
export const ulidSchema = z.string().regex(/^[0-9A-HJKMNP-TV-Z]{26}$/);
export type Ulid = z.infer<typeof ulidSchema>;

/** Lowercase kebab-case identifier. Length limits are applied per column. */
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** ISO 8601 date, `YYYY-MM-DD`. */
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** ISO 8601 datetime with seconds and optional fraction / offset (19..35 chars). */
export const isoDateTimeSchema = z
	.string()
	.regex(
		/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})?$/,
	);

/** ISO 8601 date or datetime (10..35 chars). */
export const isoDateOrDateTimeSchema = z.union([
	isoDateSchema,
	isoDateTimeSchema,
]);

/** 24h `HH:MM` time. */
export const hhmmTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** Absolute http(s) URL. */
export const urlSchema = z.url({ protocol: /^https?$/ }).max(512);

/** BCP 47-like locale tag, e.g. `uk`, `en`, `pt-BR`. */
export const localeSchema = z
	.string()
	.min(2)
	.max(16)
	.regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/);

/** Hex color: `#RGB`, `#RGBA`, `#RRGGBB` or `#RRGGBBAA`. */
export const hexColorSchema = z
	.string()
	.regex(/^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);

/** Open-ended snake_case type key (space type, event type, role...). */
export const typeKeySchema = z
	.string()
	.min(1)
	.max(64)
	.regex(/^[a-z][a-z0-9_]*$/);

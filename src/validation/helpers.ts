import type { z } from "zod";
import { ulidSchema, urlSchema } from "../schemas/primitives.ts";

/** Length refinement for a text column schema. */
export const len = (min: number, max: number) => (schema: z.ZodString) =>
	schema.min(min).max(max);

/** Optional-text length refinement (nullability is added by drizzle-zod). */
export const maxLen = (max: number) => (schema: z.ZodString) => schema.max(max);

/** ULID refinement for id / foreign key columns. */
export const ulid = () => ulidSchema;

/** `action_url` / `action_label` refinements. */
export const actionRefine = {
	actionUrl: () => urlSchema,
	actionLabel: len(1, 80),
};

/** True when `value` is neither `undefined` nor `null`. */
export const isSet = (value: unknown): boolean =>
	value !== undefined && value !== null;

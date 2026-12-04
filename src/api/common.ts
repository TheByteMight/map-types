import { z } from "zod";

export const apiErrorSchema = z.object({
	code: z.string().max(64),
	message: z.string().max(500),
	details: z.record(z.string(), z.unknown()).optional(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

export type ApiResponse<T> =
	| { ok: true; data: T }
	| { ok: false; error: ApiError };

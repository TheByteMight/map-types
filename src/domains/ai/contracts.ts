import { z } from "zod";
import { localeSchema, ulidSchema } from "../../shared/primitives.ts";

export const chatRoleSchema = z.enum(["user", "assistant", "system"]);
export type ChatRole = z.infer<typeof chatRoleSchema>;

export const chatMessageSchema = z.object({
	role: chatRoleSchema,
	content: z.string().min(1).max(2000),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatRequestSchema = z.object({
	venueId: ulidSchema,
	locale: localeSchema.optional(),
	message: z.string().min(1).max(500),
	history: z.array(chatMessageSchema).max(6).default([]),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const uiActionTypeSchema = z.enum(["route", "open"]);
export type UiActionType = z.infer<typeof uiActionTypeSchema>;

export const uiActionTargetTypeSchema = z.enum([
	"location",
	"space",
	"person",
	"program",
	"schedule_event",
]);
export type UiActionTargetType = z.infer<typeof uiActionTargetTypeSchema>;

export const uiActionTagSchema = z.object({
	type: uiActionTypeSchema,
	targetType: uiActionTargetTypeSchema,
	target: ulidSchema,
	label: z.string().min(1).max(100),
});
export type UiActionTag = z.infer<typeof uiActionTagSchema>;

export const chatStreamChunkSchema = z.discriminatedUnion("kind", [
	z.object({ kind: z.literal("text"), delta: z.string() }),
	z.object({ kind: z.literal("action"), action: uiActionTagSchema }),
	z.object({ kind: z.literal("done") }),
	z.object({ kind: z.literal("error"), message: z.string().max(300) }),
]);
export type ChatStreamChunk = z.infer<typeof chatStreamChunkSchema>;

export const aiToolNameSchema = z.enum([
	"get_audience_schedule",
	"get_person_location",
	"get_space_info",
	"search_spaces",
]);
export type AiToolName = z.infer<typeof aiToolNameSchema>;

export const aiToolCallSchema = z.object({
	id: z.string().min(1).max(64),
	name: aiToolNameSchema,
	arguments: z.record(z.string(), z.unknown()),
});
export type AiToolCall = z.infer<typeof aiToolCallSchema>;

export const aiToolResultSchema = z.object({
	callId: z.string().min(1).max(64),
	name: aiToolNameSchema,
	result: z.unknown(),
});
export type AiToolResult = z.infer<typeof aiToolResultSchema>;

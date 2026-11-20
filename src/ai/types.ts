import { z } from 'zod';
import { entityIdSchema } from '../shared/types';

export const chatRoleSchema = z.enum(['user', 'assistant', 'system']);
export type ChatRole = z.infer<typeof chatRoleSchema>;

export const chatMessageSchema = z.object({
  role: chatRoleSchema,
  content: z.string().min(1).max(2000),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const chatRequestSchema = z.object({
  institutionId: entityIdSchema,
  message: z.string().min(1).max(500),
  history: z.array(chatMessageSchema).max(6).default([]),
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const uiActionTypeSchema = z.enum([
  'route',
  'open_room',
  'open_teacher',
  'open_group',
]);
export type UiActionType = z.infer<typeof uiActionTypeSchema>;

export const uiActionTagSchema = z.object({
  type: uiActionTypeSchema,
  target: entityIdSchema,
  label: z.string().min(1).max(100),
});
export type UiActionTag = z.infer<typeof uiActionTagSchema>;

export const chatStreamChunkSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('text'), delta: z.string() }),
  z.object({ kind: z.literal('action'), action: uiActionTagSchema }),
  z.object({ kind: z.literal('done') }),
  z.object({ kind: z.literal('error'), message: z.string().max(300) }),
]);
export type ChatStreamChunk = z.infer<typeof chatStreamChunkSchema>;

export const aiToolNameSchema = z.enum([
  'get_group_schedule',
  'get_teacher_location',
  'get_room_info',
  'search_rooms',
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

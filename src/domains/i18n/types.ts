import type { entityTranslations } from "./schema.ts";

export type { TranslationFields, TranslationPayload } from "./fields.ts";

export type EntityTranslation = typeof entityTranslations.$inferSelect;
export type NewEntityTranslation = typeof entityTranslations.$inferInsert;

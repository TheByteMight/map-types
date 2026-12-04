import type {
	entityMedia,
	entityTags,
	faqItems,
	mediaAssets,
	tags,
} from "./schema.ts";

export type Tag = typeof tags.$inferSelect;
export type NewTag = typeof tags.$inferInsert;

export type EntityTag = typeof entityTags.$inferSelect;
export type NewEntityTag = typeof entityTags.$inferInsert;

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type NewMediaAsset = typeof mediaAssets.$inferInsert;

export type EntityMedia = typeof entityMedia.$inferSelect;
export type NewEntityMedia = typeof entityMedia.$inferInsert;

export type FaqItem = typeof faqItems.$inferSelect;
export type NewFaqItem = typeof faqItems.$inferInsert;

/** Minimal projection used by workers to prune orphaned R2 objects. */
export interface MediaCleanupCandidate {
	id: string;
	r2Key: string;
	deletedAt: string | null;
}

import { z } from "zod";

/** Single source for enum-like values shared by SQL CHECKs and Zod. */

export const domainPresetIds = [
	"education",
	"event",
	"office",
	"generic",
] as const;
export const domainPresetSchema = z.enum(domainPresetIds);
export type DomainPresetId = z.infer<typeof domainPresetSchema>;

export const locationTypes = ["indoor", "outdoor", "hybrid"] as const;
export const locationTypeSchema = z.enum(locationTypes);
export type LocationType = z.infer<typeof locationTypeSchema>;

export const programStatuses = [
	"draft",
	"active",
	"archived",
	"cancelled",
] as const;
export const programStatusSchema = z.enum(programStatuses);
export type ProgramStatus = z.infer<typeof programStatusSchema>;

export const scheduleEventStatuses = [
	"scheduled",
	"live",
	"cancelled",
	"postponed",
] as const;
export const scheduleEventStatusSchema = z.enum(scheduleEventStatuses);
export type ScheduleEventStatus = z.infer<typeof scheduleEventStatusSchema>;

export const daysOfWeek = [
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
	"sunday",
] as const;
export const dayOfWeekSchema = z.enum(daysOfWeek);
export type DayOfWeek = z.infer<typeof dayOfWeekSchema>;

export const weekParities = ["all", "odd", "even"] as const;
export const weekParitySchema = z.enum(weekParities);
export type WeekParity = z.infer<typeof weekParitySchema>;

export const tagEntityTypes = [
	"venue",
	"location",
	"floor",
	"space",
	"person",
	"topic",
	"audience",
	"program",
	"schedule_event",
] as const;
export const tagEntityTypeSchema = z.enum(tagEntityTypes);
export type TagEntityType = z.infer<typeof tagEntityTypeSchema>;

export const mediaEntityTypes = [
	"venue",
	"location",
	"floor",
	"space",
	"person",
	"topic",
	"program",
	"schedule_event",
] as const;
export const mediaEntityTypeSchema = z.enum(mediaEntityTypes);
export type MediaEntityType = z.infer<typeof mediaEntityTypeSchema>;

export const translationEntityTypes = [
	"venue",
	"location",
	"floor",
	"space",
	"person",
	"topic",
	"audience",
	"program",
	"schedule_event",
	"faq_item",
	"tag",
] as const;
export const translationEntityTypeSchema = z.enum(translationEntityTypes);
export type TranslationEntityType = z.infer<typeof translationEntityTypeSchema>;

export const mediaKinds = [
	"photo",
	"panorama_360",
	"avatar",
	"geojson",
	"model_3d",
	"document",
	"logo",
	"banner",
	"icon",
] as const;
export const mediaKindSchema = z.enum(mediaKinds);
export type MediaKind = z.infer<typeof mediaKindSchema>;

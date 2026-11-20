import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';
import { entityIdSchema } from '../shared/types';
import {
  buildings,
  entityTags,
  faqItems,
  floors,
  institutions,
  rooms,
  roomTeachers,
  tags,
  teachers,
} from './schema';

export const roomTypeSchema = z.enum([
  'classroom',
  'lecture_hall',
  'lab',
  'office',
  'restroom',
  'library',
  'cafeteria',
  'shelter',
  'other',
]);
export type RoomType = z.infer<typeof roomTypeSchema>;

export const roomTeacherRoleSchema = z.enum(['head', 'assigned', 'assistant']);
export type RoomTeacherRole = z.infer<typeof roomTeacherRoleSchema>;

export const tagEntityTypeSchema = z.enum(['building', 'room', 'teacher', 'subject']);
export type TagEntityType = z.infer<typeof tagEntityTypeSchema>;

export type Institution = InferSelectModel<typeof institutions>;
export type NewInstitution = InferInsertModel<typeof institutions>;

export type Building = InferSelectModel<typeof buildings>;
export type NewBuilding = InferInsertModel<typeof buildings>;

export type Floor = InferSelectModel<typeof floors>;
export type NewFloor = InferInsertModel<typeof floors>;

export type Room = InferSelectModel<typeof rooms>;
export type NewRoom = InferInsertModel<typeof rooms>;

export type Teacher = InferSelectModel<typeof teachers>;
export type NewTeacher = InferInsertModel<typeof teachers>;

export type RoomTeacher = InferSelectModel<typeof roomTeachers>;
export type NewRoomTeacher = InferInsertModel<typeof roomTeachers>;

export type Tag = InferSelectModel<typeof tags>;
export type NewTag = InferInsertModel<typeof tags>;

export type EntityTag = InferSelectModel<typeof entityTags>;
export type NewEntityTag = InferInsertModel<typeof entityTags>;

export type FaqItem = InferSelectModel<typeof faqItems>;
export type NewFaqItem = InferInsertModel<typeof faqItems>;

export const selectInstitutionSchema = createSelectSchema(institutions);
export const insertInstitutionSchema = createInsertSchema(institutions, {
  id: entityIdSchema,
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(200),
  shortName: z.string().max(40).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  website: z.string().url().max(255).nullable().optional(),
});

export const selectBuildingSchema = createSelectSchema(buildings);
export const insertBuildingSchema = createInsertSchema(buildings, {
  id: entityIdSchema,
  institutionId: entityIdSchema,
  slug: z.string().min(1).max(80),
  name: z.string().min(1).max(150),
  address: z.string().max(255).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  mapGeojsonKey: z.string().max(255).nullable().optional(),
});

export const selectFloorSchema = createSelectSchema(floors);
export const insertFloorSchema = createInsertSchema(floors, {
  id: entityIdSchema,
  buildingId: entityIdSchema,
  levelNumber: z.number().int().min(-20).max(200),
  name: z.string().min(1).max(80),
  mapGeojsonKey: z.string().max(255).nullable().optional(),
});

export const selectRoomSchema = createSelectSchema(rooms);
export const insertRoomSchema = createInsertSchema(rooms, {
  id: entityIdSchema,
  buildingId: entityIdSchema,
  floorId: entityIdSchema,
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(150),
  roomType: roomTypeSchema,
  capacity: z.number().int().min(0).max(5000).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
});

export const selectTeacherSchema = createSelectSchema(teachers);
export const insertTeacherSchema = createInsertSchema(teachers, {
  id: entityIdSchema,
  institutionId: entityIdSchema,
  slug: z.string().min(1).max(100),
  fullName: z.string().min(1).max(150),
  academicTitle: z.string().max(100).nullable().optional(),
  department: z.string().max(150).nullable().optional(),
  email: z.string().email().max(254).nullable().optional(),
  phone: z.string().max(32).nullable().optional(),
  bio: z.string().max(2000).nullable().optional(),
});

export const selectRoomTeacherSchema = createSelectSchema(roomTeachers);
export const insertRoomTeacherSchema = createInsertSchema(roomTeachers, {
  roomId: entityIdSchema,
  teacherId: entityIdSchema,
  role: roomTeacherRoleSchema,
});

export const selectTagSchema = createSelectSchema(tags);
export const insertTagSchema = createInsertSchema(tags, {
  id: entityIdSchema,
  institutionId: entityIdSchema,
  slug: z.string().min(1).max(64),
  label: z.string().min(1).max(64),
  color: z.string().max(16).nullable().optional(),
});

export const selectEntityTagSchema = createSelectSchema(entityTags);
export const insertEntityTagSchema = createInsertSchema(entityTags, {
  tagId: entityIdSchema,
  entityType: tagEntityTypeSchema,
  entityId: entityIdSchema,
});

export const selectFaqItemSchema = createSelectSchema(faqItems);
export const insertFaqItemSchema = createInsertSchema(faqItems, {
  id: entityIdSchema,
  institutionId: entityIdSchema,
  question: z.string().min(1).max(300),
  answer: z.string().min(1).max(4000),
  category: z.string().max(64).nullable().optional(),
});

export interface InstitutionWithBuildings extends Institution {
  buildings: Building[];
}

export interface BuildingWithFloors extends Building {
  floors: Floor[];
}

export interface RoomDetails extends Room {
  teachers: Array<Teacher & { role: RoomTeacherRole }>;
  tags: Tag[];
}

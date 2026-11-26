import { z } from "zod";

export const MAX_CAPTIONS = 500;

export const slideSchema = z.object({
  index: z.number().int().min(0),
  total: z.number().int().min(1),
  text: z.string().max(20_000),
  image: z.string().max(4_000_000).optional(),
});

export const captionSchema = z.object({
  id: z.string().min(1).max(64),
  text: z.string().max(5_000),
  final: z.boolean(),
  at: z.number(),
});

export const teacherEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("slide"), slide: slideSchema }),
  z.object({ type: z.literal("caption"), caption: captionSchema }),
  z.object({ type: z.literal("live"), live: z.boolean() }),
  z.object({ type: z.literal("end") }),
]);

export const createRoomSchema = z.object({
  title: z.string().trim().max(120).default(""),
  language: z.string().min(2).max(16),
});

export type SlideState = z.infer<typeof slideSchema>;
export type Caption = z.infer<typeof captionSchema>;
export type TeacherEvent = z.infer<typeof teacherEventSchema>;
export type CreateRoomInput = z.input<typeof createRoomSchema>;

export interface RoomState {
  code: string;
  title: string;
  language: string;
  live: boolean;
  ended: boolean;
  slide: SlideState | null;
  captions: Caption[];
  interim: string;
}

export type StreamMessage = { type: "snapshot"; room: RoomState } | TeacherEvent;

export interface RoomCredentials {
  code: string;
  key: string;
}

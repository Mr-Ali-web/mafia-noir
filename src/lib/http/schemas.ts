import { z } from "zod";
import { CHARACTER_IDS } from "@/lib/game/characters";
import { CHAT_LIMIT } from "@/lib/game/engine";

export const characterSchema = z
  .string()
  .refine((value) => CHARACTER_IDS.includes(value as (typeof CHARACTER_IDS)[number]), {
    message: "Noma’lum personaj",
  })
  .transform((value) => value as (typeof CHARACTER_IDS)[number]);

export const characterChoiceSchema = z.union([characterSchema, z.literal("random")]);

export const settingsSchema = z
  .object({
    seats: z.number().int().min(5).max(10).optional(),
    nightSeconds: z.number().int().min(40).max(120).optional(),
    daySeconds: z.number().int().min(45).max(240).optional(),
    voteSeconds: z.number().int().min(20).max(120).optional(),
  })
  .strict();

export const createRoomSchema = z.object({
  name: z.string().min(1).max(40),
  character: characterChoiceSchema,
  settings: settingsSchema.optional(),
  initData: z.string().max(8192).optional(),
});

export const joinRoomSchema = z.object({
  name: z.string().min(1).max(40),
  character: characterChoiceSchema,
  initData: z.string().max(8192).optional(),
});

export const actionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready"), ready: z.boolean() }),
  z.object({ type: z.literal("character"), character: characterSchema }),
  z.object({ type: z.literal("start") }),
  z.object({ type: z.literal("night"), targetId: z.string().min(1).max(64) }),
  z.object({ type: z.literal("vote"), targetId: z.union([z.string().min(1).max(64), z.literal("skip")]) }),
  z.object({
    type: z.literal("chat"),
    text: z.string().min(1).max(CHAT_LIMIT),
    channel: z.enum(["town", "mafia"]).optional(),
  }),
  z.object({ type: z.literal("settings"), settings: settingsSchema }),
  z.object({ type: z.literal("kick"), playerId: z.string().min(1).max(64) }),
  z.object({ type: z.literal("leave") }),
]);

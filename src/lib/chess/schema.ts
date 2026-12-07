import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Ism kamida 2 ta belgidan iborat bo‘lsin")
  .max(20, "Ism juda uzun");

export const chessCreateSchema = z.object({
  name: nameSchema,
  initData: z.string().max(4096).optional(),
  botLevel: z.enum(["boshlangich", "havaskor", "ustoz", "grandmagistr"]).optional(),
});

export const chessJoinSchema = z.object({
  name: nameSchema,
  initData: z.string().max(4096).optional(),
  token: z.string().max(200).optional(),
});

export const chessActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("move"),
    from: z.number().int().min(0).max(63),
    to: z.number().int().min(0).max(63),
    promotion: z.enum(["q", "r", "b", "n"]).optional(),
  }),
  z.object({ type: z.literal("resign") }),
  z.object({ type: z.literal("rematch") }),
  z.object({
    type: z.literal("bot"),
    level: z.enum(["boshlangich", "havaskor", "ustoz", "grandmagistr"]),
  }),
]);

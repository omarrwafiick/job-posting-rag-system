import z from "zod/v3";

export const ChatRequestSchema = z.object({
  query:  z
    .string()
    .trim()
    .min(1, "Query cannot be empty")
    .max(2000, "Query is too long"),
});
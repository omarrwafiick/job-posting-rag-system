import z from "zod/v3";

export const ChatRequestSchema = z.object({
  query: z.string().min(1, 'Query string is required'),
});
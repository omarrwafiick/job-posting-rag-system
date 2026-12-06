import z from "zod/v3";

const legacyChatRequestSchema = z.object({
  query: z.string().min(1, 'Query string is required'),
});

const promptChatRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  thread_id: z.number(),
});

export const ChatRequestSchema = z.union([
  legacyChatRequestSchema,
  promptChatRequestSchema,
]);
import { z } from "zod";

export const ChatRequestSchema = z.object({
  query: z
    .string("Query is required")
    .transform((query) =>
      query
        .normalize("NFKC")
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .replace(/\r\n?/g, "\n")
        .replace(/[^\S\n]+/g, " ")
        .trim()
    )
    .pipe(
      z.string()
        .min(1, "Query cannot be empty")
        .max(4000, "Query exceeds maximum allowed length")
    ),
});
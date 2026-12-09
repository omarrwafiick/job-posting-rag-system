import z from "zod/v3";

export const ChatRequestSchema = z.object({
  query: z
    .string({
      required_error: "Query is required",
      invalid_type_error: "Query must be a string",
    })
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
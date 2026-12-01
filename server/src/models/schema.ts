import { pgTable, serial, text, jsonb, vector, index, timestamp } from 'drizzle-orm/pg-core';

export const documentChunks = pgTable(
  'document_chunks',
  {
    id: serial('id').primaryKey(),
    content: text('content').notNull(),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull(),
    embedding: vector('embedding', { dimensions: 1536 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('embedding_cosine_idx').using(
      'hnsw',
      table.embedding.op('vector_cosine_ops')
    ),
  ]
);

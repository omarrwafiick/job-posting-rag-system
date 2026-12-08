import {
  pgTable,
  serial,
  text,
  jsonb,
  vector,
  index,
  timestamp,
  integer,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const documentChunks = pgTable(
  'document_chunks',
  {
    id: serial('id').primaryKey(),
    sourceId: text('source_id').notNull(),
    chunkIndex: integer('chunk_index').notNull(),
    content: text('content').notNull(),
    metadata: jsonb('metadata')
      .$type<Record<string, unknown>>()
      .notNull(),
    embedding: vector('embedding', { dimensions: 1536 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('embedding_cosine_idx').using(
      'hnsw',
      table.embedding.op('vector_cosine_ops')
    ),
    uniqueIndex('document_chunks_source_chunk_unique').on(
      table.sourceId,
      table.chunkIndex
    ),
  ]
);

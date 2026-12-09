import { cosineDistance, desc, gt, sql } from 'drizzle-orm';
import { Document } from '@langchain/core/documents';
import { db } from '../config/database/db.js';
import { documentChunks } from '../models/documentChunks.model.js';
import { VectorRepositoryInterface } from '../interfaces/vectorRepository.interface.js';

export class VectorRepository implements VectorRepositoryInterface<Document> {
  public async saveDocuments(
    documents: Document[],
    embeddings: number[][]
  ): Promise<void> {
    if (documents.length === 0) return;

    if (documents.length !== embeddings.length) {
      throw new Error('Documents and embeddings count mismatch');
    }

    const chunkCounters = new Map<string, number>();

    const rows = documents.map((doc, index) => {
      const sourceId = doc.metadata.sourceId ?? doc.metadata.sourceUrl;

      if (!sourceId) {
        throw new Error('Document must contain sourceId or sourceUrl');
      }

      const chunkIndex = chunkCounters.get(sourceId) ?? 0;
      chunkCounters.set(sourceId, chunkIndex + 1);

      return {
        content: doc.pageContent,
        metadata: doc.metadata,
        embedding: embeddings[index],
        sourceId,
        chunkIndex,
      };
    });

    await db
      .insert(documentChunks)
      .values(rows)
      .onConflictDoUpdate({
        target: [
          documentChunks.sourceId,
          documentChunks.chunkIndex,
        ],
        set: {
          content: sql`excluded.content`,
          metadata: sql`excluded.metadata`,
          embedding: sql`excluded.embedding`,
          updatedAt: new Date(),
        },
      });
  }

  public async similaritySearch(
    queryEmbedding: number[],
    limit = 5,
    minSimilarity = 0.5
  ) {
    const similarity = sql<number>`1 - (${cosineDistance(
      documentChunks.embedding,
      queryEmbedding
    )})`;

    return await db
      .select({
        id: documentChunks.id,
        content: documentChunks.content,
        metadata: documentChunks.metadata,
        similarity,
      })
      .from(documentChunks)
      .where(gt(similarity, minSimilarity))
      .orderBy((t) => desc(t.similarity))
      .limit(limit);
  }
}

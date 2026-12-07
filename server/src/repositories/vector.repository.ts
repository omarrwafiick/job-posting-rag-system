import { cosineDistance, desc, gt, sql } from 'drizzle-orm';
import { Document } from '@langchain/core/documents';
import { db } from '../config/database/db.js';
import { documentChunks } from '../models/schema.js';
import { VectorRepositoryInterface } from '../interfaces/vectorRepository.interface.js';

export class VectorRepository implements VectorRepositoryInterface<Document> {
  public async saveDocuments(
    documents: Document[],
    embeddings: number[][]
  ): Promise<void> {
    if (documents.length === 0) return;

    const rows = documents.map((doc, index) => ({
      content: doc.pageContent,
      metadata: doc.metadata,
      embedding: embeddings[index],
    }));

    await db.insert(documentChunks).values(rows);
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
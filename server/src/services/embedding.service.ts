import { Document } from '@langchain/core/documents';
import { embeddingModel } from '../config/agent/models';
import { EmbeddingServiceInterface } from '../interfaces/embedding.interface';
import { EmbeddingsInterface } from '@langchain/core/embeddings';

export class EmbeddingService implements EmbeddingServiceInterface<Document> {
  private model: EmbeddingsInterface;

  constructor() {
    this.model = embeddingModel;
  }

  public async embedDocuments(documents: Document[]): Promise<number[][]> {
    if (documents.length === 0) return [];
    const texts = documents.map((doc) => doc.pageContent);
    return await this.model.embedDocuments(texts);
  }

  public async embedQuery(query: string): Promise<number[]> {
    const cleanQuery = query.replace(/\n+/g, ' ').trim();
    if (!cleanQuery) {
      throw new Error('Cannot embed an empty query string');
    }

    return await this.model.embedQuery(cleanQuery);
  }
}

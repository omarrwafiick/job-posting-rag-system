import { OpenAIEmbeddings } from '@langchain/openai';
import { Document } from '@langchain/core/documents';
import { embeddingModel } from '../config/models';
import { EmbeddingServiceInterface } from '../interfaces/embedding.interface';

export class EmbeddingService implements EmbeddingServiceInterface<Document> {
  private model: OpenAIEmbeddings;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is missing in environment variables');
    }

    this.model = embeddingModel;
  }

  public async embedDocuments(documents: Document[]): Promise<number[][]> {
    if (documents.length === 0) return [];
    const texts = documents.map((doc) => doc.pageContent);
    return await this.model.embedDocuments(texts);
  }
}

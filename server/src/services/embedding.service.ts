import { OpenAIEmbeddings } from '@langchain/openai';
import { Document } from '@langchain/core/documents';
import { embeddingModel } from '../config/models';

export class EmbeddingService {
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

  public async embedQuery(query: string): Promise<number[]> {
    return await this.model.embedQuery(query);
  }
}

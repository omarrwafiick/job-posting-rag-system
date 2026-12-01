import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Document } from '@langchain/core/documents';

export class TextSplitterService {
  private splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  public async splitText(text: string): Promise<string[]> {
    if (!text || !text.trim()) return [];
    return await this.splitter.splitText(text);
  }

  public async splitWithMetadata(
    texts: string[],
    metadatas: Record<string, unknown>[]
  ): Promise<Document[]> {
    return await this.splitter.createDocuments(texts, metadatas);
  }
}

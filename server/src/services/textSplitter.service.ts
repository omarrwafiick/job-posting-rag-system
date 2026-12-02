import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { TextSplitterServiceInterface } from '../interfaces/textSplitter.interface';
import { Document } from '@langchain/core/documents';

export class TextSplitterService implements TextSplitterServiceInterface<Document> {
  private splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  public async splitText(text: string): Promise<string[]> {
    if (!text || !text.trim()) return [];
    return await this.splitter.splitText(text);
  }

  public async createDocumentsFromTexts(
    texts: string[],
    metadatas: Record<string, unknown>[]
  ): Promise<Document[]> {
    if (texts.length !== metadatas.length) {
      throw new Error('Texts and metadatas arrays must have the same length.');
    }
    return await this.splitter.createDocuments(texts, metadatas);
  }
}

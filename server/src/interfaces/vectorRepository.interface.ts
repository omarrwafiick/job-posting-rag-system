export interface VectorRepositoryInterface<T> {
  saveDocuments(documents: T[], embeddings: number[][]): Promise<void>;
  similaritySearch(
    query: string,
    limit?: number,
    minSimilarity?: number
  ): Promise<{
    id: number;
    content: string;
    metadata: Record<string, unknown>;
    similarity: number;
  }[]>;
}
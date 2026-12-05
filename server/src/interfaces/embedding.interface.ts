export interface EmbeddingServiceInterface<T> {
    embedDocuments(documents: T[]): Promise<number[][]>;
    embedQuery(query: string): Promise<number[]>;
}
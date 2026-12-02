export interface EmbeddingServiceInterface<T> {
    embedDocuments(documents: T[]): Promise<number[][]>;
}
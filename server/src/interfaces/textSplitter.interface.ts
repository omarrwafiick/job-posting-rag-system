export interface TextSplitterServiceInterface<T> {
    splitText(text: string): Promise<string[]>;
    createDocumentsFromTexts(
        texts: string[],
        metadatas: Record<string, unknown>[]
    ): Promise<T[]>;
}
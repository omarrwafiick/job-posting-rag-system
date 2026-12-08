export interface ExtractTextServiceInterface {
    extractText(record: any): string;
    extractMetadata(record: any): Record<string, unknown>;
}
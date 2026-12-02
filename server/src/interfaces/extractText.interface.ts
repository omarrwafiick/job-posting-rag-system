export interface ExtractTextServiceInterface {
    extractText(record: any): string;
    extractMetadata(record: any, workflowType: string): Record<string, unknown>;
}
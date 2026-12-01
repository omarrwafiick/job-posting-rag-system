import { Document } from '@langchain/core/documents';
import { LoadDataService } from './loadData.service.js';
import { TextSplitterService } from './textSplitter.service.js';
import { ExtractTextService } from './extractText.service.js';

export class IngestDataWorkflowService {
  constructor(
    private loadDataService: LoadDataService,
    private textSplitterService: TextSplitterService,
    private extractTextService: ExtractTextService
  ) {}

  /**
   * Executes the data ingestion workflow.
   * @param workflowType - The type of workflow to execute.
   * @param input - The input data for the workflow.
   * @param limitPerInput - Optional limit on the number of items to process per input.
   * @returns A promise that resolves to an array of Document objects.
   * @steps Load data using LoadDataService.
   *        Filter out invalid records.
   *        Extract text and metadata from valid records using ExtractTextService.
   *        Split the extracted texts into chunks using TextSplitterService.
   *        Return the resulting array of Document objects.
   * @throws Will throw an error if the workflow type is unsupported or if any service fails.
   * @example
   * const workflowService = new IngestDataWorkflowService(loadDataService, textSplitterService, extractTextService);
   * const documents = await workflowService.execute('linkedin', inputData, 10);
   */
  public async execute(
    workflowType: string,
    input: any[],
    limitPerInput: number | null = null
  ): Promise<Document[]> {
    const rawData = await this.loadDataService.loadData(
      workflowType,
      input,
      limitPerInput
    );

    const validRecords = rawData.filter((item: any) => item && !item.error);

    if (validRecords.length === 0) {
      return [];
    }

    const texts = validRecords.map((item) => 
      this.extractTextService.extractText(workflowType, item)
    );
    
    const metadatas = validRecords.map((item) =>
      this.extractTextService.extractMetadata(item, workflowType)
    );

    const chunks = await this.textSplitterService.createDocumentsFromTexts(
      texts,
      metadatas
    );

    return chunks;
  }
}

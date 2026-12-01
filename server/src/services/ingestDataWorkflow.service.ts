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

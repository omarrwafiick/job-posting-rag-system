import { Document } from '@langchain/core/documents';
import { LoadDataService } from './loadData.service.js';
import { TextSplitterService } from './textSplitter.service.js';
import { ConstantsService } from './constants.service.js';
import { ContentFormatService } from './contentFormat.service.js';

export class IngestDataWorkflowService {
  private readonly constants = new ConstantsService().FORMAT_TYPES;
 
  constructor(
    private loadDataService: LoadDataService,
    private textSplitterService: TextSplitterService,
    private contentFormatService: ContentFormatService,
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

    const documents = await this.getDocuments(rawData, workflowType);
    
    return documents;
  }

  private async getDocuments(
    rawData: any[],
    workflowType: string  
  ): Promise<Document[]> {
     const validItems = rawData.filter((item: any) => !item.error);

    const texts = validItems.map((item) => this.contentFormatService.formatRecordToText(this.constants.LINKEDIN, item));
    const metadatas = validItems.map((item: any) => ({
      source: item.url || item.input?.url || 'brightdata',
      workflowType,
      name: item.name || item.job_title || 'unknown',
    }));

    const documents = await this.textSplitterService.splitWithMetadata(
      texts,
      metadatas
    );

    return documents;
  }
}

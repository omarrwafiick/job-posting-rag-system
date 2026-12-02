import { LoadDataServiceInterface } from '../interfaces/loadData.interface.js';
import { TextSplitterServiceInterface } from '../interfaces/textSplitter.interface.js';
import { ExtractTextServiceInterface } from '../interfaces/extractText.interface.js';
import { EmbeddingServiceInterface } from '../interfaces/embedding.interface.js';
import { VectorRepositoryInterface } from '../interfaces/vectorRepository.interface.js';
import { Document } from '@langchain/core/documents';
import { logger } from '../utils/logger.util.js';

export class IngestDataWorkflowService {
  constructor(
    private loadDataService: LoadDataServiceInterface,
    private textSplitterService: TextSplitterServiceInterface<Document>,
    private extractTextService: ExtractTextServiceInterface,
    private embeddingService: EmbeddingServiceInterface<Document>,
    private vectorRepository: VectorRepositoryInterface<Document>,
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
   *        Embed the chunks using EmbeddingService.
   *        Save the chunks and their embeddings to the database using VectorRepository.
   * @throws Will throw an error if the workflow type is unsupported or if any service fails.
   * @example
   * const workflowService = new IngestDataWorkflowService(loadDataService, textSplitterService, extractTextService);
   * const documents = await workflowService.execute('linkedin', inputData, 10);
   */
    public async execute(
      workflowType: string,
      input: any[],
    ): Promise<{ scrapedRecords: number; insertedChunks: number }> {
      logger.info(`Starting data ingestion workflow for type: ${workflowType}`, { inputCount: input.length });
      const rawData = await this.loadDataService.execute(
        workflowType,
        input,
      );

      const validRecords = rawData.filter((item: any) => item && !item.error);

      if (validRecords.length === 0) {
        logger.warn(`No valid records found for workflow type: ${workflowType}`, { rawData });
        return { scrapedRecords: 0, insertedChunks: 0 };
      }

      logger.info(`Valid records found: ${validRecords.length} for workflow type: ${workflowType}`);
      
      const texts = validRecords.map((item) => 
        this.extractTextService.extractText(item)
      );
      
      const metadatas = validRecords.map((item) =>
        this.extractTextService.extractMetadata(item, workflowType)
      );

      logger.info(`Extracted texts and metadata for workflow type: ${workflowType}`, { textsCount: texts.length, metadatasCount: metadatas.length });
     
      const chunks = await this.textSplitterService.createDocumentsFromTexts(
        texts,
        metadatas
      );
  
      logger.info(`Created document chunks for workflow type: ${workflowType}`, { chunksCount: chunks.length });
      
      const vectors = await this.embeddingService.embedDocuments(chunks);
  
      logger.info(`Generated embeddings for document chunks for workflow type: ${workflowType}`, { vectorsCount: vectors.length });
      
      logger.info(`Saving document chunks and embeddings for workflow type: ${workflowType}`);
      
      await this.vectorRepository.saveDocuments(chunks, vectors);

      logger.info(`Data ingestion workflow completed for type: ${workflowType}`, { scrapedRecords: validRecords.length, insertedChunks: chunks.length });
      
      return {
          scrapedRecords: validRecords.length,
          insertedChunks: chunks.length,
      };
    }
}

import { LoadDataServiceInterface } from '../interfaces/loadData.interface.js';
import { TextSplitterServiceInterface } from '../interfaces/textSplitter.interface.js';
import { ExtractTextServiceInterface } from '../interfaces/extractText.interface.js';
import { EmbeddingServiceInterface } from '../interfaces/embedding.interface.js';
import { VectorRepositoryInterface } from '../interfaces/vectorRepository.interface.js';
import { logger } from '../utils/logger.util.js';

export class IngestDataWorkflowService<T> {
  constructor(
    private loadDataService: LoadDataServiceInterface,
    private textSplitterService: TextSplitterServiceInterface<T>,
    private extractTextService: ExtractTextServiceInterface,
    private embeddingService: EmbeddingServiceInterface<T>,
    private vectorRepository: VectorRepositoryInterface<T>,
  ) {}

  /**
   * Executes the data ingestion workflow.
    * @param workflowType - The type of workflow to execute.
    * @param input - The input data for the workflow.
    * @returns An object containing the number of scraped records and inserted chunks.
    * @throws Will throw an error if any step in the workflow fails.
    * @dependencies This method depends on the following services:
    * - LoadDataServiceInterface: Responsible for loading raw data based on the workflow type.
    * - TextSplitterServiceInterface: Responsible for splitting extracted text into manageable chunks.
    * - ExtractTextServiceInterface: Responsible for extracting text and metadata from raw records.
    * - EmbeddingServiceInterface: Responsible for generating embeddings for document chunks.
    * - VectorRepositoryInterface: Responsible for saving document chunks and their embeddings to a vector database.`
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

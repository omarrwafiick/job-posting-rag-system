import { AppJob } from ".";
import { VectorRepository } from "../repositories/vector.repository";
import { BrightDataService } from "../services/brightData.service";
import { ConstantsService } from "../services/constants.service";
import { EmbeddingService } from "../services/embedding.service";
import { ExtractTextService } from "../services/extractText.service";
import { IngestDataWorkflowService } from "../services/ingestDataWorkflow.service";
import { LoadDataService } from "../services/loadData.service";
import { TextSplitterService } from "../services/textSplitter.service";

export const IngestionCronJob: AppJob = {
  name: "LinkedIn Ingestion",
  schedule: "0 2 * * *",
  task: async () => {
    console.log('Starting scheduled LinkedIn ingestion...');
    const constants = new ConstantsService();
    await new IngestDataWorkflowService(
        new LoadDataService(new BrightDataService()),
        new TextSplitterService(),
        new ExtractTextService(),
        new EmbeddingService(),
        new VectorRepository()
    ).execute(
      'DISCOVER_JOBS_BY_KEYWORD',
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
      20
    );
    console.log('Scheduled LinkedIn ingestion complete.');
  }
}
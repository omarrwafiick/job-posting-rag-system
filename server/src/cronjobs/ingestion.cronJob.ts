import { AppJob } from ".";
import { ObjectContainer } from "../config/objectContainer";
import { ConstantsService } from "../services/constants.service";

export const IngestionCronJob: AppJob = {
  name: "LinkedIn Ingestion",
  schedule: "0 2 * * *",
  task: async () => {
    console.log('Starting scheduled LinkedIn ingestion...');
    const constants = new ConstantsService();
    await ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE).execute(
      'DISCOVER_JOBS_BY_KEYWORD',
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
    );
    console.log('Scheduled LinkedIn ingestion complete.');
  }
}
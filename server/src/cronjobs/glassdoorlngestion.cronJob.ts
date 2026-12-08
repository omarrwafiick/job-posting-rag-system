import { AppJob } from './index.js';
import { ObjectContainer } from '../config/runtime/objectContainer.js';
import { ConstantsService } from '../services/constants.service.js';
import { runWithPgLock } from '../utils/cronLock.util.js';

const constants = ConstantsService;

export const IngestCompaniesReviewsCronJob: AppJob = {
  name: 'Glassdoor Companies Reviews Ingestion',
  schedule: '0 6 * * *',
  task: () =>
    runWithPgLock(1005, 'Glassdoor Companies Reviews Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.GLASSDOOR.SCRAPE_COMPANY_REVIEWS_STRATEGY
      ).execute([
        constants.BRIGHTDATA.GLASSDOOR_DETAILS.INGEST_DATA,
      ]);
    }),
};

export const glassdoorIngestionCronJob: AppJob[] = [
  IngestCompaniesReviewsCronJob
];
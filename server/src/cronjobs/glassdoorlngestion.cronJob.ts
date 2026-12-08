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
        constants.OBJECT_CONTAINER_KEYS.INGEST_GLASSDOOR_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.GLASSDOOR.COMPANIES_REVIEW, [
        constants.BRIGHTDATA.GLASSDOOR_DETAILS.INGEST_DATA,
      ]);
    }),
};

export const glassdoorIngestionCronJob: AppJob[] = [
  IngestCompaniesReviewsCronJob
];
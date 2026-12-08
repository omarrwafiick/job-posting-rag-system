import { AppJob } from './index.js';
import { ObjectContainer } from '../config/runtime/objectContainer.js';
import { ConstantsService } from '../services/constants.service.js';
import { runWithPgLock } from '../utils/cronLock.util.js';

const constants = ConstantsService;

export const IngestJobsByKeywordCronJob: AppJob = {
  name: 'LinkedIn Jobs Ingestion',
  schedule: '0 2 * * *',
  task: () =>
    runWithPgLock(1001, 'LinkedIn Jobs Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.DISCOVER_JOBS_BY_KEYWORD, [
        { location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' },
      ]);
    }),
};

export const IngestProfilesByNameCronJob: AppJob = {
  name: 'LinkedIn Profiles By Name Ingestion',
  schedule: '0 3 * * *',
  task: () =>
    runWithPgLock(1002, 'LinkedIn Profiles By Name Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.SCRAPE_PROFILES_BY_NAME, [
        { first_name: 'Elad', last_name: 'Moshe' },
      ]);
    }),
};

export const IngestCompaniesByUrlCronJob: AppJob = {
  name: 'LinkedIn Companies Ingestion',
  schedule: '0 4 * * *',
  task: () =>
    runWithPgLock(1003, 'LinkedIn Companies Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.SCRAPE_COMPANIES_BY_URL, [
        constants.BRIGHTDATA.URLS.LINKEDIN,
      ]);
    }),
};

export const IngestPostsByCompanyUrlCronJob: AppJob = {
  name: 'LinkedIn Posts Ingestion',
  schedule: '0 5 * * *',
  task: () =>
    runWithPgLock(1004, 'LinkedIn Posts Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.DISCOVER_POSTS_BY_COMPANY_URL, [
        constants.BRIGHTDATA.URLS.LINKEDIN,
      ]);
    }),
};

export const IngestProfilesByUrlCronJob: AppJob = {
  name: 'LinkedIn Profiles By URL Ingestion',
  schedule: '0 6 * * *',
  task: () =>
    runWithPgLock(1005, 'LinkedIn Profiles By URL Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.SCRAPE_PROFILES_BY_URL, [
        constants.BRIGHTDATA.URLS.LINKEDIN,
      ]);
    }),
};

export const IngestionCronJob: AppJob[] = [
  IngestJobsByKeywordCronJob,
  IngestProfilesByNameCronJob,
  IngestCompaniesByUrlCronJob,
  IngestPostsByCompanyUrlCronJob,
  IngestProfilesByUrlCronJob,
];
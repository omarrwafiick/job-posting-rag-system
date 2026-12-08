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
        constants.OBJECT_CONTAINER_KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.LINKDIN.DISCOVER_JOBS_BY_KEYWORD, [
        ...constants.BRIGHTDATA.LINKDIN_DEATAILS.JOB_SEARCH
      ]);
    }),
};

export const IngestProfilesByNameCronJob: AppJob = {
  name: 'LinkedIn Profiles By Name Ingestion',
  schedule: '0 3 * * *',
  task: () =>
    runWithPgLock(1002, 'LinkedIn Profiles By Name Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.LINKDIN.SCRAPE_PROFILES_BY_NAME, [
        ...constants.BRIGHTDATA.LINKDIN_DEATAILS.PROFILE_NAMES,
      ]);
    }),
};

export const IngestCompaniesByUrlCronJob: AppJob = {
  name: 'LinkedIn Companies Ingestion',
  schedule: '0 4 * * *',
  task: () =>
    runWithPgLock(1003, 'LinkedIn Companies Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.LINKDIN.SCRAPE_COMPANIES_BY_URL, [
        ...constants.BRIGHTDATA.LINKDIN_DEATAILS.COMPANY_URLS,
      ]);
    }),
};

export const IngestPostsByCompanyUrlCronJob: AppJob = {
  name: 'LinkedIn Posts Ingestion',
  schedule: '0 5 * * *',
  task: () =>
    runWithPgLock(1004, 'LinkedIn Posts Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.LINKDIN.DISCOVER_POSTS_BY_COMPANY_URL, [
        ...constants.BRIGHTDATA.LINKDIN_DEATAILS.COMPANY_URLS,
      ]);
    }),
};

export const IngestProfilesByUrlCronJob: AppJob = {
  name: 'LinkedIn Profiles By URL Ingestion',
  schedule: '0 6 * * *',
  task: () =>
    runWithPgLock(1005, 'LinkedIn Profiles By URL Ingestion', async () => {
      await ObjectContainer.getObject(
        constants.OBJECT_CONTAINER_KEYS.INGEST_LINKDIN_DATA_WORKFLOW_SERVICE
      ).execute(constants.BRIGHTDATA.LOAD_DATA_TYPES.LINKDIN.SCRAPE_PROFILES_BY_URL, [
        ...constants.BRIGHTDATA.LINKDIN_DEATAILS.PROFILE_URLS,
      ]);
    }),
};

export const linkdinIngestionCronJob: AppJob[] = [
  IngestJobsByKeywordCronJob,
  IngestProfilesByNameCronJob,
  IngestCompaniesByUrlCronJob,
  IngestPostsByCompanyUrlCronJob,
  IngestProfilesByUrlCronJob,
];
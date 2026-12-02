import { AppJob } from ".";
import { ObjectContainer } from "../config/objectContainer";
import { ConstantsService } from "../services/constants.service";
import { logger } from "../utils/logger.util";

export const IngestJobsByKeywordCronJob: AppJob = {
  name: "LinkedIn Ingestion",
  schedule: "0 2 * * *",
  task: async () => {
    logger.info('Starting scheduled LinkedIn ingestion...');
    const constants = new ConstantsService();
    await ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE).execute(
      constants.BRIGHTDATA.DATASET_IDS.JOBS_BY_KEYWORD,
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
    );
    logger.info('Scheduled LinkedIn ingestion complete.');
  }
}

export const IngestProfilesByNameCronJob: AppJob = {
  name: "LinkedIn Profiles Ingestion",
  schedule: "0 3 * * *",
  task: async () => {
    logger.info('Starting scheduled LinkedIn profiles ingestion...');
    const constants = new ConstantsService();
    await ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE).execute(
      constants.BRIGHTDATA.DATASET_IDS.PROFILES_BY_NAME,
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
    );
    logger.info('Scheduled LinkedIn profiles ingestion complete.');
  }
}

export const IngestProfilesByUrlCronJob: AppJob = {
  name: "LinkedIn Profiles Ingestion",
  schedule: "0 6 * * *",
  task: async () => {
    logger.info('Starting scheduled LinkedIn profiles ingestion...');
    const constants = new ConstantsService();
    await ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE).execute(
      constants.BRIGHTDATA.DATASET_IDS.PROFILES_BY_URL,
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
    );
    logger.info('Scheduled LinkedIn profiles ingestion complete.');
  }
}

export const IngestCompaniesByUrlCronJob: AppJob = {
  name: "LinkedIn Companies Ingestion",
  schedule: "0 4 * * *",
  task: async () => {
    logger.info('Starting scheduled LinkedIn companies ingestion...');
    const constants = new ConstantsService();
    await ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE).execute(
      constants.BRIGHTDATA.DATASET_IDS.COMPANIES_BY_URL,
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
    );
    logger.info('Scheduled LinkedIn companies ingestion complete.');
  }
}

export const IngestPostsByCompanyUrlCronJob: AppJob = {
  name: "LinkedIn Posts Ingestion",
  schedule: "0 5 * * *",
  task: async () => {
    logger.info('Starting scheduled LinkedIn posts ingestion...');
    const constants = new ConstantsService();
    await ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.INGEST_DATA_WORKFLOW_SERVICE).execute(
      constants.BRIGHTDATA.DATASET_IDS.POSTS_BY_COMPANY_URL,
      [{ location: 'New York', keyword: 'AI Engineer', time_range: 'Past 24 hours' }],
    );
    logger.info('Scheduled LinkedIn posts ingestion complete.');
  }
}

export const IngestionCronJob = [IngestJobsByKeywordCronJob, IngestProfilesByNameCronJob, IngestCompaniesByUrlCronJob, IngestPostsByCompanyUrlCronJob, IngestProfilesByUrlCronJob];
import cron from 'node-cron';
import { logger } from '../utils/logger.util';

export interface AppJob {
  name: string;
  schedule: string;
  task: () => Promise<void>;
}

export class CronJobsScheduler {
    private jobs: AppJob[];

    constructor(jobs: AppJob[]) {
        this.jobs = jobs;
    }

    public start(): void {
        for (const job of this.jobs) {
            cron.schedule(job.schedule, async () => {
            logger.info('⏳ Starting scheduled LinkedIn ingestion...');
            try {
                await job.task();
                logger.info(`Scheduled job complete`);
            } catch (error) {
                logger.error('Scheduled job failed:', { err: error });
            }
            });
        }
    }
}

import cron from 'node-cron';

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
            console.log('⏳ Starting scheduled LinkedIn ingestion...');
            try {
                await job.task();
                console.log(`Scheduled job complete`);
            } catch (error) {
                console.error('Scheduled job failed:', error);
            }
            });
        }
    }
}

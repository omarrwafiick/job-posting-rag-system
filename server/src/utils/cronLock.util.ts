import { sql } from 'drizzle-orm';
import { database } from '../config/database/db.js';
import { logger } from './logger.util.js';

export async function runWithPgLock(
  lockId: number,
  jobName: string,
  task: () => Promise<void>
): Promise<void> {
  await database.db.transaction(async (tx) => {
    const result = await tx.execute<{ acquired: boolean }>(
      sql`SELECT pg_try_advisory_xact_lock(${lockId}) AS acquired`
    );

    if (!result.rows[0]?.acquired) {
      logger.warn(`[${jobName}] Skipped — already running.`);
      return;
    }

    logger.info(`[${jobName}] Starting...`);
    await task();
    logger.info(`[${jobName}] Completed.`);
  });
}

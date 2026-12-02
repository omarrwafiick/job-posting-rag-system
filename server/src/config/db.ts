import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { logger } from '../utils/logger.util';

export class Database {
  private static instance: Database;
  private pool: Pool;
  public db: NodePgDatabase;

  private constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is missing in environment variables');
    }

    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    this.pool.on('error', (err) => {
      logger.error('Unexpected PostgreSQL pool error:', err);
    });

    this.db = drizzle(this.pool);
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(): Promise<void> {
    try {
      const client = await this.pool.connect();
      await client.query('CREATE EXTENSION IF NOT EXISTS vector');
      logger.info('PostgreSQL connected successfully');
      client.release();
    } catch (error) {
      logger.error('Failed to connect to PostgreSQL:', { error });
      process.exit(1);
    }
  }

  public async disconnect(): Promise<void> {
    await this.pool.end();
    logger.info('PostgreSQL pool closed');
  }

  public async healthCheck(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }
}

export const database = Database.getInstance();
export const db = database.db;

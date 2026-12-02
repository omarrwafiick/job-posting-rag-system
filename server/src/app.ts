import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import sensible from '@fastify/sensible';
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { CronJobsScheduler } from './cronjobs';
import { IngestionCronJob } from './cronjobs/ingestion.cronJob';
import { chatRoutes } from './routes/chat.routes.js';
import { handleResponse } from './utils/response.util';
import rateLimit from '@fastify/rate-limit'

export class App {
  public app: FastifyInstance;

  constructor() {
    this.app = Fastify({
      logger: {
        level: process.env.LOG_LEVEL || 'info',
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  translateTime: 'HH:MM:ss Z',
                  ignore: 'pid,hostname',
                },
              }
            : undefined,
      },
    });

    this.initializeConfigs();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
    this.initializeCronJobsScheduler();
  }

  private initializeConfigs(): void {;
    this.app.setValidatorCompiler(validatorCompiler);
    this.app.setSerializerCompiler(serializerCompiler);
  }

  private initializeMiddlewares(): void {
    this.app.register(helmet);
    this.app.register(cors, {
      origin: process.env.CORS_ORIGIN || '*',
    });
    this.app.register(sensible);

    this.app.register(rateLimit, {
      max: 100,
      timeWindow: '1 minute',
      errorResponseBuilder: (_request, context) => ({
        statusCode: 429,
        error: 'Too Many Requests',
        message: `Rate limit exceeded. Try again in ${context.after}.`,
      }),
    });
  }

  private initializeRoutes(): void {
    this.app.withTypeProvider<ZodTypeProvider>().get('/health', async () => {
      return handleResponse(true, { status: 'ok', timestamp: new Date().toISOString() });
    });
    const prefix = `${process.env.API_PREFIX}/${process.env.API_VERSION}` || '/api/v1';
    chatRoutes(this.app, prefix);
  }

  private initializeErrorHandling(): void {
    this.app.setErrorHandler((error: any, request, reply) => {
      request.log.error(error);

      if (error.validation) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Validation Error',
          details: error.validation,
        });
      }

      return reply.status(error.statusCode || 500).send({
        ...handleResponse(false, {
          statusCode: error.statusCode || 500,
          error: error.name || 'Internal Server Error',
          message: error.message || 'Something went wrong',
        }),
      });
    });
  }

  private initializeCronJobsScheduler(): void {
    const cronJobsScheduler = new CronJobsScheduler([...IngestionCronJob]);
    cronJobsScheduler.start();
  }

  public async listen(port: number, host = '0.0.0.0'): Promise<void> {
    try {
      await this.app.ready();
      await this.app.listen({ port, host });
    } catch (err) {
      this.app.log.error(err);
      process.exit(1);
    }
  }
}
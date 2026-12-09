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
import { linkdinIngestionCronJob } from './cronjobs/linkdinlngestion.cronJob';
import { chatRoutes } from './routes/chat.routes.js';
import { handleResponse } from './utils/response.util';
import rateLimit from '@fastify/rate-limit';
import underPressure from '@fastify/under-pressure';
import jwt from '@fastify/jwt'
import { ConstantsService } from './services/constants.service';
import { authRoutes } from './routes/auth.routes';
import { glassdoorIngestionCronJob } from './cronjobs/glassdoorlngestion.cronJob';
import cookie from '@fastify/cookie';
import { logger } from './utils/logger.util';
import { permissionsCronJob } from './cronjobs/expirePermissions.cronJob';

const trustedProxyIps = process.env.TRUSTED_PROXY_IPS
  ?.split(',')
  .map((ip) => ip.trim())
  .filter(Boolean);

export class App {
  public app: FastifyInstance;
  private readonly isProd = process.env.NODE_ENV === 'production';
  private constants = ConstantsService;

  constructor() {

    this.app = Fastify({
      trustProxy: trustedProxyIps?.length ? trustedProxyIps : false,
      bodyLimit: 1048576,
      logger: {
        level: process.env.LOG_LEVEL || 'info',
        redact: [
          'req.headers.authorization',
          'req.headers["x-api-key"]',
          'req.headers.cookie',
          'res.headers["set-cookie"]',
        ],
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

    const allowedOrigins = process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
      : false;

    this.app.register(cors, {
      origin: process.env.NODE_ENV === 'production' ? allowedOrigins : true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
    
    this.app.register(sensible);

    this.app.register(underPressure, {
      maxEventLoopDelay: 1000,
      maxHeapUsedBytes: 1024 * 1024 * 1024,
      maxRssBytes: 1536 * 1024 * 1024,
      message: 'Server is under heavy load. Please try again later.',
      retryAfter: 50,
    });

    this.app.register(rateLimit, {
      max: 100,
      timeWindow: '1 minute',
      errorResponseBuilder: (_request, context) => ({
        error: 'Too Many Requests',
        message: `Rate limit exceeded. Try again in ${context.after}.`,
      }),
    });

    const securityData = this.constants.APP_SECURITY_KEY_DETAILS;

    if (process.env.JWT_SECRET) {
      this.app.register(jwt, {
        secret: process.env.JWT_SECRET,
        cookie: {
          cookieName: securityData.keyName,
          signed: false,
        },
        verify: {
          algorithms: [securityData.algorithm],
          allowedIss: securityData.issuer,
          allowedAud: securityData.audience,
        },
      });
    }else{
      logger.error("Secret was not provided to run the app security");
      return this.exitApp();
    }

    this.app.register(cookie);
  }

  private initializeRoutes(): void {
    this.app.withTypeProvider<ZodTypeProvider>().get('/health', async () => {
      return handleResponse(true, { status: 'ok', timestamp: new Date().toISOString() });
    });
    
    const appURL = `${process.env.API_PREFIX || '/api'}/${process.env.API_VERSION || 'v1'}`;
    
    this.app.register(
      async (app) => {
        await authRoutes(app, appURL);
        await chatRoutes(app, appURL);
      }
    )
  }

  private initializeErrorHandling(): void {
    this.app.setErrorHandler((error: any, request, reply) => {
      request.log.error(error);

      if (error.validation) {
        return reply.status(400).send(
          handleResponse(false,
            {
              error: 'Validation Error',
              message: error.validation,
            }
          )
        );
      }

      const statusCode = error.statusCode || 500;

      return reply.status(statusCode).send(
        handleResponse(false, {
          error: error.name || 'Internal Server Error',
          message:
            this.isProd && statusCode >= 500
              ? 'An unexpected internal error occurred'
              : error.message || 'Something went wrong',
        }),
      );
    });
  }

  private initializeCronJobsScheduler(): void {
    const cronJobsScheduler = new CronJobsScheduler([
      ...linkdinIngestionCronJob, 
      ...glassdoorIngestionCronJob,
      ...permissionsCronJob,
    ]);
    cronJobsScheduler.start();
  }

  public async listen(port: number, host = '0.0.0.0'): Promise<void> {
    try {
      await this.app.ready();
      await this.app.listen({ port, host });
    } catch (err) {
      this.app.log.error(err);
      this.exitApp();
    }
  }

  private exitApp(): void{
    process.exit(1);
  }
}
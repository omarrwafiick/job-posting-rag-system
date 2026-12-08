import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { AuthController } from '../controllers/auth.controller.js';
import { ConstantsService } from '../services/constants.service.js';

const constants = ConstantsService;

export async function authRoutes(app: FastifyInstance, prefix: string): Promise<void> {
  const server = app.withTypeProvider<ZodTypeProvider>();
  const authController = new AuthController();
  const routePrefix = prefix.replace(/^\/+|\/+$/g, '');

  server.post(
    `/${routePrefix}/${constants.APP_ROUTES.AUTH.MAIN}`,
    {
      config: {
        rateLimit: {
          max: 5,
          timeWindow: '1 minute',
        },
      },
    },
    await authController.generateSecret.bind(authController)
  );
}

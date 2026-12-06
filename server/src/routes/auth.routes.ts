import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { AuthController } from '../controllers/auth.controller.js';

export function authRoutes(app: FastifyInstance, prefix: string): void {
  const server = app.withTypeProvider<ZodTypeProvider>();
  const authController = new AuthController();
  const routePrefix = prefix.replace(/^\/+|\/+$/g, '');

  server.post(
    `/${routePrefix}/auth`,
    authController.generateSecret.bind(authController)
  );
}

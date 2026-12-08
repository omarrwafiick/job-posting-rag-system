import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ChatController } from '../controllers/chat.controller';
import { ChatRequestSchema } from '../validators/chatRequest.schema';
import { ConstantsService } from '../services/constants.service';
import { authorizationMiddleware } from '../middleware/authorization.middleware';

const constants = ConstantsService;

export async function chatRoutes(app: FastifyInstance, prefix: string): Promise<void> {
  const server = app.withTypeProvider<ZodTypeProvider>();
  const chatController = new ChatController();
  const routePrefix = prefix.replace(/^\/+|\/+$/g, '');

  server.post(
    `/${routePrefix}/${constants.APP_ROUTES.CHAT.MAIN}`,
    {
      preHandler: [authorizationMiddleware],
      schema: {
        body: ChatRequestSchema,
      },
      config: {
        rateLimit: {
          max: 20,
          timeWindow: '1 minute',
        },
      },
    },
    async () => await chatController.retreiveChatResponse.bind(chatController)
  );
}

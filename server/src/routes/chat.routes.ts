import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ChatController } from '../controllers/chat.controller';
import { ChatRequestSchema } from '../validators/chatRequest.schema';

export async function chatRoutes(app: FastifyInstance, prefix: string): Promise<void> {
  const server = app.withTypeProvider<ZodTypeProvider>();
  const chatController = new ChatController();
  const routePrefix = prefix.replace(/^\/+|\/+$/g, '');

  server.post(
    `/${routePrefix}/chat`,
    {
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
    await chatController.retreiveChatResponse.bind(chatController)
  );
}

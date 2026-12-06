import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { ChatController } from '../controllers/chat.controller.js';
import { ChatRequestSchema } from '../validators/chatRequest.schema.js';

export function chatRoutes(app: FastifyInstance, prefix: string): void {
  const server = app.withTypeProvider<ZodTypeProvider>();
  const chatController = new ChatController();
  const routePrefix = prefix.replace(/^\/+|\/+$/g, '');

  server.post(
    `/${routePrefix}/chat`,
    {
      schema: {
        body: ChatRequestSchema,
      },
    },
    chatController.retreiveChatResponse.bind(chatController)
  );
}

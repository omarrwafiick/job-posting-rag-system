import type { FastifyRequest, FastifyReply } from "fastify";
import { ChatRequestSchema } from "../validators/chatRequest.schema";
import { z } from "zod";
import { RetrieveGenerateService } from "../services/retrieveGenerate.service";
import { handleResponse } from "../utils/response.util";

export type ChatRequestBody = z.infer<typeof ChatRequestSchema>;

export class ChatController {
    private readonly retrieveGenerateService = new RetrieveGenerateService();
    public async retreiveChatResponse(
        request: FastifyRequest<{ Body: ChatRequestBody }>,
        reply: FastifyReply
    ): Promise<void> {
        const { query } = request.body;

        const response = await this.retrieveGenerateService.execute(query);

        return reply.status(200).send(handleResponse(true, response));
    }
}
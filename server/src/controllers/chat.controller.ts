import { FastifyRequest } from "fastify";
import { FastifyReply } from "fastify/types/reply";
import { ChatRequestSchema } from "../validators/chatRequest.schema";
import z from "zod/v3";
import { RetrieveGenerateService } from "../services/retrieveGenerate.service";
import { handleResponse } from "../utils/response.util";

export type ChatRequestBody = z.infer<typeof ChatRequestSchema>;

export class ChatController {
    private readonly retrieveGenerateService = new RetrieveGenerateService();
    public async retreiveChatResponse(
        request: FastifyRequest<{ Body: ChatRequestBody }>,
        reply: FastifyReply
    ): Promise<void> {
        const query = 'prompt' in request.body
            ? request.body.prompt
            : request.body.query;

        const response = await this.retrieveGenerateService.execute(query);

        return reply.status(200).send(handleResponse(true, response));
    }
}
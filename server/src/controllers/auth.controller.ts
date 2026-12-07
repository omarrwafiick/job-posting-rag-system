import { FastifyRequest } from "fastify";
import { FastifyReply } from "fastify/types/reply";
import { handleResponse } from "../utils/response.util";
import { ObjectContainer } from "../config/runtime/objectContainer";
import { ConstantsService } from "../services/constants.service";
import { AppTokenServiceInterface } from "../interfaces/appTokenService.interface";

const constants = ConstantsService;

export class AuthController {
    private readonly appTokenService: AppTokenServiceInterface = ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.APP_TOKEN_SERVICE);
    public async generateSecret(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<void> {
        const randomPayload = crypto.randomUUID();

        const token = await this.appTokenService.generate(randomPayload);
        
        return reply.status(200).send(handleResponse(true, { token }));
    }
}
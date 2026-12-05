import { FastifyRequest } from "fastify";
import { FastifyReply } from "fastify/types/reply";
import { handleResponse } from "../utils/response.util";
import { ObjectContainer } from "../config/objectContainer";
import { ConstantsService } from "../services/constants.service";
import { AppTokenService } from "../interfaces/appTokenService.interface";

const constants = new ConstantsService();

export class AuthController {
    private readonly appTokenService: AppTokenService = ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.APP_TOKEN_SERVICE);
    public async generateSecret(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<void> {
        const constants = new ConstantsService().APP_SECURITY_KEY_DETAILS;
        const randomPayload = crypto.randomUUID();
        const token = await this.appTokenService.generate(randomPayload, {
            algorithm: constants.algorithm,
            issuer: constants.issuer,
            audience: constants.audience,
            expiresIn: constants.expiresIn,
        });

        return reply.status(200).send(handleResponse(true, { token }));
    }
}
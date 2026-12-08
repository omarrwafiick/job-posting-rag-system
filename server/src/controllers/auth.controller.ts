import type { FastifyRequest, FastifyReply } from "fastify";
import { ObjectContainer } from "../config/runtime/objectContainer";
import { ConstantsService } from "../services/constants.service";
import { addCookieKey } from "../utils/cookies.util";

const constants = ConstantsService;

export class AuthController {
    private authService = ObjectContainer.getObject(constants.OBJECT_CONTAINER_KEYS.AUTH_SERVICE);
    
    public async generateSecret(
        request: FastifyRequest,
        reply: FastifyReply
    ): Promise<void> {
        const payload = {
            allowedRoutes: [
                ...constants.USER_ALLOWED_ROUTES
            ]
        };

        const token = await this.authService.generateToken(payload);
        
        addCookieKey(reply, constants.APP_SECURITY_KEY_DETAILS.keyName, token);

        return reply.status(200).send({ success: true });
    }
}
import type { FastifyRequest, FastifyReply } from "fastify";
import { ObjectContainer } from "../config/runtime/objectContainer";
import { addCookieKey } from "../utils/cookies.util";
import { handleResponse } from "../utils/response.util";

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

        const { token, sessionId } = await this.authService.generateToken(payload);

        const permissionAdded = await this.authService.addPermission(
            sessionId,
            [...payload.allowedRoutes]
        );
        if (!permissionAdded) {
            throw new Error("Failed to register permissions for the new session");
        }
        
        addCookieKey(reply, constants.APP_SECURITY_KEY_DETAILS.keyName, token);

        return reply.status(200).send(handleResponse(true, {}));
    }
}
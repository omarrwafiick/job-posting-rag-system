import type { FastifyRequest, FastifyReply } from 'fastify';
import { handleResponse } from '../utils/response.util';
import { ConstantsService } from '../services/constants.service';
import { clearCookieKey } from '../utils/cookies.util';

interface JwtPayload {
  sessionId: string;
  allowedRoutes?: string[];
}

const constants = ConstantsService;

export async function authorizationMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const decoded = await request.jwtVerify<JwtPayload>();

    const currentRoute = request.routeOptions.url || 'NONE';
    const userAllowedRoutes = decoded.allowedRoutes ?? [];

    if (!hasAccess(userAllowedRoutes, currentRoute)) {
      return reply.status(403).send(
        handleResponse(false, {
          error: 'Forbidden',
          message: 'Token does not have access to this route',
        })
      );
    }
  } catch (err) {
    clearCookie(reply);
    return reply.status(401).send(
      handleResponse(false, {
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      })
    );
  }
}

function clearCookie(reply: FastifyReply): void {
  clearCookieKey(reply, constants.APP_SECURITY_KEY_DETAILS.keyName);
}

function hasAccess(userAllowedRoutes: string[], currentRoute: string): boolean {
  return userAllowedRoutes.some((route) => currentRoute.includes(route));
}
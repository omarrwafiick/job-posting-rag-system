import type { FastifyReply } from 'fastify';
import type { CookieSerializeOptions } from '@fastify/cookie';
import '@fastify/cookie';
import { ConstantsService } from '../services/constants.service';

const isProduction = process.env.NODE_ENV === 'production';

const BASE_COOKIE_OPTIONS: CookieSerializeOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/',
};

const maxAge = ConstantsService.APP_SECURITY_KEY_DETAILS.expiresInSeconds;

export function addCookieKey(
  reply: FastifyReply,
  name: string,
  value: string,
  maxAgeSeconds = maxAge
): void {
  reply.setCookie(name, value, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: maxAgeSeconds,
  });
}

export function clearCookieKey(reply: FastifyReply, name: string): void {
  reply.clearCookie(name, BASE_COOKIE_OPTIONS);
}
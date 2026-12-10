import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import type { RequestHandler } from 'express';
import type { ApiError } from '@lasang-pinoy/shared';
import { allowedOrigins, type Env } from '../config/env';

export function corsMiddleware(env: Pick<Env, 'CLIENT_URL'>): RequestHandler {
  const origins = allowedOrigins(env);
  return cors({
    origin: (origin, cb) => {
      // Same-origin and server-to-server requests have no Origin header.
      if (!origin || origins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    methods: ['GET', 'HEAD', 'OPTIONS'],
    maxAge: 600,
  });
}

export function helmetMiddleware(): RequestHandler {
  // A JSON API serves no HTML, so the strictest content security policy is fine.
  return helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'none'"] } } });
}

export function rateLimitMiddleware(
  env: Pick<Env, 'RATE_LIMIT_WINDOW_MS' | 'RATE_LIMIT_MAX'>,
): RequestHandler {
  const body: ApiError = {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Hinay-hinay lang, please retry soon.',
    },
  };
  return rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: env.RATE_LIMIT_MAX,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: body,
  });
}

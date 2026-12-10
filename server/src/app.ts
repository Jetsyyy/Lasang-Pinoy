import express, { type Express } from 'express';
import type { Env } from './config/env';
import type { AppDatabase } from './db/client';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { corsMiddleware, helmetMiddleware, rateLimitMiddleware } from './middleware/security';
import { apiRouter } from './routes';

export interface AppOptions {
  db: AppDatabase;
  env: Pick<Env, 'CLIENT_URL' | 'RATE_LIMIT_WINDOW_MS' | 'RATE_LIMIT_MAX' | 'NODE_ENV'>;
}

export function createApp({ db, env }: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  // Behind Vercel/Render's proxy, so rate limiting sees the real client IP.
  if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

  app.use(helmetMiddleware());
  app.use(corsMiddleware(env));
  app.use('/api', rateLimitMiddleware(env));
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/v1', apiRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

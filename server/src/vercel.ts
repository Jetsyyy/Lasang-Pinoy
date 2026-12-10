/**
 * Vercel serverless entry. api/index.js re-exports this module's default export.
 * The app (and the database pool) is created once per function instance and reused
 * across requests while the instance stays warm. Migrations are NOT run here:
 * run `npm run seed` (or `npm run db:migrate`) against Neon before deploying.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { bootstrap } from './bootstrap';
import { loadEnv } from './config/env';
import { startupFailure } from './utils/startupFailure';

type Handler = (req: IncomingMessage, res: ServerResponse) => void;

let handler: Handler;
try {
  handler = (await bootstrap(loadEnv())).app;
} catch (err) {
  // Without this Vercel only says FUNCTION_INVOCATION_FAILED; answer with what is wrong instead.
  console.error(err);
  const body = JSON.stringify(startupFailure(err));
  handler = (_req, res) => {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(body);
  };
}

export default handler;

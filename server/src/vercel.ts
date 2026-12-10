/**
 * Vercel serverless entry. api/[...path].js re-exports this module's default export.
 * The app (and the database pool) is created once per function instance and reused
 * across requests while the instance stays warm. Migrations are NOT run here:
 * run `npm run seed` (or `npm run db:migrate`) against Neon before deploying.
 */
import { bootstrap } from './bootstrap';
import { loadEnv } from './config/env';

const { app } = await bootstrap(loadEnv());

export default app;

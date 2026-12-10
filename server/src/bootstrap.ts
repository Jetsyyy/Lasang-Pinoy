import type { Express } from 'express';
import { createApp } from './app';
import type { Env } from './config/env';
import { createDb, type DbHandle } from './db/client';
import { isDatabaseEmpty, seedDatabase } from './db/seed';

/**
 * Connects the database and builds the Express app. Shared by the long-running server
 * (src/index.ts) and the Vercel function (src/vercel.ts).
 * In pglite mode the in-process database is migrated and seeded first, so it works with no setup.
 */
export async function bootstrap(env: Env): Promise<{ app: Express; handle: DbHandle }> {
  const handle = await createDb(env);
  if (env.DB_DRIVER === 'pglite') {
    await handle.migrate();
    if (await isDatabaseEmpty(handle.db)) {
      const counts = await seedDatabase(handle.db);
      console.log(`Seeded local PGlite database: ${counts.recipes} recipes.`);
    }
  }
  return { app: createApp({ db: handle.db, env }), handle };
}

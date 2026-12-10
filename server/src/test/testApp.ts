import type { Express } from 'express';
import { createApp } from '../app';
import { createDb, type DbHandle } from '../db/client';
import { seedDatabase } from '../db/seed';

export interface TestContext {
  app: Express;
  handle: DbHandle;
}

/** A fresh in-memory Postgres (PGlite), migrated and seeded from server/seed. */
export async function createTestApp(
  overrides: { RATE_LIMIT_MAX?: number } = {},
): Promise<TestContext> {
  const handle = await createDb({
    DB_DRIVER: 'pglite',
    DATABASE_URL: undefined,
    PGLITE_DATA_DIR: undefined,
  });
  await handle.migrate();
  await seedDatabase(handle.db);
  const app = createApp({
    db: handle.db,
    env: {
      NODE_ENV: 'test',
      CLIENT_URL: 'http://localhost:5173',
      RATE_LIMIT_WINDOW_MS: 60_000,
      RATE_LIMIT_MAX: overrides.RATE_LIMIT_MAX ?? 10_000,
    },
  });
  return { app, handle };
}

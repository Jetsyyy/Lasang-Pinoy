import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type { Env } from '../config/env';
import * as schema from './schema';

export type Schema = typeof schema;
/** Driver-agnostic database type: works for node-postgres (Neon) and PGlite. */
export type AppDatabase = PgDatabase<PgQueryResultHKT, Schema>;

export interface DbHandle {
  db: AppDatabase;
  /** Applies all pending migrations from src/db/migrations. */
  migrate: () => Promise<void>;
  close: () => Promise<void>;
}

const migrationsFolder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

export async function createDb(
  env: Pick<Env, 'DB_DRIVER' | 'DATABASE_URL' | 'PGLITE_DATA_DIR'> &
    Partial<Pick<Env, 'DB_POOL_MAX'>>,
): Promise<DbHandle> {
  if (env.DB_DRIVER === 'pglite') {
    const { PGlite } = await import('@electric-sql/pglite');
    const { drizzle } = await import('drizzle-orm/pglite');
    const { migrate } = await import('drizzle-orm/pglite/migrator');
    const client = new PGlite(env.PGLITE_DATA_DIR || undefined);
    const db = drizzle(client, { schema });
    return {
      db,
      migrate: () => migrate(db, { migrationsFolder }),
      close: () => client.close(),
    };
  }

  const { Pool } = await import('pg');
  const { drizzle } = await import('drizzle-orm/node-postgres');
  const { migrate } = await import('drizzle-orm/node-postgres/migrator');
  const pool = new Pool({ connectionString: env.DATABASE_URL, max: env.DB_POOL_MAX ?? 5 });
  const db = drizzle(pool, { schema });
  return {
    db,
    migrate: () => migrate(db, { migrationsFolder }),
    close: () => pool.end(),
  };
}

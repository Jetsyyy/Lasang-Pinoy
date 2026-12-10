/**
 * npm run seed — migrates, clears content tables and loads server/seed/*.json.
 * In production you must pass --yes, because this replaces all recipe content.
 */
import 'dotenv/config';
import { loadEnv } from '../config/env';
import { createDb } from './client';
import { clearDatabase, loadSeed, seedDatabase } from './seed';

async function main(): Promise<void> {
  const env = loadEnv();
  if (env.NODE_ENV === 'production' && !process.argv.includes('--yes')) {
    throw new Error('Refusing to reseed a production database without --yes.');
  }
  const data = await loadSeed(); // validate the JSON before touching the database
  const handle = await createDb(env);
  try {
    await handle.migrate();
    await clearDatabase(handle.db);
    const counts = await seedDatabase(handle.db, data);
    console.log('Seeded:', counts);
  } finally {
    await handle.close();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

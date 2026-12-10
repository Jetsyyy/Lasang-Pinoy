import 'dotenv/config';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { createDb } from './db/client';
import { isDatabaseEmpty, seedDatabase } from './db/seed';

async function main(): Promise<void> {
  const env = loadEnv();
  const handle = await createDb(env);

  if (env.DB_DRIVER === 'pglite') {
    // Local mode: no Neon needed. Build the schema and seed it on start.
    await handle.migrate();
    if (await isDatabaseEmpty(handle.db)) {
      const counts = await seedDatabase(handle.db);
      console.log(`Seeded local PGlite database: ${counts.recipes} recipes.`);
    }
  }

  const app = createApp({ db: handle.db, env });
  const server = app.listen(env.PORT, () => {
    console.log(`Lasang Pinoy API listening on http://localhost:${env.PORT}/api/v1`);
  });

  const shutdown = () => {
    server.close(() => {
      void handle.close().then(() => process.exit(0));
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});

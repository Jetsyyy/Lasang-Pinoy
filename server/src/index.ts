import 'dotenv/config';
import { bootstrap } from './bootstrap';
import { loadEnv } from './config/env';

async function main(): Promise<void> {
  const env = loadEnv();
  const { app, handle } = await bootstrap(env);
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

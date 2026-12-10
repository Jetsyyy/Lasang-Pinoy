import 'dotenv/config';
import { loadEnv } from '../config/env';
import { createDb } from './client';

const handle = await createDb(loadEnv());
try {
  await handle.migrate();
  console.log('Migrations applied.');
} finally {
  await handle.close();
}

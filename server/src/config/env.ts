import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
    /** The only origin allowed by CORS. Comma-separate to allow several (e.g. preview URLs). */
    CLIENT_URL: z.string().min(1).default('http://localhost:5173'),
    /** pg = a real Postgres such as Neon. pglite = in-process Postgres for local tries and tests. */
    DB_DRIVER: z.enum(['pg', 'pglite']).default('pg'),
    DATABASE_URL: z.string().optional(),
    /** pg only: max connections per process. Keep low on serverless (use Neon's pooled URL). */
    DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(5),
    /** pglite only: folder to keep data in. Leave empty for an in-memory database. */
    PGLITE_DATA_DIR: z.string().optional(),
    RATE_LIMIT_WINDOW_MS: z.coerce
      .number()
      .int()
      .positive()
      .default(15 * 60 * 1000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
  })
  .superRefine((env, ctx) => {
    if (env.DB_DRIVER === 'pg' && !env.DATABASE_URL) {
      ctx.addIssue({
        code: 'custom',
        path: ['DATABASE_URL'],
        message: 'DATABASE_URL is required when DB_DRIVER=pg (copy it from your Neon dashboard).',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${details}`);
  }
  return parsed.data;
}

export function allowedOrigins(env: Pick<Env, 'CLIENT_URL'>): string[] {
  return env.CLIENT_URL.split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

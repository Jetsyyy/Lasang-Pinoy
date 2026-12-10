import { describe, expect, it } from 'vitest';
import { allowedOrigins, loadEnv } from './env';

describe('loadEnv', () => {
  it('requires DATABASE_URL for the pg driver', () => {
    expect(() => loadEnv({ DB_DRIVER: 'pg' })).toThrow(/DATABASE_URL/);
  });

  it('does not need DATABASE_URL for pglite and applies defaults', () => {
    const env = loadEnv({ DB_DRIVER: 'pglite' });
    expect(env).toMatchObject({ PORT: 4000, CLIENT_URL: 'http://localhost:5173' });
  });

  it('splits and normalises allowed origins', () => {
    expect(allowedOrigins({ CLIENT_URL: 'https://a.app/, https://b.app' })).toEqual([
      'https://a.app',
      'https://b.app',
    ]);
  });
});

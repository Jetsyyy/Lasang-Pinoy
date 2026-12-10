import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // PGlite boots a real Postgres in-process; give it time on slow machines.
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});

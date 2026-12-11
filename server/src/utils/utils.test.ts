import { describe, expect, it } from 'vitest';
import { dayNumber } from '../services/recipeService';
import { likePattern } from './like';
import { paginationMeta } from './pagination';
import { startupFailure } from './startupFailure';
import { loadEnv } from '../config/env';

describe('likePattern', () => {
  it('escapes LIKE wildcards', () => {
    expect(likePattern('50%_off\\')).toBe('%50\\%\\_off\\\\%');
  });
});

describe('paginationMeta', () => {
  it('always reports at least one page', () => {
    expect(paginationMeta(1, 12, 0).totalPages).toBe(1);
    expect(paginationMeta(2, 5, 11).totalPages).toBe(3);
  });
});

describe('dayNumber', () => {
  it('counts whole UTC days since 1970', () => {
    expect(dayNumber('1970-01-02')).toBe(1);
    expect(dayNumber('2026-12-11') - dayNumber('2026-12-10')).toBe(1);
  });
});

describe('startupFailure', () => {
  it('names missing settings without their values', () => {
    let err: unknown;
    try {
      loadEnv({ NODE_ENV: 'production', DB_DRIVER: 'pg' });
    } catch (e) {
      err = e;
    }
    const body = startupFailure(err);
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(body.error.message).toContain('DATABASE_URL');
    expect(body.error.message).not.toContain('\n');
  });

  it('points at similarly named database variables, by name only', () => {
    let err: unknown;
    try {
      loadEnv({ DB_DRIVER: 'pg' });
    } catch (e) {
      err = e;
    }
    const env = {
      'DATABASE_URL ': 'postgresql://user:secret@host/db',
      POSTGRES_URL: '',
      DATABASE_URL: '',
      PATH: '/usr/bin',
    };
    const { message } = startupFailure(err, env).error;
    expect(message).toContain(
      'Similar names that are set: "DATABASE_URL ", "DATABASE_URL" (empty), "POSTGRES_URL" (empty).',
    );
    expect(message).not.toContain('secret');
    expect(message).not.toContain('PATH');
  });

  it('keeps other failures generic, since they may hold connection details', () => {
    const body = startupFailure(new Error('connect ECONNREFUSED secret-host:5432'));
    expect(body.error.message).not.toContain('secret-host');
  });
});

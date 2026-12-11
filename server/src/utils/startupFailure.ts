import type { ApiError } from '@lasang-pinoy/shared';

/**
 * The error body the API answers with when it could not start. Missing or invalid settings are
 * named (their values never are), so a broken deploy says what to fix; any other failure stays
 * generic because its message could carry connection details.
 */
export function startupFailure(
  err: unknown,
  env: Record<string, string | undefined> = process.env,
): ApiError {
  if (!(err instanceof Error && err.message.startsWith('Invalid environment variables'))) {
    return {
      error: { code: 'INTERNAL_ERROR', message: 'The API could not start. See the function logs.' },
    };
  }
  let message = `The API could not start. ${err.message.replace(/\s*\n\s*/g, ' ')}`;
  const similar = similarDatabaseNames(env);
  if (similar.length > 0) message += ` Similar names that are set: ${similar.join(', ')}.`;
  return { error: { code: 'INTERNAL_ERROR', message } };
}

/**
 * Names (never values) of set variables that look like a mistyped or differently named database
 * URL, e.g. "DATABASE_URL " with a space, or POSTGRES_URL from a database integration.
 */
export function similarDatabaseNames(env: Record<string, string | undefined>): string[] {
  return (
    Object.keys(env)
      // DATABASE_URL itself only when it is set but empty.
      .filter(
        (name) =>
          (name !== 'DATABASE_URL' || !env[name]) && /database|postgres|neon|pg_?url/i.test(name),
      )
      .map((name) => JSON.stringify(name) + (env[name] ? '' : ' (empty)'))
      .sort()
  );
}

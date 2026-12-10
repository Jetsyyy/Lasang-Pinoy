import type { ApiError } from '@lasang-pinoy/shared';

/**
 * The error body the API answers with when it could not start. Missing or invalid settings are
 * named (their values never are), so a broken deploy says what to fix; any other failure stays
 * generic because its message could carry connection details.
 */
export function startupFailure(err: unknown): ApiError {
  const message =
    err instanceof Error && err.message.startsWith('Invalid environment variables')
      ? `The API could not start. ${err.message.replace(/\s*\n\s*/g, ' ')}`
      : 'The API could not start. See the function logs.';
  return { error: { code: 'INTERNAL_ERROR', message } };
}

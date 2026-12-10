import type { z } from 'zod';
import { HttpError } from './httpError';

/** Parses untrusted input (query, params, body). Throws a 400 VALIDATION_ERROR on failure. */
export function validate<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues
      .map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message))
      .join('; ');
    throw new HttpError('VALIDATION_ERROR', message);
  }
  return result.data;
}

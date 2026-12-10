import type { ErrorCode } from '@lasang-pinoy/shared';

const DEFAULT_STATUS: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

/** An error that is safe to show to API clients. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string, status = DEFAULT_STATUS[code]) {
    super(message);
    this.name = 'HttpError';
    this.code = code;
    this.status = status;
  }

  static notFound(message = 'Not found'): HttpError {
    return new HttpError('NOT_FOUND', message);
  }
}

import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { ApiError } from '@lasang-pinoy/shared';
import { HttpError } from '../utils/httpError';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(HttpError.notFound(`No route for ${req.method} ${req.path}`));
};

interface BodyParserError {
  type: string;
  status: number;
}

function isBodyParserError(err: unknown): err is BodyParserError {
  return typeof err === 'object' && err !== null && 'type' in err && 'status' in err;
}

/** Central error handler: every error leaves as `{ error: { code, message } }`. */
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  let status = 500;
  let body: ApiError = {
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
  };

  if (err instanceof HttpError) {
    status = err.status;
    body = { error: { code: err.code, message: err.message } };
  } else if (isBodyParserError(err) && err.status >= 400 && err.status < 500) {
    status = err.status;
    body = { error: { code: 'BAD_REQUEST', message: 'Malformed request body' } };
  } else if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  res.status(status).json(body);
};

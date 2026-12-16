import { Errors } from '../utils/errors.js';

export function notFoundHandler(req, _res, next) {
  next(Errors.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

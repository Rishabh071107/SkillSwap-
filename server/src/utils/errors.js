export class AppError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const Errors = {
  badRequest: (message = 'Bad request', details = [], code = 'BAD_REQUEST') =>
    new AppError(400, code, message, details),
  validation: (message = 'Invalid input', details = []) =>
    new AppError(400, 'VALIDATION_ERROR', message, details),
  unauthorized: (message = 'Authentication required') =>
    new AppError(401, 'UNAUTHORIZED', message),
  forbidden: (message = 'You do not have permission to perform this action') =>
    new AppError(403, 'FORBIDDEN', message),
  notFound: (message = 'Resource not found') =>
    new AppError(404, 'NOT_FOUND', message),
  conflict: (message = 'Workflow or resource conflict', details = []) =>
    new AppError(409, 'CONFLICT', message, details),
  unprocessable: (message = 'Unprocessable entity', details = []) =>
    new AppError(422, 'UNPROCESSABLE_ENTITY', message, details),
};

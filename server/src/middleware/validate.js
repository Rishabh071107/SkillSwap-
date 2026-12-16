import { Errors } from '../utils/errors.js';

/**
 * Validates request body, query, and/or params against Zod schemas.
 * @param {{ body?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny }} schemas
 */
export function validate(schemas) {
  return (req, _res, next) => {
    const details = [];

    for (const key of ['params', 'query', 'body']) {
      const schema = schemas[key];
      if (!schema) continue;

      const result = schema.safeParse(req[key]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            location: key,
            path: issue.path.join('.'),
            message: issue.message,
          });
        }
      } else {
        req[key] = result.data;
      }
    }

    if (details.length > 0) {
      return next(Errors.validation('Invalid request input', details));
    }

    return next();
  };
}

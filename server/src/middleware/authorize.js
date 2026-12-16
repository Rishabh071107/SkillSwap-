import { Errors } from '../utils/errors.js';

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(Errors.unauthorized('Authentication required'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(Errors.forbidden('You do not have permission to perform this action'));
    }
    return next();
  };
}

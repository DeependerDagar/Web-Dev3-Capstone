import { validationResult } from 'express-validator';
import { AppError } from '../utils/appError.js';

/**
 * Runs after express-validator checks and throws a formatted 400 AppError if invalid.
 */
export function handleValidationErrors(req, _res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formatted = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new AppError(formatted[0]?.message || 'Validation failed', 400, formatted));
  }
  return next();
}

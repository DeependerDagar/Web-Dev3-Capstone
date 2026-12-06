import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import config from '../config/env.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { COOKIE_NAME } from '../utils/jwt.js';

function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

/**
 * Requires a valid JWT token and an Active user account.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError('Invalid or expired session. Please log in again.', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('Account no longer exists.', 401);
  }
  if (user.accountStatus === 'Suspended') {
    throw new AppError('Your account has been suspended. Contact an administrator.', 403);
  }

  req.user = user;
  next();
});

/**
 * Attaches req.user if a valid token is present, otherwise proceeds anonymously.
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(decoded.sub);
    if (user && user.accountStatus === 'Active') {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens so public endpoints remain accessible
  }
  next();
});

/**
 * Restricts route access to specific user roles.
 */
export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        `Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}.`,
        403
      )
    );
  }
  return next();
};

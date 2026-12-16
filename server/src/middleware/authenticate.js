import { prisma } from '../config/prisma.js';
import { Errors } from '../utils/errors.js';
import { AUTH_COOKIE_NAME, isTokenRevoked, verifyAuthToken } from '../utils/jwt.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }
  return null;
}

async function resolveUserFromToken(token) {
  const payload = verifyAuthToken(token);
  if (!payload?.sub || isTokenRevoked(payload.jti)) {
    throw Errors.unauthorized('Invalid or expired authentication token');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isBanned: true,
      isActive: true,
      banReason: true,
    },
  });

  if (!user || !user.isActive) {
    throw Errors.unauthorized('Account is unavailable');
  }

  if (user.isBanned) {
    throw Errors.forbidden('Your account has been suspended');
  }

  return { user, tokenPayload: payload };
}

export async function authenticate(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(Errors.unauthorized('Authentication required'));
    }

    const { user, tokenPayload } = await resolveUserFromToken(token);
    req.user = user;
    req.auth = tokenPayload;
    return next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(Errors.unauthorized('Invalid or expired authentication token'));
    }
    return next(err);
  }
}

export async function optionalAuthenticate(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next();
    }

    const { user, tokenPayload } = await resolveUserFromToken(token);
    req.user = user;
    req.auth = tokenPayload;
    return next();
  } catch {
    // Guest fallback when optional token is invalid/expired
    return next();
  }
}

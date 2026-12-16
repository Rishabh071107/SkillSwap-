import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'sb_token';

// Stores revoked JWT IDs (jti) until their natural expiration timestamp (ms)
const revokedTokens = new Map();

function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, expiresAtMs] of revokedTokens.entries()) {
    if (expiresAtMs <= now) {
      revokedTokens.delete(jti);
    }
  }
}

export function signAuthToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      jti,
    },
    env.AUTH_SECRET,
    {
      expiresIn: env.AUTH_TOKEN_TTL,
    }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.AUTH_SECRET);
}

export function revokeToken(jti, expSeconds) {
  if (!jti) return;
  pruneRevokedTokens();
  const expiresAtMs = expSeconds ? expSeconds * 1000 : Date.now() + 7 * 24 * 60 * 60 * 1000;
  revokedTokens.set(jti, expiresAtMs);
}

export function isTokenRevoked(jti) {
  if (!jti) return false;
  const expiresAtMs = revokedTokens.get(jti);
  if (!expiresAtMs) return false;
  if (expiresAtMs <= Date.now()) {
    revokedTokens.delete(jti);
    return false;
  }
  return true;
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
  });
}

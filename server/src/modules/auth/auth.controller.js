import { clearAuthCookie, setAuthCookie } from '../../utils/jwt.js';
import { sendSuccess } from '../../utils/response.js';
import { getCurrentUser, loginUser, logoutUser, registerUser } from './auth.service.js';

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    setAuthCookie(res, result.token);
    return sendSuccess(res, result, undefined, 201);
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    setAuthCookie(res, result.token);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    logoutUser(req.auth);
    clearAuthCookie(res);
    return sendSuccess(res, { message: 'Logged out successfully' });
  } catch (err) {
    return next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    return sendSuccess(res, { user });
  } catch (err) {
    return next(err);
  }
}

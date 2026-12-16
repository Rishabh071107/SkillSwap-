import { sendSuccess } from '../../utils/response.js';
import {
  getMyProfile,
  getProfileByUserId,
  updateMyPhoto,
  updateMyProfile,
  updateMyVisibility,
} from './profiles.service.js';

export async function getMe(req, res, next) {
  try {
    const profile = await getMyProfile(req.user.id);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function patchMe(req, res, next) {
  try {
    const profile = await updateMyProfile(req.user.id, req.body);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function patchVisibility(req, res, next) {
  try {
    const profile = await updateMyVisibility(req.user.id, req.body.visibility);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function postPhoto(req, res, next) {
  try {
    const profile = await updateMyPhoto(req.user.id, req.file);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicProfile(req, res, next) {
  try {
    const profile = await getProfileByUserId(req.params.userId, req.user || null);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

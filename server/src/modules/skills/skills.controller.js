import { sendSuccess } from '../../utils/response.js';
import {
  addUserSkill,
  createCatalogSkill,
  deleteUserSkill,
  listCatalogSkills,
  listUserSkills,
  updateUserSkill,
} from './skills.service.js';

export async function getCatalog(req, res, next) {
  try {
    const { skills, meta } = await listCatalogSkills(req.query);
    return sendSuccess(res, { skills }, meta);
  } catch (err) {
    return next(err);
  }
}

export async function postCatalog(req, res, next) {
  try {
    const skill = await createCatalogSkill(req.body);
    return sendSuccess(res, { skill }, undefined, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getMySkills(req, res, next) {
  try {
    const skills = await listUserSkills(req.user.id, req.query.type);
    return sendSuccess(res, { skills });
  } catch (err) {
    return next(err);
  }
}

export async function postMySkill(req, res, next) {
  try {
    const skill = await addUserSkill(req.user.id, req.body);
    return sendSuccess(res, { skill }, undefined, 201);
  } catch (err) {
    return next(err);
  }
}

export async function patchMySkill(req, res, next) {
  try {
    const skill = await updateUserSkill(req.user.id, req.params.userSkillId, req.body);
    return sendSuccess(res, { skill });
  } catch (err) {
    return next(err);
  }
}

export async function removeMySkill(req, res, next) {
  try {
    await deleteUserSkill(req.user.id, req.params.userSkillId);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import {
  getCatalog,
  getMySkills,
  patchMySkill,
  postCatalog,
  postMySkill,
  removeMySkill,
} from './skills.controller.js';
import {
  addMySkillSchema,
  createCatalogSkillSchema,
  listCatalogSkillsSchema,
  listMySkillsSchema,
  updateMySkillSchema,
  userSkillIdParamsSchema,
} from './skills.validation.js';

const skillsCatalogRouter = Router();
skillsCatalogRouter.get('/', validate(listCatalogSkillsSchema), getCatalog);
skillsCatalogRouter.post('/', authenticate, validate(createCatalogSkillSchema), postCatalog);

const mySkillsRouter = Router();
mySkillsRouter.use(authenticate);
mySkillsRouter.get('/', validate(listMySkillsSchema), getMySkills);
mySkillsRouter.post('/', validate(addMySkillSchema), postMySkill);
mySkillsRouter.patch('/:userSkillId', validate(updateMySkillSchema), patchMySkill);
mySkillsRouter.delete('/:userSkillId', validate(userSkillIdParamsSchema), removeMySkill);

export { mySkillsRouter, skillsCatalogRouter };

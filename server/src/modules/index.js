import { Router } from 'express';
import { authRouter } from './auth/auth.routes.js';
import { discoveryRouter } from './discovery/discovery.routes.js';
import { profilesRouter } from './profiles/profiles.routes.js';
import { mySkillsRouter, skillsCatalogRouter } from './skills/skills.routes.js';

const router = Router();

const healthResponse = (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SkillBridge API is running',
  });
};

router.get('/health', healthResponse);

const v1Router = Router();

v1Router.get('/health', healthResponse);
v1Router.use('/auth', authRouter);
v1Router.use('/profiles/me/skills', mySkillsRouter);
v1Router.use('/profiles', profilesRouter);
v1Router.use('/skills', skillsCatalogRouter);
v1Router.use('/discovery', discoveryRouter);

router.use('/v1', v1Router);

export { router as apiRouter };

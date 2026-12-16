import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SkillBridge API is running',
  });
});

// Versioned API router placeholder for Developer A and Developer B modules
const v1Router = Router();
router.use('/v1', v1Router);

export { router as apiRouter };

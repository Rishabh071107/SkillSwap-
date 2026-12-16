import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middleware/authenticate.js';
import { handleProfilePhotoUpload } from '../../middleware/upload.js';
import { validate } from '../../middleware/validate.js';
import {
  getMe,
  getPublicProfile,
  patchMe,
  patchVisibility,
  postPhoto,
} from './profiles.controller.js';
import {
  updateMyProfileSchema,
  updateVisibilitySchema,
  userIdParamsSchema,
} from './profiles.validation.js';

const router = Router();

router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, validate(updateMyProfileSchema), patchMe);
router.patch('/me/visibility', authenticate, validate(updateVisibilitySchema), patchVisibility);
router.post('/me/photo', authenticate, handleProfilePhotoUpload, postPhoto);
router.get('/:userId', optionalAuthenticate, validate(userIdParamsSchema), getPublicProfile);

export { router as profilesRouter };

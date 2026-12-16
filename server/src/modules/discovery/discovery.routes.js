import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { discoverMembers } from './discovery.controller.js';
import { discoverMembersSchema } from './discovery.validation.js';

const router = Router();

router.get('/members', validate(discoverMembersSchema), discoverMembers);

export { router as discoveryRouter };

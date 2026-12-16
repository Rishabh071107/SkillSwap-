import { z } from 'zod';
import { SKILL_TYPES } from '../../utils/constants.js';

export const listCatalogSkillsSchema = {
  query: z.object({
    q: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export const createCatalogSkillSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Skill name must be at least 2 characters').max(80),
      description: z.string().trim().max(300).optional().nullable(),
    })
    .strict(),
};

export const listMySkillsSchema = {
  query: z.object({
    type: z.enum([SKILL_TYPES.OFFERED, SKILL_TYPES.WANTED]).optional(),
  }),
};

export const addMySkillSchema = {
  body: z
    .object({
      skillId: z.string().trim().min(1, 'skillId is required'),
      type: z.enum([SKILL_TYPES.OFFERED, SKILL_TYPES.WANTED]),
      description: z.string().trim().max(500).optional().nullable(),
    })
    .strict(),
};

export const updateMySkillSchema = {
  params: z.object({
    userSkillId: z.string().trim().min(1, 'userSkillId is required'),
  }),
  body: z
    .object({
      type: z.enum([SKILL_TYPES.OFFERED, SKILL_TYPES.WANTED]).optional(),
      description: z.string().trim().max(500).optional().nullable(),
    })
    .strict()
    .refine((data) => data.type !== undefined || data.description !== undefined, {
      message: 'At least one field (type or description) must be provided',
    }),
};

export const userSkillIdParamsSchema = {
  params: z.object({
    userSkillId: z.string().trim().min(1, 'userSkillId is required'),
  }),
};

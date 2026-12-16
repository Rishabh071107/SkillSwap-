import { z } from 'zod';
import { PROFILE_VISIBILITY } from '../../utils/constants.js';

const nullableTrimmed = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((val) => (val === '' ? null : val));

export const updateMyProfileSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
      location: nullableTrimmed(120),
      availability: nullableTrimmed(120),
      bio: nullableTrimmed(1000),
      visibility: z.enum([PROFILE_VISIBILITY.PUBLIC, PROFILE_VISIBILITY.PRIVATE]).optional(),
    })
    .strict(),
};

export const updateVisibilitySchema = {
  body: z
    .object({
      visibility: z.enum([PROFILE_VISIBILITY.PUBLIC, PROFILE_VISIBILITY.PRIVATE]),
    })
    .strict(),
};

export const userIdParamsSchema = {
  params: z.object({
    userId: z.string().trim().min(1, 'User ID is required'),
  }),
};

import { z } from 'zod';

export const discoverMembersSchema = {
  query: z.object({
    skill: z.string().trim().max(100).optional(),
    location: z.string().trim().max(100).optional(),
    availability: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    sort: z.enum(['recent', 'name']).default('recent'),
  }),
};

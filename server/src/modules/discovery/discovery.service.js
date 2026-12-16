import { prisma } from '../../config/prisma.js';
import { MODERATION_STATUS, PROFILE_VISIBILITY, SKILL_TYPES } from '../../utils/constants.js';

export async function discoverPublicMembers({
  skill,
  location,
  availability,
  page,
  limit,
  sort,
}) {
  const normalizedSkillQuery = skill ? skill.trim().replace(/\s+/g, ' ').toLowerCase() : null;

  const profileFilter = {
    visibility: PROFILE_VISIBILITY.PUBLIC,
    ...(location ? { location: { contains: location, mode: 'insensitive' } } : {}),
    ...(availability ? { availability: { contains: availability, mode: 'insensitive' } } : {}),
  };

  const where = {
    isBanned: false,
    isActive: true,
    profile: { is: profileFilter },
    ...(normalizedSkillQuery
      ? {
          skills: {
            some: {
              type: SKILL_TYPES.OFFERED,
              moderationStatus: MODERATION_STATUS.APPROVED,
              skill: {
                isActive: true,
                OR: [
                  { name: { contains: skill.trim(), mode: 'insensitive' } },
                  { normalizedName: { contains: normalizedSkillQuery } },
                ],
              },
            },
          },
        }
      : {}),
  };

  const orderBy =
    sort === 'name'
      ? [{ name: 'asc' }, { id: 'asc' }]
      : [{ createdAt: 'desc' }, { id: 'desc' }];

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        createdAt: true,
        profile: {
          select: {
            location: true,
            photoUrl: true,
            availability: true,
            bio: true,
          },
        },
        skills: {
          where: {
            moderationStatus: MODERATION_STATUS.APPROVED,
            skill: { isActive: true },
          },
          select: {
            id: true,
            skillId: true,
            type: true,
            description: true,
            skill: {
              select: {
                name: true,
                normalizedName: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const userIds = users.map((u) => u.id);
  const feedbackStats =
    userIds.length > 0
      ? await prisma.feedback.groupBy({
          by: ['revieweeId'],
          where: { revieweeId: { in: userIds } },
          _avg: { rating: true },
          _count: { rating: true },
        })
      : [];

  const feedbackMap = new Map(
    feedbackStats.map((stat) => [
      stat.revieweeId,
      {
        averageRating: stat._avg.rating ? Number(stat._avg.rating.toFixed(2)) : null,
        totalReviews: stat._count.rating,
      },
    ])
  );

  const members = users.map((user) => {
    const offeredSkills = [];
    const wantedSkills = [];

    for (const entry of user.skills) {
      const formatted = {
        id: entry.id,
        skillId: entry.skillId,
        name: entry.skill.name,
        normalizedName: entry.skill.normalizedName,
        description: entry.description,
      };
      if (entry.type === SKILL_TYPES.OFFERED) {
        offeredSkills.push(formatted);
      } else {
        wantedSkills.push(formatted);
      }
    }

    const matchingOfferedSkills = normalizedSkillQuery
      ? offeredSkills.filter(
          (s) =>
            s.normalizedName.includes(normalizedSkillQuery) ||
            s.name.toLowerCase().includes(normalizedSkillQuery)
        )
      : offeredSkills;

    return {
      userId: user.id,
      name: user.name,
      photoUrl: user.profile?.photoUrl ?? null,
      location: user.profile?.location ?? null,
      availability: user.profile?.availability ?? null,
      bio: user.profile?.bio ?? null,
      matchingOfferedSkills,
      offeredSkills,
      wantedSkills,
      feedbackSummary: feedbackMap.get(user.id) ?? {
        averageRating: null,
        totalReviews: 0,
      },
    };
  });

  return {
    members,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

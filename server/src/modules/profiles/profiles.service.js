import { prisma } from '../../config/prisma.js';
import { persistValidatedPhoto } from '../../middleware/upload.js';
import {
  MODERATION_STATUS,
  PROFILE_VISIBILITY,
  SKILL_TYPES,
  USER_ROLES,
} from '../../utils/constants.js';
import { Errors } from '../../utils/errors.js';

function formatUserSkills(userSkills) {
  const offeredSkills = [];
  const wantedSkills = [];

  for (const entry of userSkills) {
    const item = {
      id: entry.id,
      skillId: entry.skillId,
      name: entry.skill.name,
      normalizedName: entry.skill.normalizedName,
      type: entry.type,
      description: entry.description,
      moderationStatus: entry.moderationStatus,
    };
    if (entry.type === SKILL_TYPES.OFFERED) {
      offeredSkills.push(item);
    } else {
      wantedSkills.push(item);
    }
  }

  return { offeredSkills, wantedSkills };
}

function formatProfileResponse(user, feedbackAgg, includePrivateFields) {
  const { offeredSkills, wantedSkills } = formatUserSkills(user.skills || []);

  return {
    userId: user.id,
    name: user.name,
    ...(includePrivateFields ? { email: user.email, role: user.role } : {}),
    location: user.profile?.location ?? null,
    photoUrl: user.profile?.photoUrl ?? null,
    availability: user.profile?.availability ?? null,
    bio: user.profile?.bio ?? null,
    visibility: user.profile?.visibility ?? PROFILE_VISIBILITY.PUBLIC,
    offeredSkills,
    wantedSkills,
    feedbackSummary: {
      averageRating: feedbackAgg?._avg?.rating
        ? Number(feedbackAgg._avg.rating.toFixed(2))
        : null,
      totalReviews: feedbackAgg?._count?.rating ?? 0,
    },
    createdAt: user.createdAt,
  };
}

export async function getMyProfile(userId) {
  const [user, feedbackAgg] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        skills: {
          include: { skill: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    }),
    prisma.feedback.aggregate({
      where: { revieweeId: userId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  if (!user) {
    throw Errors.notFound('Profile not found');
  }

  return formatProfileResponse(user, feedbackAgg, true);
}

export async function updateMyProfile(userId, data) {
  const { name, location, availability, bio, visibility } = data;

  await prisma.$transaction(async (tx) => {
    if (name !== undefined) {
      await tx.user.update({
        where: { id: userId },
        data: { name },
      });
    }

    const profileData = {};
    if (location !== undefined) profileData.location = location;
    if (availability !== undefined) profileData.availability = availability;
    if (bio !== undefined) profileData.bio = bio;
    if (visibility !== undefined) profileData.visibility = visibility;

    await tx.profile.upsert({
      where: { userId },
      update: profileData,
      create: {
        userId,
        ...profileData,
      },
    });
  });

  return getMyProfile(userId);
}

export async function updateMyVisibility(userId, visibility) {
  await prisma.profile.upsert({
    where: { userId },
    update: { visibility },
    create: { userId, visibility },
  });

  return getMyProfile(userId);
}

export async function updateMyPhoto(userId, file) {
  const photoUrl = await persistValidatedPhoto(file);

  await prisma.profile.upsert({
    where: { userId },
    update: { photoUrl },
    create: { userId, photoUrl },
  });

  return getMyProfile(userId);
}

export async function getProfileByUserId(targetUserId, viewer = null) {
  const isOwner = viewer?.id === targetUserId;
  const isAdmin = viewer?.role === USER_ROLES.ADMIN;
  const canViewPrivate = isOwner || isAdmin;

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: {
      profile: true,
      skills: {
        where: canViewPrivate ? undefined : { moderationStatus: MODERATION_STATUS.APPROVED },
        include: { skill: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user || (!isAdmin && (user.isBanned || !user.isActive))) {
    throw Errors.notFound('Profile not found');
  }

  const visibility = user.profile?.visibility ?? PROFILE_VISIBILITY.PUBLIC;
  if (visibility === PROFILE_VISIBILITY.PRIVATE && !canViewPrivate) {
    throw Errors.notFound('Profile not found');
  }

  const feedbackAgg = await prisma.feedback.aggregate({
    where: { revieweeId: targetUserId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  return formatProfileResponse(user, feedbackAgg, canViewPrivate);
}

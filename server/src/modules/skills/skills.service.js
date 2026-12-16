import { prisma } from '../../config/prisma.js';
import { MODERATION_STATUS } from '../../utils/constants.js';
import { Errors } from '../../utils/errors.js';

export function normalizeSkillName(name) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function formatUserSkill(entry) {
  return {
    id: entry.id,
    userId: entry.userId,
    skillId: entry.skillId,
    name: entry.skill.name,
    normalizedName: entry.skill.normalizedName,
    type: entry.type,
    description: entry.description,
    moderationStatus: entry.moderationStatus,
    moderationReason: entry.moderationReason,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
}

export async function listCatalogSkills({ q, page, limit }) {
  const where = {
    isActive: true,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { normalizedName: { contains: normalizeSkillName(q) } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;
  const [skills, total] = await Promise.all([
    prisma.skill.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        normalizedName: true,
        description: true,
        createdAt: true,
      },
    }),
    prisma.skill.count({ where }),
  ]);

  return {
    skills,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function createCatalogSkill({ name, description }) {
  const cleanName = name.trim().replace(/\s+/g, ' ');
  const normalizedName = normalizeSkillName(cleanName);

  const existing = await prisma.skill.findFirst({
    where: {
      OR: [{ normalizedName }, { name: { equals: cleanName, mode: 'insensitive' } }],
    },
    select: { id: true },
  });

  if (existing) {
    throw Errors.conflict('Skill already exists in the catalog');
  }

  return prisma.skill.create({
    data: {
      name: cleanName,
      normalizedName,
      description: description || null,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      normalizedName: true,
      description: true,
      createdAt: true,
    },
  });
}

export async function listUserSkills(userId, type) {
  const entries = await prisma.userSkill.findMany({
    where: {
      userId,
      ...(type ? { type } : {}),
    },
    include: { skill: true },
    orderBy: [{ type: 'asc' }, { createdAt: 'desc' }],
  });

  return entries.map(formatUserSkill);
}

export async function addUserSkill(userId, { skillId, type, description }) {
  const skill = await prisma.skill.findUnique({
    where: { id: skillId },
    select: { id: true, isActive: true },
  });

  if (!skill || !skill.isActive) {
    throw Errors.notFound('Skill not found');
  }

  const existing = await prisma.userSkill.findUnique({
    where: {
      userId_skillId_type: { userId, skillId, type },
    },
    select: { id: true },
  });

  if (existing) {
    throw Errors.conflict(`You already have this skill listed under ${type}`);
  }

  const created = await prisma.userSkill.create({
    data: {
      userId,
      skillId,
      type,
      description: description || null,
      // Always start as PENDING; users cannot self-approve
      moderationStatus: MODERATION_STATUS.PENDING,
    },
    include: { skill: true },
  });

  return formatUserSkill(created);
}

export async function updateUserSkill(userId, userSkillId, { type, description }) {
  const existing = await prisma.userSkill.findUnique({
    where: { id: userSkillId },
    include: { skill: true },
  });

  if (!existing) {
    throw Errors.notFound('Skill entry not found');
  }

  if (existing.userId !== userId) {
    throw Errors.forbidden('You do not have permission to modify this skill entry');
  }

  const nextType = type ?? existing.type;
  if (nextType !== existing.type) {
    const duplicate = await prisma.userSkill.findUnique({
      where: {
        userId_skillId_type: {
          userId,
          skillId: existing.skillId,
          type: nextType,
        },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw Errors.conflict(`You already have this skill listed under ${nextType}`);
    }
  }

  const descriptionChanged =
    description !== undefined && description !== existing.description;

  const updated = await prisma.userSkill.update({
    where: { id: userSkillId },
    data: {
      ...(type !== undefined ? { type } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(descriptionChanged
        ? { moderationStatus: MODERATION_STATUS.PENDING, moderationReason: null }
        : {}),
    },
    include: { skill: true },
  });

  return formatUserSkill(updated);
}

export async function deleteUserSkill(userId, userSkillId) {
  const existing = await prisma.userSkill.findUnique({
    where: { id: userSkillId },
    select: { id: true, userId: true },
  });

  if (!existing) {
    throw Errors.notFound('Skill entry not found');
  }

  if (existing.userId !== userId) {
    throw Errors.forbidden('You do not have permission to delete this skill entry');
  }

  await prisma.userSkill.delete({
    where: { id: userSkillId },
  });
}

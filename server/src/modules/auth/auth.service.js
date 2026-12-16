import argon2 from 'argon2';
import { prisma } from '../../config/prisma.js';
import { PROFILE_VISIBILITY, USER_ROLES } from '../../utils/constants.js';
import { Errors } from '../../utils/errors.js';
import { revokeToken, signAuthToken } from '../../utils/jwt.js';

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isBanned: user.isBanned,
    isActive: user.isActive,
    createdAt: user.createdAt,
    ...(user.profile
      ? {
          profile: {
            id: user.profile.id,
            location: user.profile.location,
            photoUrl: user.profile.photoUrl,
            availability: user.profile.availability,
            bio: user.profile.bio,
            visibility: user.profile.visibility,
          },
        }
      : {}),
  };
}

export async function registerUser({ name, email, password }) {
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    throw Errors.conflict('An account with this email already exists');
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  const user = await prisma.$transaction(async (tx) => {
    return tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: USER_ROLES.MEMBER,
        profile: {
          create: {
            visibility: PROFILE_VISIBILITY.PUBLIC,
          },
        },
      },
      include: {
        profile: true,
      },
    });
  });

  const token = signAuthToken(user);
  return { user: sanitizeUser(user), token };
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  });

  if (!user) {
    throw Errors.unauthorized('Invalid email or password');
  }

  const isPasswordValid = await argon2.verify(user.passwordHash, password);
  if (!isPasswordValid) {
    throw Errors.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw Errors.forbidden('Account is inactive');
  }

  if (user.isBanned) {
    throw Errors.forbidden('Your account has been suspended');
  }

  const token = signAuthToken(user);
  return { user: sanitizeUser(user), token };
}

export function logoutUser(authPayload) {
  if (authPayload?.jti) {
    revokeToken(authPayload.jti, authPayload.exp);
  }
}

export async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });

  if (!user) {
    throw Errors.notFound('User not found');
  }

  return sanitizeUser(user);
}

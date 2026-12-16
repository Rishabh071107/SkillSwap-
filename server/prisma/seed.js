import argon2 from 'argon2';
import '../src/config/env.js';
import { prisma } from '../src/config/prisma.js';
import {
  MODERATION_STATUS,
  PROFILE_VISIBILITY,
  SKILL_TYPES,
  USER_ROLES,
} from '../src/utils/constants.js';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Development seed script must not run in production');
}

const DEV_PASSWORD = 'Password123!';

const SKILLS = [
  { name: 'Excel', description: 'Spreadsheets, pivot tables, and dashboards' },
  { name: 'Photoshop', description: 'Photo editing, retouching, and graphic design' },
  { name: 'React', description: 'Frontend UI development with React' },
  { name: 'PostgreSQL', description: 'Relational database design and SQL queries' },
  { name: 'UI Design', description: 'Wireframing, design systems, and prototyping' },
  { name: 'Public Speaking', description: 'Presentation structure and delivery' },
  { name: 'Python', description: 'Scripting, automation, and data analysis' },
  { name: 'Figma', description: 'Collaborative interface design' },
];

async function upsertSkill(name, description) {
  const normalizedName = name.trim().toLowerCase();
  return prisma.skill.upsert({
    where: { normalizedName },
    update: { name, description, isActive: true },
    create: { name, normalizedName, description, isActive: true },
  });
}

async function upsertUser({
  name,
  email,
  passwordHash,
  role = USER_ROLES.MEMBER,
  isBanned = false,
  banReason = null,
  profile,
}) {
  return prisma.user.upsert({
    where: { email },
    update: {
      name,
      role,
      isBanned,
      banReason,
      isActive: true,
      profile: {
        upsert: {
          update: profile,
          create: profile,
        },
      },
    },
    create: {
      name,
      email,
      passwordHash,
      role,
      isBanned,
      banReason,
      isActive: true,
      profile: {
        create: profile,
      },
    },
    include: { profile: true },
  });
}

async function upsertUserSkill({ userId, skillId, type, description, moderationStatus }) {
  return prisma.userSkill.upsert({
    where: {
      userId_skillId_type: { userId, skillId, type },
    },
    update: { description, moderationStatus },
    create: { userId, skillId, type, description, moderationStatus },
  });
}

async function main() {
  console.log('Seeding SkillBridge development database...');
  const passwordHash = await argon2.hash(DEV_PASSWORD, { type: argon2.argon2id });

  const skillMap = {};
  for (const s of SKILLS) {
    skillMap[s.name] = await upsertSkill(s.name, s.description);
  }

  await upsertUser({
    name: 'Platform Admin',
    email: 'admin@skillbridge.dev',
    passwordHash,
    role: USER_ROLES.ADMIN,
    profile: {
      location: 'Bengaluru',
      availability: 'Weekdays',
      bio: 'SkillBridge platform administrator.',
      visibility: PROFILE_VISIBILITY.PRIVATE,
    },
  });

  const aarav = await upsertUser({
    name: 'Aarav Kumar',
    email: 'aarav@skillbridge.dev',
    passwordHash,
    profile: {
      location: 'Coimbatore',
      availability: 'Weekends',
      bio: 'Financial analyst teaching Excel dashboards and learning Photoshop.',
      visibility: PROFILE_VISIBILITY.PUBLIC,
    },
  });

  const meera = await upsertUser({
    name: 'Meera Nair',
    email: 'meera@skillbridge.dev',
    passwordHash,
    profile: {
      location: 'Kochi',
      availability: 'Evenings',
      bio: 'Visual designer mentoring Photoshop and Figma.',
      visibility: PROFILE_VISIBILITY.PUBLIC,
    },
  });

  const rohan = await upsertUser({
    name: 'Rohan Mehta',
    email: 'rohan@skillbridge.dev',
    passwordHash,
    profile: {
      location: 'Pune',
      availability: 'Weekends',
      bio: 'Full-stack developer sharing React and PostgreSQL.',
      visibility: PROFILE_VISIBILITY.PUBLIC,
    },
  });

  const priya = await upsertUser({
    name: 'Priya Sharma',
    email: 'priya@skillbridge.dev',
    passwordHash,
    profile: {
      location: 'Delhi',
      availability: 'Mornings',
      bio: 'Communications coach helping with Public Speaking.',
      visibility: PROFILE_VISIBILITY.PUBLIC,
    },
  });

  const kavya = await upsertUser({
    name: 'Kavya Iyer',
    email: 'kavya@skillbridge.dev',
    passwordHash,
    profile: {
      location: 'Chennai',
      availability: 'Weekends',
      bio: 'Private profile member.',
      visibility: PROFILE_VISIBILITY.PRIVATE,
    },
  });

  const bannedUser = await upsertUser({
    name: 'Banned Member',
    email: 'banned@skillbridge.dev',
    passwordHash,
    isBanned: true,
    banReason: 'Spam skill descriptions',
    profile: {
      location: 'Mumbai',
      availability: 'Weekends',
      bio: 'Suspended account.',
      visibility: PROFILE_VISIBILITY.PUBLIC,
    },
  });

  // Aarav: Excel (APPROVED OFFERED), Photoshop (APPROVED WANTED), Python (PENDING OFFERED)
  await upsertUserSkill({
    userId: aarav.id,
    skillId: skillMap.Excel.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Pivot tables, formulas, and financial dashboards.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: aarav.id,
    skillId: skillMap.Photoshop.id,
    type: SKILL_TYPES.WANTED,
    description: 'Looking to learn layer masks and color grading.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: aarav.id,
    skillId: skillMap.Python.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Pending moderation Python scripting.',
    moderationStatus: MODERATION_STATUS.PENDING,
  });

  // Meera: Photoshop (APPROVED OFFERED), Figma (APPROVED OFFERED), Excel (APPROVED WANTED)
  await upsertUserSkill({
    userId: meera.id,
    skillId: skillMap.Photoshop.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Retouching, compositing, and poster layouts.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: meera.id,
    skillId: skillMap.Figma.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Component libraries and auto-layout.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: meera.id,
    skillId: skillMap.Excel.id,
    type: SKILL_TYPES.WANTED,
    description: 'Project budgeting sheets.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });

  // Rohan: React & PostgreSQL (APPROVED OFFERED), UI Design (APPROVED WANTED)
  await upsertUserSkill({
    userId: rohan.id,
    skillId: skillMap.React.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Hooks, state management, and Vite workflows.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: rohan.id,
    skillId: skillMap.PostgreSQL.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Schema design and indexing.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: rohan.id,
    skillId: skillMap['UI Design'].id,
    type: SKILL_TYPES.WANTED,
    description: 'Enterprise design systems.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });

  // Priya: Public Speaking (APPROVED OFFERED), Python (APPROVED WANTED)
  await upsertUserSkill({
    userId: priya.id,
    skillId: skillMap['Public Speaking'].id,
    type: SKILL_TYPES.OFFERED,
    description: 'Confidence, pacing, and pitch decks.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });
  await upsertUserSkill({
    userId: priya.id,
    skillId: skillMap.Python.id,
    type: SKILL_TYPES.WANTED,
    description: 'Beginner automation scripts.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });

  // Kavya (PRIVATE): Photoshop (APPROVED OFFERED - must still be excluded from discovery)
  await upsertUserSkill({
    userId: kavya.id,
    skillId: skillMap.Photoshop.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Private member Photoshop skill.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });

  // Banned user: Photoshop (APPROVED OFFERED - must be excluded from discovery)
  await upsertUserSkill({
    userId: bannedUser.id,
    skillId: skillMap.Photoshop.id,
    type: SKILL_TYPES.OFFERED,
    description: 'Banned member skill.',
    moderationStatus: MODERATION_STATUS.APPROVED,
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

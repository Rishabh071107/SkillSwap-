# SkillBridge — Database Schema

> PostgreSQL + Prisma baseline. Reconcile with any existing schema before applying migrations.

## 1. Relationships
```text
User 1—1 Profile
User 1—* UserSkill *—1 Skill
User 1—* SwapRequest (requester)
User 1—* SwapRequest (recipient)
SwapRequest 1—* Feedback
User 1—* Notification
User 1—* AuditLog
```

## 2. Prisma Schema Baseline
```prisma
enum UserRole { MEMBER ADMIN }
enum ProfileVisibility { PUBLIC PRIVATE }
enum SkillType { OFFERED WANTED }
enum ModerationStatus { PENDING APPROVED REJECTED }
enum SwapStatus { PENDING ACCEPTED REJECTED CANCELLED COMPLETED }
enum NotificationType {
  SWAP_REQUEST_RECEIVED
  SWAP_ACCEPTED
  SWAP_REJECTED
  SWAP_CANCELLED
  SWAP_COMPLETION_REQUIRED
  SWAP_COMPLETED
  FEEDBACK_RECEIVED
  ANNOUNCEMENT
}

model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  passwordHash String
  role      UserRole @default(MEMBER)
  isBanned  Boolean  @default(false)
  bannedAt  DateTime?
  banReason String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  profile   Profile?
  skills    UserSkill[]
  sentSwaps SwapRequest[] @relation("SwapRequester")
  receivedSwaps SwapRequest[] @relation("SwapRecipient")
  givenFeedback Feedback[] @relation("FeedbackReviewer")
  receivedFeedback Feedback[] @relation("FeedbackReviewee")
  notifications Notification[]
  auditLogs AuditLog[]
}

model Profile {
  id String @id @default(cuid())
  userId String @unique
  location String?
  photoUrl String?
  availability String?
  bio String?
  visibility ProfileVisibility @default(PUBLIC)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Skill {
  id String @id @default(cuid())
  name String @unique
  normalizedName String @unique
  description String?
  isActive Boolean @default(true)
  createdAt DateTime @default(now())
  userSkills UserSkill[]
  offeredSwaps SwapRequest[] @relation("OfferedSkill")
  wantedSwaps SwapRequest[] @relation("WantedSkill")
}

model UserSkill {
  id String @id @default(cuid())
  userId String
  skillId String
  type SkillType
  description String?
  moderationStatus ModerationStatus @default(PENDING)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  skill Skill @relation(fields: [skillId], references: [id], onDelete: Restrict)
  @@unique([userId, skillId, type])
  @@index([skillId, type, moderationStatus])
}

model SwapRequest {
  id String @id @default(cuid())
  requesterId String
  recipientId String
  offeredSkillId String
  wantedSkillId String
  message String?
  proposedAvailability String?
  status SwapStatus @default(PENDING)
  requesterConfirmedAt DateTime?
  recipientConfirmedAt DateTime?
  acceptedAt DateTime?
  rejectedAt DateTime?
  cancelledAt DateTime?
  completedAt DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  requester User @relation("SwapRequester", fields: [requesterId], references: [id], onDelete: Restrict)
  recipient User @relation("SwapRecipient", fields: [recipientId], references: [id], onDelete: Restrict)
  offeredSkill Skill @relation("OfferedSkill", fields: [offeredSkillId], references: [id], onDelete: Restrict)
  wantedSkill Skill @relation("WantedSkill", fields: [wantedSkillId], references: [id], onDelete: Restrict)
  feedback Feedback[]
  @@index([requesterId, status, createdAt])
  @@index([recipientId, status, createdAt])
  @@index([status, createdAt])
}

model Feedback {
  id String @id @default(cuid())
  swapId String
  reviewerId String
  revieweeId String
  rating Int
  comment String?
  createdAt DateTime @default(now())
  swap SwapRequest @relation(fields: [swapId], references: [id], onDelete: Cascade)
  reviewer User @relation("FeedbackReviewer", fields: [reviewerId], references: [id], onDelete: Restrict)
  reviewee User @relation("FeedbackReviewee", fields: [revieweeId], references: [id], onDelete: Restrict)
  @@unique([swapId, reviewerId, revieweeId])
  @@index([revieweeId, createdAt])
}

model Notification {
  id String @id @default(cuid())
  userId String
  type NotificationType
  title String
  message String
  entityType String?
  entityId String?
  readAt DateTime?
  createdAt DateTime @default(now())
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId, readAt, createdAt])
}

model Announcement {
  id String @id @default(cuid())
  title String
  body String
  isPublished Boolean @default(false)
  publishedAt DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model AuditLog {
  id String @id @default(cuid())
  actorId String?
  action String
  targetType String
  targetId String
  details Json?
  createdAt DateTime @default(now())
  actor User? @relation(fields: [actorId], references: [id], onDelete: SetNull)
  @@index([actorId, createdAt])
  @@index([targetType, targetId, createdAt])
}
```

## 3. Data Rules
- Normalize email and skill names before persistence.
- A user cannot request a swap with themselves.
- Requester's offered skill must be an approved OFFERED skill owned by requester.
- Recipient must own the requested skill as an approved OFFERED skill.
- Public discovery includes only approved skill entries on public profiles.
- Feedback requires a completed swap and valid participants; rating is 1–5.
- A unique constraint prevents duplicate feedback per swap/reviewer/reviewee.
- Status transitions occur through validated services, not arbitrary updates.

## 4. Migration Safety
Inspect the existing Prisma schema, review migration diffs, avoid destructive changes, back up relevant data, migrate in development, regenerate Prisma Client and test dependent endpoints. Do not overwrite an existing schema blindly.

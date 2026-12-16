import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = 'test';

const { createApp } = await import('../src/app.js');
const { prisma } = await import('../src/config/prisma.js');
const { MODERATION_STATUS, SKILL_TYPES } = await import('../src/utils/constants.js');

let server;
let baseUrl;

const testEmails = [
  'test-alice@example.com',
  'test-bob@example.com',
  'test-banned@example.com',
];

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  return { status: res.status, body, headers: res.headers };
}

async function cleanupTestUsers() {
  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true },
  });
  const ids = users.map((u) => u.id);
  if (ids.length > 0) {
    await prisma.userSkill.deleteMany({ where: { userId: { in: ids } } });
    await prisma.profile.deleteMany({ where: { userId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  }
  await prisma.skill.deleteMany({
    where: { normalizedName: 'test-unique-skill-xyz' },
  });
}

describe('Developer A Backend Integration Tests', () => {
  before(async () => {
    await cleanupTestUsers();
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://localhost:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await cleanupTestUsers();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await prisma.$disconnect();
  });

  it('GET /api/health returns 200', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('registers, prevents duplicate email, rejects role escalation, and logs in/out', async () => {
    // Reject client-supplied role
    const badReg = await api('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Tester',
        email: testEmails[0],
        password: 'StrongPassword123',
        role: 'ADMIN',
      }),
    });
    assert.equal(badReg.status, 400);
    assert.equal(badReg.body.success, false);

    // Valid registration
    const reg = await api('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Tester',
        email: '  TEST-ALICE@Example.com ',
        password: 'StrongPassword123',
      }),
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.success, true);
    assert.equal(reg.body.data.user.email, testEmails[0]);
    assert.equal(reg.body.data.user.role, 'MEMBER');
    assert.equal(reg.body.data.user.passwordHash, undefined);
    assert.ok(reg.body.data.token);

    // Duplicate email -> 409
    const dup = await api('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Dup',
        email: testEmails[0],
        password: 'StrongPassword123',
      }),
    });
    assert.equal(dup.status, 409);

    // Wrong password -> 401
    const badLogin = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmails[0],
        password: 'WrongPassword123',
      }),
    });
    assert.equal(badLogin.status, 401);

    // Valid login
    const login = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmails[0],
        password: 'StrongPassword123',
      }),
    });
    assert.equal(login.status, 200);
    const token = login.body.data.token;

    // GET /auth/me
    const me = await api('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.email, testEmails[0]);
    assert.equal(me.body.data.user.passwordHash, undefined);

    // Logout revokes token
    const logout = await api('/api/v1/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logout.status, 200);

    const meAfterLogout = await api('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meAfterLogout.status, 401);
  });

  it('blocks banned users from login and protected endpoints', async () => {
    const reg = await api('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Banned Tester',
        email: testEmails[2],
        password: 'StrongPassword123',
      }),
    });
    assert.equal(reg.status, 201);
    const token = reg.body.data.token;

    await prisma.user.update({
      where: { email: testEmails[2] },
      data: { isBanned: true, banReason: 'Policy violation' },
    });

    const login = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmails[2],
        password: 'StrongPassword123',
      }),
    });
    assert.equal(login.status, 403);

    const me = await api('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(me.status, 403);
  });

  it('manages profile CRUD, visibility, and photo upload validation', async () => {
    const login = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmails[0],
        password: 'StrongPassword123',
      }),
    });
    const token = login.body.data.token;
    const aliceId = login.body.data.user.id;

    // Update profile
    const patch = await api('/api/v1/profiles/me', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        location: 'Coimbatore',
        availability: 'Weekends',
        bio: 'Updated bio',
      }),
    });
    assert.equal(patch.status, 200);
    assert.equal(patch.body.data.profile.location, 'Coimbatore');

    // Reject fake PNG with wrong magic bytes
    const fakeForm = new FormData();
    fakeForm.append(
      'photo',
      new Blob([Buffer.from('not-a-real-png')], { type: 'image/png' }),
      'fake.png'
    );
    const badPhoto = await api('/api/v1/profiles/me/photo', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fakeForm,
    });
    assert.equal(badPhoto.status, 400);

    // Accept valid PNG magic bytes
    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const validForm = new FormData();
    validForm.append('photo', new Blob([pngHeader], { type: 'image/png' }), 'avatar.png');
    const goodPhoto = await api('/api/v1/profiles/me/photo', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: validForm,
    });
    assert.equal(goodPhoto.status, 200);
    assert.ok(goodPhoto.body.data.profile.photoUrl.startsWith('/uploads/profiles/'));

    // Set PRIVATE -> guest gets 404, owner gets 200
    const vis = await api('/api/v1/profiles/me/visibility', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ visibility: 'PRIVATE' }),
    });
    assert.equal(vis.status, 200);

    const guestView = await api(`/api/v1/profiles/${aliceId}`);
    assert.equal(guestView.status, 404);

    const ownerView = await api(`/api/v1/profiles/${aliceId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(ownerView.status, 200);
  });

  it('manages skills, prevents duplicates, enforces ownership, and filters discovery', async () => {
    const loginAlice = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmails[0],
        password: 'StrongPassword123',
      }),
    });
    const aliceToken = loginAlice.body.data.token;

    // Make Alice PUBLIC again for discovery test
    await api('/api/v1/profiles/me/visibility', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
      body: JSON.stringify({ visibility: 'PUBLIC' }),
    });

    // Register Bob
    const regBob = await api('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob Tester',
        email: testEmails[1],
        password: 'StrongPassword123',
      }),
    });
    const bobToken = regBob.body.data.token;

    // Create catalog skill
    const createSkill = await api('/api/v1/skills', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
      body: JSON.stringify({ name: 'Test-Unique-Skill-XYZ' }),
    });
    assert.equal(createSkill.status, 201);
    const skillId = createSkill.body.data.skill.id;

    // Add OFFERED skill to Alice -> starts PENDING
    const addSkill = await api('/api/v1/profiles/me/skills', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
      body: JSON.stringify({
        skillId,
        type: SKILL_TYPES.OFFERED,
        description: 'Test skill description',
      }),
    });
    assert.equal(addSkill.status, 201);
    assert.equal(addSkill.body.data.skill.moderationStatus, MODERATION_STATUS.PENDING);
    const userSkillId = addSkill.body.data.skill.id;

    // Duplicate [userId, skillId, type] -> 409
    const dupSkill = await api('/api/v1/profiles/me/skills', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
      body: JSON.stringify({
        skillId,
        type: SKILL_TYPES.OFFERED,
      }),
    });
    assert.equal(dupSkill.status, 409);

    // Bob cannot edit or delete Alice's skill -> 403
    const bobPatch = await api(`/api/v1/profiles/me/skills/${userSkillId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bobToken}`,
      },
      body: JSON.stringify({ description: 'Hijack' }),
    });
    assert.equal(bobPatch.status, 403);

    const bobDelete = await api(`/api/v1/profiles/me/skills/${userSkillId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${bobToken}` },
    });
    assert.equal(bobDelete.status, 403);

    // Discovery while PENDING -> Alice is NOT returned for that skill
    const discPending = await api('/api/v1/discovery/members?skill=test-unique-skill-xyz');
    assert.equal(discPending.status, 200);
    assert.equal(discPending.body.data.members.length, 0);

    // Approve skill (simulating admin moderation) -> Alice IS returned
    await prisma.userSkill.update({
      where: { id: userSkillId },
      data: { moderationStatus: MODERATION_STATUS.APPROVED },
    });

    const discApproved = await api(
      '/api/v1/discovery/members?skill=test-unique-skill-xyz&location=coimbatore&availability=weekends&page=1&limit=10'
    );
    assert.equal(discApproved.status, 200);
    assert.equal(discApproved.body.data.members.length, 1);
    assert.equal(discApproved.body.data.members[0].name, 'Alice Tester');
    assert.equal(discApproved.body.data.members[0].email, undefined);
    assert.equal(discApproved.body.meta.total, 1);

    // Alice deletes her skill -> 204
    const aliceDelete = await api(`/api/v1/profiles/me/skills/${userSkillId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${aliceToken}` },
    });
    assert.equal(aliceDelete.status, 204);
  });
});

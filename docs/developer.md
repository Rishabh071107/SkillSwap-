# SkillBridge — Developer A Workstream

> Suggested ownership: backend foundation, database, authentication, profiles, skills and discovery.

## 1. Ownership
Developer A owns:
1. Express setup and backend configuration.
2. Prisma schema and migrations.
3. Authentication and authorization middleware.
4. User/profile management.
5. Skill catalog and offered/wanted entries.
6. Public member discovery and search.
7. Profile photo upload handling if included.
8. API contract updates for these modules.

Do not duplicate swap, feedback or admin frontend work owned by Developer B.

## 2. Phase A — Backend Foundation
Inspect server setup; configure Express, Prisma, database, environment validation, centralized errors, request validation, auth middleware, role middleware and health endpoint.

Acceptance: server starts, database connects, consistent errors and protected routes reject unauthenticated requests.

## 3. Phase B — Authentication
Implement registration, login, logout, current-user endpoint, secure password hashing, duplicate-email handling and rate limiting. Add password recovery only when delivery infrastructure is configured. Never return hashes or trust client role values. Prevent banned users from member actions.

## 4. Phase C — Profiles
Implement own-profile read/update, optional location/photo, availability, bio and public/private visibility. Public profile responses contain only public fields. A member cannot edit another profile. Private profiles cannot appear in discovery.

## 5. Phase D — Skills
Implement normalized skill catalog, offered/wanted entries, add/edit/remove, moderation status and duplicate prevention. Public discovery must use approved entries only.

## 6. Phase E — Discovery
Implement public member listing, search by offered skill, optional location/availability filters, pagination and public profile detail. Exclude private and banned users; return only public fields.

## 7. Handoff to Developer B
Provide exact endpoints, request/response examples, auth mechanism, current-user shape, visibility rules, skill moderation rules and error format. Coordinate changes before renaming shared fields.

## 8. Testing
- [ ] Register and reject duplicate email.
- [ ] Login/logout/current user.
- [ ] Block banned user actions.
- [ ] Update own profile; reject editing another.
- [ ] Private profile excluded from discovery.
- [ ] Add offered and wanted skills.
- [ ] Prevent duplicate entries.
- [ ] Search by skill and verify pagination.
- [ ] Exclude banned users and unapproved skills.

## 9. Definition of Done
Backend work includes validation, authorization, constraints, error handling and tests. Review migrations and shared API changes before merging.

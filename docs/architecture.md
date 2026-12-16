# SkillBridge — Application Architecture

## 1. Architecture
```text
React Client
  ├─ Public / Auth / Member / Admin layouts
  ├─ Feature modules and shared UI
  └─ REST API client
        │ HTTPS JSON
Express API
  ├─ Routes and middleware
  ├─ Validation and authorization
  ├─ Controllers
  └─ Domain services
        │ Prisma
PostgreSQL
  └─ Users, profiles, skills, swaps, feedback,
     notifications, announcements and audit logs
```

## 2. Frontend Modules
- Auth: register, login, logout and current user.
- Profiles: profile editor, visibility and public profile.
- Skills: normalized catalog and offered/wanted entries.
- Discovery: public search and filters.
- Swaps: request creation, decisions, withdrawal and completion.
- Feedback: ratings and comments.
- Notifications: unread count and notification list.
- Admin: moderation, users, swap monitoring, announcements and reports.

Use shared `PublicLayout`, `AuthLayout`, `MemberLayout` and `AdminLayout`. Keep forms local; use the established auth state/store for identity; refresh server data after mutations.

## 3. Backend Module Pattern
```text
module/
  module.routes.js
  module.controller.js
  module.service.js
  module.validation.js
```
Routes map endpoints and middleware; controllers map HTTP input/output; services implement business rules and transactions; validation checks all inputs.

## 4. Core Domain
- User has one Profile.
- User has many UserSkill entries, each linked to a normalized Skill and typed OFFERED or WANTED.
- SwapRequest links requester, recipient, offered skill and wanted skill.
- Feedback belongs to a completed swap and identifies reviewer and reviewee.
- Notification belongs to a recipient and may reference a related entity.
- Admin actions are recorded in AuditLog.

## 5. Swap State Machine
```text
PENDING → ACCEPTED → COMPLETED
   │          └────→ CANCELLED (only if policy allows)
   ├→ REJECTED
   └→ CANCELLED (requester withdraws before acceptance)
```
Only recipient accepts/rejects pending requests. Only requester withdraws pending requests. Completion uses participant confirmation; recommended default is both participants. Invalid transitions return HTTP 409. Record actor and timestamps for every transition. Never expose a generic endpoint that accepts arbitrary status values.

## 6. Security
- Hash passwords with a modern password hashing algorithm.
- Enforce authentication, role and resource ownership on the server.
- Rate-limit login and request creation.
- Validate and sanitize user text.
- Restrict uploads by MIME type and size.
- Do not expose private profile fields or private swaps.
- Audit admin actions.
- Use secure cookie settings if cookie-based auth is selected.

## 7. Discovery and Search
Use normalized skill relations and database search initially. Search offered skills; optionally filter by location and availability. Exclude private profiles, banned users and unapproved skill entries. Paginate results and use stable sorting. Do not expose private fields.

## 8. Notifications and Reports
Notify users of incoming requests, accept/reject/withdraw events, completion confirmation, feedback and announcements. Admin reports cover user activity, swap counts by status/date, feedback and moderation activity. Generate CSV server-side with permission checks and safe escaping.

## 9. Constraints
No business logic in React components; no client-trusted roles or statuses; no private profile leakage; no feedback before completion; no arbitrary workflow transitions.

# SkillBridge — API Contracts

> REST API baseline. Prefix: `/api/v1`. JSON unless noted. Keep this document synchronized with actual routes.

## 1. Response Conventions
Success:
```json
{ "success": true, "data": {}, "meta": {} }
```
Error:
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid input", "details": [] } }
```
Use HTTP 200/201/204 for success; 400 validation, 401 unauthenticated, 403 forbidden, 404 not found/not visible, 409 workflow conflict, 422 semantic validation, 429 rate limited.

Pagination metadata: `{ "page": 1, "limit": 20, "total": 80, "totalPages": 4 }`.

## 2. Authentication
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register |
| POST | `/auth/login` | Public | Sign in |
| POST | `/auth/logout` | Auth | Sign out |
| GET | `/auth/me` | Auth | Current user |
| POST | `/auth/forgot-password` | Public | Request reset |
| POST | `/auth/reset-password` | Reset token | Reset password |

Register body: `{ "name": "Aarav Kumar", "email": "aarav@example.com", "password": "StrongPassword123" }`. Never return password hashes.

## 3. Profiles
| Method | Endpoint | Access |
|---|---|---|
| GET | `/profiles/me` | Member |
| PATCH | `/profiles/me` | Member |
| GET | `/profiles/:userId` | Public only if profile public; otherwise authorized |
| PATCH | `/profiles/me/visibility` | Member |
| POST | `/profiles/me/photo` | Member |

Profile body may include `location`, `availability`, `bio` and `visibility` (`PUBLIC` or `PRIVATE`).

## 4. Skills
| Method | Endpoint | Access |
|---|---|---|
| GET | `/skills` | Public |
| POST | `/skills` | Auth, if skill suggestions are enabled |
| GET | `/profiles/me/skills` | Member |
| POST | `/profiles/me/skills` | Member |
| PATCH | `/profiles/me/skills/:userSkillId` | Owner |
| DELETE | `/profiles/me/skills/:userSkillId` | Owner |

Add entry body: `{ "skillId": "skill_id", "type": "OFFERED", "description": "Practical Excel dashboards" }`. Type is `OFFERED` or `WANTED`.

## 5. Discovery
`GET /discovery/members?skill=excel&location=Coimbatore&availability=weekends&page=1&limit=20`
Public only. Search offered skills; exclude private profiles, banned users and unapproved skill entries. Return only public fields.

## 6. Swaps
| Method | Endpoint | Access |
|---|---|---|
| POST | `/swaps` | Member |
| GET | `/swaps` | Participant |
| GET | `/swaps/:swapId` | Participant or admin |
| POST | `/swaps/:swapId/accept` | Recipient |
| POST | `/swaps/:swapId/reject` | Recipient |
| DELETE | `/swaps/:swapId` | Requester, pending only |
| POST | `/swaps/:swapId/confirm-completion` | Participant |
| GET | `/swaps/:swapId/history` | Participant/admin |

Create body:
```json
{
  "recipientId": "user_id",
  "offeredSkillId": "skill_id",
  "wantedSkillId": "skill_id",
  "message": "I can teach Excel in exchange for Photoshop basics.",
  "proposedAvailability": "Saturday afternoons"
}
```
List filters: `direction=incoming|outgoing|all`, `status=...`, `page`, `limit`. Never allow client to set arbitrary status. Invalid transitions return 409.

## 7. Feedback
| Method | Endpoint | Access |
|---|---|---|
| POST | `/swaps/:swapId/feedback` | Eligible participant |
| GET | `/profiles/:userId/feedback` | Public profile visibility rules |
| GET | `/admin/feedback` | Admin |

Body: `{ "revieweeId": "user_id", "rating": 5, "comment": "Helpful learning session." }`. Require completed swap and valid participant; rating 1–5.

## 8. Notifications
- `GET /notifications`
- `GET /notifications/unread-count`
- `PATCH /notifications/:id/read`
- `PATCH /notifications/read-all`

Only the notification owner may read/update their notifications.

## 9. Admin
All routes require ADMIN:
- `GET /admin/dashboard`
- `GET /admin/skills/moderation`
- `POST /admin/skills/:userSkillId/approve`
- `POST /admin/skills/:userSkillId/reject` (body includes reason)
- `GET /admin/users`
- `POST /admin/users/:userId/ban` (body includes reason)
- `POST /admin/users/:userId/unban`
- `GET /admin/swaps`
- `POST /admin/announcements`
- `GET /admin/announcements`
- `PATCH /admin/announcements/:id`
- `GET /admin/reports/activity.csv`
- `GET /admin/reports/feedback.csv`
- `GET /admin/reports/swaps.csv`

## 10. Contract Rules
Authenticate protected routes; enforce role, ownership and participant checks in services; validate params/query/body; use transactions for multi-record mutations; do not return private fields; audit administrative actions; keep response shapes consistent.

# SkillBridge — Developer B Workstream

> Suggested ownership: frontend shell, swap workflows, feedback, notifications and admin experience.

## 1. Ownership
Developer B owns:
1. Frontend layouts and shared UI.
2. Public landing/discovery interface.
3. Authentication screen integration.
4. Member dashboard.
5. Swap request workflows and detail views.
6. Completion confirmation UI.
7. Feedback forms and summaries.
8. Notification center.
9. Admin moderation, user management, swap monitoring, announcements and reports.
10. Frontend integration tests.

Developer A owns backend auth, profiles, skills and discovery. Avoid duplicating those backend modules.

## 2. Phase A — Frontend Foundation
Inspect routing and existing components; read `design.md`; build public/auth/member/admin layouts, shared controls, badges, dialogs, tables and toasts. Use Lucide React and centralized CSS tokens.

## 3. Phase B — Public and Member Experience
Build landing/discovery pages, search UI, member result cards, public profile, dashboard and profile/skill forms integrated with Developer A's APIs. Do not expose private fields.

## 4. Phase C — Swap Requests
Implement create request, incoming/outgoing lists, status filters, accept/reject for recipient, withdraw for requester while pending, detail view, completion confirmation and history where API supports it. Call APIs; do not pretend local state is persisted. Handle 409 and permission errors.

## 5. Phase D — Feedback
Build 1–5 rating and optional comment form, eligibility state, confirmation and profile summary. Only enable after completed swap; server remains authoritative.

## 6. Phase E — Notifications
Build bell, unread count, recent dropdown, full list, mark-one/read-all and deep links. Use real API data.

## 7. Phase F — Admin
Build overview, skill moderation queue, user search/ban/unban, swap monitoring, announcements, reports and CSV download. Require confirmation and reasons where required. Handle loading, empty, error and forbidden states.

## 8. View Patterns
Use Kanban where workflow comprehension benefits, especially swap requests and moderation. Keep List view for dense records and reports. Provide accessible non-drag alternatives. Drag/drop must never bypass server workflow rules.

## 9. Testing
- [ ] Guest can browse public profiles but cannot request swaps.
- [ ] Member can create requests.
- [ ] Only recipient accepts/rejects.
- [ ] Only requester withdraws pending request.
- [ ] Unauthorized users cannot view private swaps.
- [ ] Completed swap enables eligible feedback.
- [ ] Duplicate feedback is handled.
- [ ] Notifications show real unread count.
- [ ] Member cannot access admin screens/actions.
- [ ] Admin moderation/ban require confirmation.
- [ ] CSV export handles errors.
- [ ] Mobile and desktop layouts work.

## 10. Integration
Confirm API base URL, auth mechanism, response shapes, status enums and error format with Developer A. Do not hardcode production sample data. Keep shared contracts synchronized.

## 11. Definition of Done
All required journeys work against the real backend, permission-sensitive controls are correct, errors are handled and the UI follows `design.md`.

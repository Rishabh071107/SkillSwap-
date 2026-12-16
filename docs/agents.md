# SkillBridge — Agent Instructions

## 1. Mission
Build SkillBridge for Odoo Hackathon Problem Statement 1. Follow `requirement.md`, `design.md`, `architecture.md`, `database-schema.md` and `api_contracts.md`. Inspect the real repository before changing code.

## 2. Read First
Read `foundation.md`, `requirement.md`, `architecture.md`, `database-schema.md`, `api_contracts.md`, `design.md`, `developer.md` and `developer_B.md`. Treat existing working code as authoritative for current implementation; reconcile documentation differences deliberately.

## 3. Non-negotiable rules
- Do not rebuild working features without reason.
- Do not silently change API contracts or database models.
- Do not replace real API data with mocks.
- Do not trust client-supplied role, user ID or swap status.
- Do not expose private profiles or private swap details.
- Do not allow arbitrary swap transitions.
- Do not allow feedback before completion.
- Do not allow withdrawal after acceptance.
- Use Lucide icons, centralized design tokens and shared components.
- No emoji UI icons, no Tailwind if the project uses the documented plain CSS approach.
- Keep secrets out of source control.

## 4. Workflow per feature
1. Read requirement and inspect current code.
2. Identify API, schema and permission dependencies.
3. Implement server validation and business rules.
4. Implement UI and states.
5. Add loading, empty, error and success handling.
6. Test valid and invalid cases.
7. Run build/tests and inspect regressions.
8. Update docs when contracts change.

## 5. Security
Hash passwords; validate inputs; enforce authentication, role, ownership and participant checks on the server; rate-limit sensitive endpoints; sanitize user text; validate uploads; never return password hashes; audit admin actions.

## 6. Swap rules
Recipient accepts/rejects pending incoming request. Requester withdraws pending outgoing request. Completion requires participant confirmation under the selected policy. Feedback is allowed only after completion. Invalid transitions return 409 and all transitions are recorded.

## 7. Testing
Test guest/member/admin permissions, public/private profiles, skill management, discovery filtering, request creation, accept/reject/withdraw, completion, feedback eligibility, moderation, bans, notifications and reports.

## 8. Completion report
List files changed, features completed, tests and results, API/schema changes, known issues and next phase. Never describe a visual placeholder as a completed feature.

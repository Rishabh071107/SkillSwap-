# SkillBridge — Project Foundation

## 1. Project Identity
- Product: SkillBridge (working name; rename only by team agreement).
- Problem: Odoo Hackathon Problem Statement 1 — Skill Swap Platform.
- Goal: Enable reciprocal skill learning through profiles, discovery, swap workflows and feedback.

## 2. Technology Baseline
Use the repository's existing working stack if one exists. Do not replace it without a technical reason.

Recommended fresh-project baseline:
| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL |
| ORM | Prisma |
| Styling | Plain CSS with centralized tokens |
| Routing | React Router |
| Validation | Zod or existing validator |
| Icons | Lucide React |
| Charts | Recharts only where useful |

Do not mix styling frameworks or introduce unnecessary dependencies.

## 3. Suggested Repository Structure
```text
/
├── docs/
│   ├── agents.md
│   ├── api_contracts.md
│   ├── architecture.md
│   ├── database-schema.md
│   ├── design.md
│   ├── developer.md
│   ├── developer_B.md
│   ├── foundation.md
│   └── requirement.md
├── client/src/
│   ├── app/
│   ├── components/{layout,ui,shared}/
│   ├── features/{auth,profiles,skills,discovery,swaps,feedback,notifications,admin}/
│   ├── hooks/
│   ├── lib/
│   ├── routes/
│   └── styles/
└── server/
    ├── prisma/
    └── src/{config,middleware,modules,utils}/
```
Adapt this to the actual repository. Do not move working files unnecessarily.

## 4. Environment
Example `.env.example`:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/skillbridge
AUTH_SECRET=replace-with-long-random-secret
AUTH_TOKEN_TTL=7d
UPLOAD_DIR=uploads
```
Never commit `.env` or expose server secrets to the frontend.

## 5. Conventions
- Use domain names such as `swapRequest`, `offeredSkill`, `wantedSkill`.
- Keep controllers thin and business rules in services.
- Keep database calls out of React components.
- Centralize API calls by feature.
- Validate on client and server.
- Use shared UI components.
- Implement loading, empty, error and success states.
- Use Lucide icons, not emoji icons.
- Enforce roles and ownership on the server.

## 6. Git Workflow
Recommended branches: `main` (stable), `develop` (integration), and `feature/<module>` branches.
Before merging, pull latest changes, resolve conflicts, run build/tests, review API compatibility and verify the feature.

## 7. Definition of Done
A feature must satisfy `requirement.md`, follow `design.md`, use documented API contracts, enforce authorization, handle loading/empty/error states, work responsively, pass relevant tests and avoid regressions.

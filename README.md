# SkillBridge

> Odoo Hackathon · Problem Statement 1: Skill Swap Platform

SkillBridge is a full-stack web application where members list skills they can teach and skills they want to learn, discover other members, request reciprocal skill exchanges, manage swap requests, and leave feedback after completed exchanges.

---

## Repository Structure

```text
SkillBridge/
├── docs/                         # Architecture, API contracts, schema, design system, and team guides
├── client/                       # React + Vite frontend
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── app/                  # Root App shell and providers
│       ├── assets/               # Static assets
│       ├── components/
│       │   ├── layout/           # PublicLayout, AuthLayout, MemberLayout, AdminLayout
│       │   ├── ui/               # Reusable design-system primitives (Button, Input, Badge, Card, Dialog, Spinner, Toast)
│       │   └── shared/           # Domain-shared UI components
│       ├── features/             # Feature modules (auth, profiles, skills, discovery, swaps, feedback, notifications, admin)
│       ├── hooks/                # Shared React hooks
│       ├── lib/                  # API client, constants, utilities
│       ├── routes/               # React Router route configuration
│       └── styles/               # Centralized design tokens and global CSS
├── server/                       # Node.js + Express backend
│   ├── .env.example
│   ├── package.json
│   ├── prisma/
│   │   └── schema.prisma         # PostgreSQL + Prisma schema
│   └── src/
│       ├── config/               # Environment validation, CORS, and Prisma client
│       ├── middleware/           # Error handler, not-found handler, request validation
│       ├── modules/              # Domain modules (auth, users, profiles, skills, swaps, feedback, notifications, admin)
│       └── utils/                # Shared response/error helpers and status constants
├── .env.example
├── .gitignore
├── package.json                  # Convenience root scripts
└── README.md
```

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Lucide React, Plain CSS with centralized design tokens
- **Backend:** Node.js, Express, Zod, CORS, dotenv
- **Database:** PostgreSQL + Prisma ORM

---

## Installation

1. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   ```

---

## Environment Setup

1. Copy the environment templates:
   - Root/Server: copy `.env.example` (or `server/.env.example`) to `server/.env` and fill in your PostgreSQL `DATABASE_URL` and a strong `AUTH_SECRET`.
   - Client: copy `client/.env.example` to `client/.env` if you need to override `VITE_API_BASE_URL` (defaults to `http://localhost:5000/api/v1`).

2. Never commit `.env` files or secrets.

### Required Backend Environment Variables

| Variable | Description | Default / Example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | Express server port | `5000` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://USER:PASSWORD@localhost:5432/skillbridge` |
| `AUTH_SECRET` | Secret for signing auth tokens | `replace-with-a-secure-random-secret` |
| `AUTH_TOKEN_TTL` | Token lifetime | `7d` |
| `UPLOAD_DIR` | Directory for uploaded files | `uploads` |

---

## Database Setup (Prisma + PostgreSQL)

1. Ensure PostgreSQL is running and `DATABASE_URL` is configured in `server/.env`.
2. Generate Prisma Client:
   ```bash
   cd server
   npm run prisma:generate
   ```
3. Validate the Prisma schema:
   ```bash
   cd server
   npm run prisma:validate
   ```
4. When ready to apply migrations in development:
   ```bash
   cd server
   npx prisma migrate dev --name init
   ```

---

## Development Commands

Frontend and backend can be started independently:

### Backend (`server/`)
- `npm run dev` — Start Express server with file watching (`node --watch`)
- `npm start` — Start Express server in standard mode
- `npm run prisma:generate` — Generate Prisma Client
- `npm run prisma:validate` — Validate `prisma/schema.prisma`

### Frontend (`client/`)
- `npm run dev` — Start Vite development server (`http://localhost:5173`)
- `npm run build` — Build production bundle into `client/dist/`
- `npm run preview` — Preview production build locally

### Root Convenience Scripts
- `npm run dev:server`
- `npm run dev:client`
- `npm run build:client`
- `npm run start:server`

---

## Shared Developer Agreement

- **Developer A** owns: Backend foundation, Prisma/database, Authentication, Profiles, Skills, Discovery (`docs/developer.md`).
- **Developer B** owns: Frontend architecture, Swap workflows, Feedback, Notifications, Admin interface (`docs/developer_B.md`).
- **API Conventions (`docs/api_contracts.md`):**
  - Success: `{ "success": true, "data": ..., "meta": ... }`
  - Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": [...] } }`
  - Health Check: `GET /api/health` -> `{ "success": true, "message": "SkillBridge API is running" }`

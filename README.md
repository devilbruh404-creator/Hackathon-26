# SRM KTR Hackathon Registration Platform

A production-ready hackathon registration and management platform for **SRM Institute of Science and Technology, Kattankulathur**. Built with a modern full-stack TypeScript monorepo.

![Landing Page](https://placehold.co/1280x640/020d1a/FFB81C?text=SRM+KTR+Hackathon+%2726)

---

## Features

### For Participants
- **Landing page** — countdown timer, event stats, track highlights, CTA
- **Account signup & login** — JWT-based auth, role-based access
- **4-step team registration** — personal info → team details → preferences → QR confirmation
- **Participant dashboard** — registration status badge, QR code display
- **Announcements** — real-time event updates from admin

### For Admins
- **Dashboard overview** — live stats (total registrations, confirmed, pending, check-ins)
- **Analytics charts** — registrations by track, department breakdown (Recharts)
- **Registrations table** — search/filter, approve or reject with one click
- **Check-in system** — manual lookup by registration ID or email
- **Announcement management** — create and publish announcements to all participants

---

## Tech Stack

| Layer | Technology |
|---|---|
| Monorepo | pnpm workspaces |
| Frontend | React 18, Vite, Tailwind CSS, shadcn/ui, Recharts, TanStack Query |
| Routing | wouter |
| Backend | Express 5, Node.js 24 |
| Database | PostgreSQL + Drizzle ORM |
| Auth | JWT (bcryptjs) |
| Validation | Zod v4, drizzle-zod |
| API contract | OpenAPI 3.1 → Orval codegen |
| QR codes | qrcode (server-side), qrcode.react (client display) |
| Build | esbuild (API), Vite (frontend) |

---

## Project Structure

```
.
├── artifacts/
│   ├── hackathon-app/        # React + Vite frontend (served at /)
│   └── api-server/           # Express API server (served at /api)
├── lib/
│   ├── api-spec/             # OpenAPI spec (source of truth)
│   │   └── openapi.yaml
│   ├── api-client-react/     # Generated React Query hooks + Zod schemas
│   └── db/                   # Drizzle ORM schema + migrations
│       └── src/schema/
│           ├── users.ts
│           ├── registrations.ts
│           └── announcements.ts
└── scripts/                  # Utility scripts
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm (`npm install -g pnpm`)
- PostgreSQL database

### 1. Clone the repo

```bash
git clone https://github.com/abhijeetmandal278-alt/srm-ktr-hackathon.git
cd srm-ktr-hackathon
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set environment variables

Create a `.env` file in the root (or set these in your environment):

```env
DATABASE_URL=postgresql://user:password@localhost:5432/srm_hackathon
SESSION_SECRET=your-strong-secret-key-here
```

### 4. Push the database schema

```bash
pnpm --filter @workspace/db run push
```

### 5. Start the development servers

In two separate terminals:

```bash
# Terminal 1 — API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend (port 5173)
pnpm --filter @workspace/hackathon-app run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Default Admin Account

On first run the API seeds an admin user automatically:

| Field | Value |
|---|---|
| Email | `admin@srm.edu.in` |
| Password | `admin1234` |

> **Change this password before going to production.**

To promote any user to admin manually:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

---

## API Overview

All routes are prefixed with `/api`.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, get JWT |
| GET | `/api/auth/me` | JWT | Current user |
| POST | `/api/registrations` | JWT | Register a team |
| GET | `/api/registrations/me` | JWT | My registration |
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/registrations` | Admin | All registrations |
| PUT | `/api/admin/registrations/:id/approve` | Admin | Approve |
| PUT | `/api/admin/registrations/:id/reject` | Admin | Reject |
| POST | `/api/checkin/:id` | Admin | Check in participant |
| GET | `/api/announcements` | JWT | List announcements |
| POST | `/api/announcements` | Admin | Create announcement |

---

## Useful Commands

```bash
# Full typecheck across all packages
pnpm run typecheck

# Regenerate API hooks from OpenAPI spec (run after editing openapi.yaml)
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (dev only)
pnpm --filter @workspace/db run push

# Build all packages
pnpm run build
```

---

## Registration Tracks

- AI / ML
- Web Development
- Mobile App
- IoT
- Blockchain
- Open Innovation

---

## License

MIT — free to use and adapt for your college hackathon.

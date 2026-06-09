# SRM KTR Hackathon Registration Platform

A production-ready hackathon registration and management platform for SRM Kattankulathur College. Handles team registration, participant management, admin controls, check-in, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at /api)
- `pnpm --filter @workspace/hackathon-app run dev` — run the React frontend (served at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite, wouter routing, TanStack Query, Tailwind CSS, shadcn/ui, Recharts
- Backend: Express 5, bcryptjs + JWT auth, qrcode QR generation
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle schema: `users.ts`, `registrations.ts`, `announcements.ts`
- `artifacts/api-server/src/routes/` — Express routes: auth, registrations, admin, checkin, announcements, event
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware + admin guard
- `artifacts/hackathon-app/src/` — React frontend pages and components

## Architecture decisions

- Contract-first API: OpenAPI spec → codegen → typed React hooks and Zod validators
- JWT auth stored in localStorage under `srm_token`, injected via custom-fetch.ts
- PostgreSQL enums for status, track, department, year — strongly typed end-to-end
- QR code generated server-side as base64 data URL (qrcode package) at registration time
- Admin routes protected by both `authenticate` + `requireAdmin` middleware
- Pagination handled in-memory (slice) since registration counts are bounded

## Product

- **Landing page**: hero with countdown, event info, track highlights, CTA
- **Registration**: 4-step form (personal info → team → preferences → confirmation with QR)
- **Participant dashboard**: registration status, QR code display, announcements
- **Admin dashboard**: stats overview, charts (Recharts), filterable registrations table, approve/reject
- **Check-in system**: manual lookup by ID or email
- **Announcements**: admin can create, all participants can view

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm run typecheck:libs` after schema changes before building server (stale declarations)
- After OpenAPI spec changes, always run `pnpm --filter @workspace/api-spec run codegen`
- `req.params.id` in Express 5 can be `string | string[]` — always use `String(req.params.id)` before parseInt
- Drizzle left-join columns may be typed as nullable — use `sql` template tag for `ilike` on joined columns
- To promote a user to admin: `UPDATE users SET role = 'admin' WHERE email = '...'`
- Default admin: `admin@srm.edu.in` / `admin1234` (seeded at first run)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

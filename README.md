# Nokri

Nokri is a career automation workspace with a Next.js web app, a CV generation service, and a job discovery service.

## Apps and Services

- `apps/web`: Next.js App Router frontend and same-origin API proxy routes.
- `services/cv-maker`: FastAPI service for tailored CV generation.
- `services/job-scraper`: FastAPI service for job discovery.
- `db/schema.sql`: Supabase production baseline with user-owned tables and RLS policies.

## Production Boundary

The browser should call only the Next.js app:

- `POST /api/discover`
- `POST /api/cv/generate`
- `GET /api/cv/health`

The Next.js route handlers forward requests to the Python services using server-only env vars. If `INTERNAL_API_KEY` is configured on both the web app and services, the Python services reject direct calls that do not include the matching internal header.

## Environment

Copy `.env.example` to your local env files and fill in real values. Never commit real secrets.

Required production values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` only for server-side seed/admin scripts
- `INTERNAL_API_KEY` for web-to-service calls
- `CV_MAKER_URL`
- `DISCOVERY_URL`
- AI provider keys for the CV and scraper services

After the previous hard-coded Supabase service role key exposure, rotate the service role key in Supabase before deploying.

## Auth

Supabase Auth is wired through `@supabase/ssr`:

- `src/lib/supabase/client.ts` creates browser clients.
- `src/lib/supabase/server.ts` creates server clients for route handlers and server code.
- `src/proxy.ts` refreshes auth cookies and protects app routes.
- `/login` supports email/password sign-in and sign-up.

## Local Checks

From `apps/web`:

```bash
npm run lint
npm run build
```

From the repo root:

```bash
python -m py_compile services/cv-maker/main.py services/cv-maker/render_agent.py services/job-scraper/main.py
```

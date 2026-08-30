# NALAMS + Supabase setup

The frontend already includes `@supabase/supabase-js`. This update adds a reproducible database schema, synthetic seed data and React hooks that load Supabase data with the existing mock data as a fallback.

## 1. Create the database

1. Create a Supabase project.
2. Open **SQL Editor**.
3. Run `supabase/schema.sql`.
4. Run `supabase/seed.sql`.

All seeded names, phone numbers and cases are synthetic demo records.

## 2. Add frontend environment variables

Copy `.env.example` to `.env.local` and set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Never put a Supabase `service_role` / secret key in a Vite frontend.

## 3. Run locally

```bash
npm install
npm run dev
```

Open the browser and check Central → State Performance, State → District Performance, Collector → Approvals, PIA → Projects/Landowners, Field Officer, and Citizen → My Lands.

If Supabase is unreachable or env variables are missing, those pages intentionally fall back to the original `mockData.ts` so the demo does not break.

## 4. Verify Supabase is really being used

Edit one row in Supabase Table Editor, refresh the portal, and confirm the UI changes. For example update `state_metrics.active_projects` for Andhra Pradesh.

## 5. Vercel

Add the same two `VITE_...` variables in Vercel Project → Settings → Environment Variables, then redeploy.

## 6. Authentication next

`Login.tsx` still uses the role selector for demo navigation. For real login:

- Create Auth users in Supabase.
- Add one matching row per user in `profiles` with its role.
- Call `supabase.auth.signInWithPassword({ email, password })`.
- Read `profiles.role` using the authenticated user's id and route to that portal.

Do not trust a role selected in the browser for production authorization. RLS policies must enforce access in Postgres.

## 7. Grievances

The schema includes a `grievances` table. The included demo RLS policy allows synthetic grievance inserts from the public demo. Before production, require authentication and restrict each citizen to their own parcel/case rows.

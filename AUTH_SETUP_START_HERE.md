# NALAMS Supabase Authentication — Start Here

## 1) Supabase dashboard settings
Go to **Authentication → Sign In / Providers**.

Use these settings for the current hackathon build:

- Allow new users to sign up: ON
- Allow anonymous sign-ins: OFF
- Confirm email: OFF
- Email provider: ON

You do not need OAuth Server, Magic Link, SMTP, Google login, or OTP for this build.

## 2) Put your Supabase keys here
Create a file named `.env.local` in the project root, next to `package.json`.

Paste:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

Get these values from your Supabase project's Connect/API keys area.

**Use only the public anon/publishable key in the frontend. Never use the service_role/secret key here.**

## 3) Code that reads the keys
The project already reads the variables from:

`src/lib/supabaseClient.ts`

Do not paste API keys into `Login.tsx`, `App.tsx`, or any component.

## 4) Run the project

```bash
npm install
npm run dev
```

Restart `npm run dev` whenever you change `.env.local`.

## 5) Test Officer Sign Up
Open `/signup`.

Example:

- Role: Central Government Officer
- Officer ID: CG001
- Password: Test@123

Then open Supabase → Authentication → Users. The new Auth user should appear.

## 6) Test Sign In
Sign out and use the same:

- Role
- Officer ID
- Password

Supabase checks the stored password and the app checks the stored role metadata before opening the portal.

## 7) Citizen
Citizen signup is intentionally hidden. Citizens only sign in with Parcel ID + Password. Citizen accounts should be provisioned by an administrator/trusted backend.

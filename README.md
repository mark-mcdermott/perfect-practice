# Perfect Practice

A private jazz keyboard practice room: a short curriculum, a daily checklist, a timer, and a practice journal.

## Stack

- Astro serves the app and API on Vercel; React owns the interactive practice screen.
- Better Auth handles email and password accounts. Passwords and sessions are stored in the database, and each API query scopes personal rows to the signed-in account.
- Drizzle stores account, lesson progress, and practice journal rows in Neon Postgres.
- The curriculum is a versioned lesson definition in `src/server/lessons.ts`; completion state and practice entries belong to the learner.

The visual direction follows the supplied dashboard mockup. The lesson sequence and first lesson checklist follow `jazz-keyboard-curriculum.md`, including its 15-minute minimum and optional creative work.

## Run locally

Use Node 22.23.x and pnpm 10.28.x. Create a Neon database, then:

```sh
pnpm install
cp .env.example .env
```

Set `DATABASE_URL` to the Neon connection string, `ADMIN_EMAIL` and `ADMIN_PASSWORD` to the only allowed login, and generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`. Set `PUBLIC_SITE_URL=http://localhost:4321` for local development. Keep `.env` private. Apply the included migration and start the app:

```sh
pnpm db:migrate
pnpm dev
```

Open `http://localhost:4321` and log in with the configured administrator credentials. The first successful matching login provisions that account in Neon. Public sign-up is blocked at the API. Email verification is off; this first cut does not send email and has no password-reset flow.

## Deploy to Vercel

Import this repository as a Vercel project. Add `DATABASE_URL`, `BETTER_AUTH_SECRET`, `PUBLIC_SITE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to the project’s environment variables. Set `PUBLIC_SITE_URL` to the raw Vercel deployment URL (for example `https://your-project.vercel.app`). Run `pnpm db:migrate` once against the Neon database before first sign-in. Vercel uses the included adapter when its build environment is present.

## Product notes

The first release includes the 15-lesson learning path, checklist persistence, a 15-minute timer, completion logging, progress summary, and responsive dashboard. Lesson content is intentionally small and can be expanded from the curriculum source as practice feedback arrives. Repertoire metadata and weekly bars are visual starters; repertoire checklists and chart values are not yet account-backed.

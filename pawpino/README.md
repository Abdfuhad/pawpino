# 🐾 Pawpino

A mobile-first pet care web app: today's tasks, walks, mood check-ins, streaks, health records, tips, an emergency card and a shareable care card. Built from the Pawpino Pet Card design.

**Stack:** Vite + React 19 + TypeScript, Tailwind CSS 4, shadcn/ui, Motion, React Bits (CountUp), react-router, TanStack Query, Supabase (Postgres + Auth + Storage).

**Layout:** feature-based. `src/app` (router, providers), `src/shared` (design tokens, Pip mascot, layout, UI kit, Supabase client), `src/features/<feature>` (auth, onboarding, pets, today, walks, mood, streak, health, tips, profile, notifications).

## 🚀 Quick start (clone and run)

You need **Node 20+** and **Git**. No Docker.

```bash
git clone git@github.com:Abdfuhad/pawpino.git
cd pawpino/pawpino
npm install                  # uses the committed package-lock.json
cp .env.example .env.local   # fill in the two values below
npm run dev                  # http://localhost:5173
```

Then pick a backend:

- 🤝 **Join an existing project:** ask the project owner for the URL and publishable key and paste them into `.env.local`. Done.
- 🆕 **Your own project:** create one at supabase.com, open the dashboard **SQL Editor**, paste and run `supabase/pawpino-setup.sql`, then untick **Authentication → Providers → Email → Confirm email**.

Check it works with `npm test`.

## 🔑 Environment

`.env.local` needs:

```ini
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Both come from your Supabase dashboard under **Project Settings → API**. `.env.local` is git-ignored and never committed. 🔐 The publishable (anon) key is safe in the browser because every table is protected by row-level security.

## 🗄️ Set up the Supabase project (one time)

The app expects the tables, policies and storage bucket from `supabase/migrations`. Apply them to your hosted project:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

If you would rather not use the CLI, open the dashboard **SQL Editor** and run the files in `supabase/migrations/` in order (`0001_init.sql`, `0002_public_cards.sql`, `0003_storage.sql`).

Then flip one setting: **Authentication → Providers → Email → untick "Confirm email"**. 🔕 Pawpino never sends email or push notifications. Sign-up and log-in are email + password only; "Forgot password", Google and Apple are UI-only placeholders. Reminders live in the in-app bell.

Optional demo data: run `supabase/seed.sql` in the SQL Editor, then log in as `demo@pawpino.app` / `pawpino123`.

### 💻 Working fully offline

`npx supabase start` runs the stack in Docker and applies migrations + seed. Point `.env.local` at the printed local URL and anon key. The RLS tests do not need Docker: they run the migrations in PGlite.

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm test` | Vitest: unit, component and RLS tests |
| `npm test -- --coverage` | Same, with the 80% line-coverage gate |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run types` | Regenerate `database.types.ts` from a running local Supabase |

## 🌍 Deploy

Any static host works. Build command `npm run build`, output `dist/`, and set the two `VITE_SUPABASE_*` environment variables in the host's dashboard.

- **Vercel:** import the repo, set root directory to `pawpino`, framework Vite.
- **Netlify:** base `pawpino`, publish `pawpino/dist`. Add a `_redirects` rule `/* /index.html 200` so client routes load on refresh.

Add the deployed URL to **Authentication → URL Configuration → Site URL** in Supabase. The share card at `/share/<pet-id>` is public and read-only; everything else needs a logged-in owner.

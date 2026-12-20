# Pawpino

Mobile-first pet care web app built from the Claude Design export in `Pawpino Pet Card-project/` (29 artboards, `*.dc.html`). The app lives in `pawpino/`. The plan it was built from is `docs/superpowers/plans/2026-12-06-pawpino-web-app.md`.

## Commands (run inside `pawpino/`)

```bash
npm run dev                  # http://localhost:5173
npm test                     # Vitest: unit, component and PGlite RLS tests
npm test -- --coverage       # 80% line gate (currently ~91%)
npm run build                # tsc -b && vite build
```

Git: work from the repo root `d:/persnoal project/fuhad/pet app`. **Work on branch `dev2`, never commit to `main`**: `main` belongs to Fuhad, who merges `dev2` into it. If `main` moves, merge it into `dev2`. Commit with `git -c core.safecrlf=false add -A` (CRLF noise). Remote `origin` is the SSH alias `github-personal` (GitHub account `vargheesk`), repo `Abdfuhad/pawpino`. Never switch it back to HTTPS: the stored HTTPS credential is the work account and gets a 403.

## Stack

Vite 8, React 19, TypeScript 7 (no `baseUrl`, `paths` only), Tailwind CSS 4 (`@theme` tokens in `src/shared/theme/tokens.css`), shadcn/ui in `src/shared/ui`, Motion 15 (`motion/react`), React Bits CountUp in `src/shared/ui/react-bits`, react-router 8 (library mode), TanStack Query 5, Supabase JS 2, zod 4, Vitest 5 + Testing Library, PGlite for database tests.

## Layout

Feature-based. `src/app` (router, providers, route guards), `src/shared` (tokens, Pip mascot, layout, UI kit, Supabase client, dates), `src/features/<feature>` (auth, onboarding, pets, today, walks, mood, streak, health, tips, profile, notifications). Features may import another feature's hooks and api files, never its pages.

## Rules that are not obvious from the code

- **No email, no push.** Supabase auth is email+password with "Confirm email" off. Forgot password, Google and Apple buttons are UI-only (toast "Coming soon"). Reminders are the in-app `notifications` table and the bell. Never call `Notification.requestPermission()`.
- **Local dates only.** Use `toLocalDate()` from `src/shared/lib/dates.ts`, never `toISOString().slice(0,10)`.
- **Custom assets only.** Icons and Pip are SVGs ported from the artboards. No stock Vite/React assets, lucide only as a fallback.
- **Optimistic writes** roll back only on a non-network error (`isNetworkError`). A walk stays in `localStorage` (`pawpino.activeWalk`) until its save succeeds.
- **Undo** on a done task deletes the log (`status: null`), it does not write `skipped`.
- **Sign-out** must call `queryClient.clear()` and `clearLocalState()` (`src/shared/lib/localState.ts`).
- **Pet sex** enum is `male | female | other` (labels Male / Female / Other).
- **Share card** is served by the `get_public_card(uuid)` security-definer RPC. Never expose a listable view of `pets` to anon.
- `shadcn add` writes to a literal `./@/shared/...` folder and imports `from "cn"`: move files into `src/shared/` and fix imports.
- `src/shared/lib/database.types.ts` is hand-written from the migrations (no local Docker). Update it when a migration changes.

## Supabase

Hosted project belongs to the user's friend; the CLI is not logged in here. URL and publishable key live in `pawpino/.env.local` (gitignored). Schema changes: edit `supabase/migrations/*.sql`, regenerate `supabase/pawpino-setup.sql` (concatenation of the three migrations) and have the owner paste it into the dashboard SQL Editor. The setup file is for a fresh project; an existing project gets only the new migration file pasted (e.g. `0012_family_sharing.sql`). There is no Docker on this machine: RLS is tested with PGlite in `supabase/tests/`, storage policies are not covered there.

## Testing conventions

TDD: write the failing test first. Mock at module boundaries with `vi.mock`; `src/test/supabaseMock.ts` gives a chainable `supabase.from` stub, `src/test/render.tsx` gives `renderWithRouter` and `hookWrapper`. Pages with `:params` need `<Routes><Route path=...>` in the test. Database tests use `// @vitest-environment node` and a 30s timeout.

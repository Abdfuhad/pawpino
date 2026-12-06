# Pawpino Web App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Pawpino, a mobile-first pet-care web app, from the 29 Claude Design artboards in `Pawpino Pet Card-project/`, with Supabase as auth and database.

**Architecture:** Vite + React 19 SPA. A 390px-wide phone shell is centred on larger screens. Code is organised by feature (`src/features/<feature>/`), each feature owning its pages, queries and components; cross-feature primitives live in `src/shared/`. Supabase supplies Postgres with row-level security, auth (email + Google + Apple) and storage for pet photos; the client talks to it directly through `@supabase/supabase-js` wrapped in TanStack Query hooks. Tips are static JSON shipped with the app.

**Tech Stack:** Vite 7, React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui, React Bits (CountUp), Motion 12 (`motion/react`), React Router 7 (library mode), TanStack Query 5, Supabase JS 2 + Supabase CLI (migrations), Vitest 3 + Testing Library, Zod 3.

**Spec:** the artboards in `Pawpino Pet Card-project/*.dc.html` with `canvas.json` (titles, order, notes). View them by serving that folder (`python -I -m http.server 8000`) and opening `index.html`. The UI inventory below is the written reading of those artboards; where they disagree, the artboard wins.

## UI Inventory (from the artboards)

| # | Screen | Route | Feature |
|---|--------|-------|---------|
| 01 | Welcome (Pip waving, "Let's get started", "Log in") | `/` | onboarding |
| 02 | What Pawpino does (3 benefits, Skip) | `/intro` | onboarding |
| 03 | About your pet, 1 of 3 (kind Dog/Cat/Other, name, breed optional, sex Boy/Girl/Not sure, "Add another pet") | `/setup/pet` | onboarding |
| 04 | Age, 2 of 3 (Under 1 / 1 to 3 / 4 to 7 / 8 and up) | `/setup/age` | onboarding |
| 05 | Goals, 3 of 3 (multi-select: reminders, health tracking, tips, activity) | `/setup/goals` | onboarding |
| 06 | Sign up (Google, Apple, name, email, password, terms) | `/signup` | auth |
| 07 | Care card ("Meet Buddy's care card", photo, chips, Meals 2x, Walks 30 min, Vaccines Add dates, reminders ask, "Go to Buddy's day", "Save and share card") | `/setup/card` | onboarding |
| 08 | Log in | `/login` | auth |
| 09 | Forgot password (30-minute link copy) | `/forgot` | auth |
| 10 | Home / Today (next action card with Start walk + Later, streak with M–S dots, mood check-in row, Coming up list with "0 of 3 done", first-week task) | `/today` | today |
| 11 | Walk in progress (timer, goal, distance, pace, stops, Log a moment: Potty/Water/Photo, Pause, End walk) | `/walk` | walks |
| 12 | Walk done (stats, streak +1, Up next, Back to Today, Add a note) | `/walk/done/:walkId` | walks |
| 13 | Mood check-in (symptoms multi-select, duration, vet warning, Save / Skip) | `/mood` | mood |
| 14 | Meal reminder (Done / Remind me in 15 min / Skip this meal) | dialog on `/today` | today |
| 15 | Today, all done (3 of 3, Pip napping) | state of `/today` | today |
| 16 | Streak and month calendar | `/streak` | streak |
| 17 | Health (weight, mood summary, vaccines list, next vet visit) | `/health` | health |
| 18 | Vaccination dates (Rabies, DHPP, Leptospirosis, Kennel cough; remind a week ahead) | `/health/vaccines` | health |
| 19 | Tips (filters For Buddy/Food/Health/Training, Tip of the day, list) | `/tips` | tips |
| 20 | Tip detail (Save, sections, "Log what I noticed", helpful Yes/No) | `/tips/:slug` | tips |
| 21 | Profile (Edit, Share card, Family sharing, Reminders, Walk goal, Emergency card, Log out) | `/profile` | profile |
| 22 | Pet switcher (sheet: pets list, Add another pet) | sheet on any tab | pets |
| 23 | Notifications (New / Earlier, Mark all as read) | `/notifications` | notifications |
| 24 | Vet visits (next visit, Directions, Reschedule, past visits, Add a visit) | `/health/visits` | health |
| 25 | Emergency card (vet, allergies, vaccines, owner, Call vet, lost pet mode) | `/profile/emergency` | profile |
| 26 | Empty and error states (No tasks today, You're offline, No pets yet) | shared components | shared |
| — | Shareable card 400×500 | `/share/:petId` (public page) | profile |
| — | Pip poses: hello, yum, walk, resting, all-done, ding | `shared/pip` | shared |

Design tokens (verbatim from the artboards): background `#FFF9EC`, ink `#111`, brown text `#3B2A20`, yellow primary `#FFC531`, Pip orange `#F2A65A`, Pip ear `#C97A2B`, coral `#E8534A`, coral light `#FF8F7A`, mint `#D9F2E3`, cream card `#FFF1DC`, pale yellow `#FFF0B8`, peach `#FFE3D3`, sky `#DCEBFF`, lilac `#E9E1FF`, sand `#E6DCC3`, blue accent `#6AB0FF`, green accent `#7ED3A4`. Font Fredoka 400/500/600. Borders 2.5px solid ink, radius 18px on cards, buttons and tabs; 44px minimum tap height; tab bar 56px items with the active one filled yellow.

Out of scope for v1 (artboards show them, plan defers them): Family sharing (profile row renders disabled with "Coming soon"), push notifications and any outgoing email (in-app notifications table only), Google and Apple sign-in (buttons render and show a "Coming soon" toast), password reset email (the Forgot screen shows its success state locally), lost pet mode public page (toggle stored only).

**Supabase scope is deliberately minimal, the project's focus is UI/UX:** email + password auth with confirmations disabled (no mail is ever sent), Postgres tables with RLS, one storage bucket for pet photos. No edge functions, no SMTP, no OAuth providers, no service worker.

## Global Constraints

- Node 22, npm 10. Project lives in `pawpino/` at the repo root, next to the design export.
- Package floors: `react@19`, `vite@7`, `tailwindcss@4`, `motion@12`, `react-router@7`, `@tanstack/react-query@5`, `@supabase/supabase-js@2`, `vitest@3`, `zod@3`.
- Feature-based layout: `src/app/`, `src/shared/`, `src/features/<feature>/`. A feature imports from `shared/` and from its own folder only. Cross-feature needs go through `shared/` or the router.
- Mobile first: all layout at 390px; the `PhoneShell` centres content with `max-w-[390px] mx-auto min-h-dvh` and the page background is `#FFF9EC`.
- All copy comes from the artboards verbatim, including Pip's lines. Pet name is interpolated wherever the artboard says "Buddy".
- Dates: "today" is the device's local calendar date formatted `YYYY-MM-DD` (`toLocalDate(d: Date): string`). Never compare dates in UTC.
- Motion: the app root wraps in `<MotionConfig reducedMotion="user">`; the Pip SVG keyframes stop under `prefers-reduced-motion`.
- Supabase: every table has RLS enabled; no table is readable without a policy. Secrets live only in `.env.local` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), which is gitignored. `src/shared/lib/env.ts` throws at startup if either is missing.
- Tests: Vitest + Testing Library, `*.test.ts(x)` beside the code. Supabase is mocked at the `src/shared/lib/supabase.ts` module boundary with `vi.mock`.
- Commits: conventional commits, one per task, from `pawpino/`.
- Accessibility: every interactive element has a text label or `aria-label`; selection chips use `role="radio"`/`role="checkbox"` with `aria-checked`.

## Review Focus

1. **Onboarding before account.** The pet is described on screens 03–05 before sign-up on 06. A reload between them, or a sign-up that fails once, must not lose the draft. Pinned in Task 6 (draft persists in `sessionStorage`) and Task 7 (draft is written to `pets` on first authenticated load and then cleared).
2. **Midnight and timezone.** A task done at 23:50 local must count for that local day, and the streak must not reset at 00:00 UTC. Pinned in Task 8 (`toLocalDate`) and Task 12 (streak over local dates).
3. **Offline writes.** Checking off a meal with no network must show the artboard's "You're offline, we'll save what you do and sync later" state and keep the optimistic tick, not a blank crash. Pinned in Task 2 (`OfflineBanner`) and Task 8 (optimistic update rolls back only on a non-network error).
4. **Walk timer across refresh.** Refreshing `/walk` mid-walk must resume the running timer, not restart at 0:00. Pinned in Task 10 (`started_at` persisted in `localStorage` under `pawpino.activeWalk`).
5. **Vaccine due logic with missing data.** A vaccine with no last dose must render "Add date", not "Due soon" or `Invalid Date`. Pinned in Task 13 (`vaccineStatus` returns `'unknown'` for null last dose).

---

## File Structure

```
pawpino/
  index.html                       Fredoka <link>, #root
  vite.config.ts                   react plugin, tailwind plugin, vitest config, @ alias
  components.json                  shadcn config: aliases ui→@/shared/ui, utils→@/shared/lib/utils
  .env.example
  supabase/
    config.toml                    from `supabase init`
    migrations/0001_init.sql       all tables, enums, RLS, owns_pet()
    migrations/0002_public_cards.sql  view for the public share card
    seed.sql                       one demo user's pet "Buddy" with tasks and vaccines
  src/
    main.tsx                       mounts <App/>
    app/
      App.tsx                      Providers + RouterProvider
      providers.tsx                QueryClientProvider, MotionConfig, SessionProvider
      router.tsx                   createBrowserRouter; route table from UI Inventory
      routes/RequireAuth.tsx       redirects to /login when no session
      routes/TabsLayout.tsx        Outlet + TabBar for /today /health /tips /profile
    shared/
      lib/env.ts                   validated VITE_ vars
      lib/supabase.ts              createClient<Database>
      lib/database.types.ts        generated by `supabase gen types`
      lib/dates.ts                 toLocalDate, formatTime, addMonths, daysBetween
      lib/utils.ts                 cn()
      lib/queryKeys.ts             key factories per feature
      ui/                          shadcn components + react-bits/CountUp.tsx
      theme/tokens.css             @theme colours, radii, font
      pip/Pip.tsx                  <Pip pose size/> six poses, inline SVG
      pip/pip.css                  keyframes, reduced-motion guard
      layout/PhoneShell.tsx
      layout/TabBar.tsx
      layout/PageHeader.tsx        back arrow + title + optional right slot
      components/ChoiceChip.tsx    radio/checkbox chip (kind, sex, age, goals, symptoms, moods)
      components/EmptyState.tsx    No tasks / No pets / Offline variants (screen 26)
      components/OfflineBanner.tsx
    features/
      auth/        LoginPage, SignUpPage, ForgotPasswordPage, SessionProvider, useSession, authApi
      onboarding/  WelcomePage, IntroPage, PetStep, AgeStep, GoalsStep, CareCardPage, draft.ts
      pets/        petsApi, usePets, useActivePet, PetSwitcherSheet, AddPetPage, EditPetPage
      today/       TodayPage, tasksApi, useTodayTasks, NextActionCard, ComingUpList, MealReminderDialog, AllDone
      walks/       WalkPage, WalkDonePage, walksApi, useWalkTimer, activeWalkStore.ts
      mood/        MoodCheckInPage, moodApi
      streak/      StreakPage, streak.ts (pure), useStreak, WeekDots
      health/      HealthPage, VaccinesPage, VetVisitsPage, healthApi, vaccines.ts (pure)
      tips/        TipsPage, TipDetailPage, tips.json, tipsApi (saved tips)
      profile/     ProfilePage, EmergencyCardPage, ShareCardPage, profileApi
      notifications/ NotificationsPage, notificationsApi, generate.ts
```

---

### Task 1: Scaffold, tokens, shell

**Files:**
- Create: `pawpino/` via Vite, `src/shared/theme/tokens.css`, `src/shared/layout/PhoneShell.tsx`, `src/shared/lib/utils.ts`, `src/shared/lib/env.ts`, `.env.example`, `components.json`
- Test: `src/shared/lib/env.test.ts`, `src/shared/layout/PhoneShell.test.tsx`

**Interfaces:**
- Produces: `PhoneShell({ children }: PropsWithChildren): JSX.Element`; `env: { SUPABASE_URL: string; SUPABASE_ANON_KEY: string }`; Tailwind colour utilities `bg-cream`, `text-ink`, `bg-yellow`, `bg-pip`, `bg-coral`, `bg-mint`, `bg-card`, `bg-paleyellow`, `bg-peach`, `bg-sky`, `bg-lilac`, `bg-sand`, `border-ink`, `rounded-card` (18px), font `font-display` (Fredoka).

- [ ] **Step 1: Scaffold**

```bash
cd "d:/persnoal project/fuhad/pet app"
npm create vite@latest pawpino -- --template react-ts
cd pawpino
npm i tailwindcss @tailwindcss/vite motion react-router @tanstack/react-query @supabase/supabase-js zod
npm i -D vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/node
npx shadcn@latest init
```
Pick New York style, base colour Neutral, CSS variables yes. Then edit `components.json` aliases to `"components": "@/shared", "ui": "@/shared/ui", "utils": "@/shared/lib/utils"`. Set `@` alias to `./src` in `vite.config.ts` and `tsconfig.app.json`. Add `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', globals: true }` to `vite.config.ts` and create `src/test/setup.ts` importing `@testing-library/jest-dom/vitest`. Add `"test": "vitest run", "test:watch": "vitest"` scripts.

- [ ] **Step 2: Write the failing env test**

```ts
// src/shared/lib/env.test.ts
import { describe, it, expect, vi } from 'vitest'
describe('env', () => {
  it('throws a clear error when VITE_SUPABASE_URL is missing', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k')
    await expect(import('./env')).rejects.toThrow(/VITE_SUPABASE_URL/)
  })
})
```

- [ ] **Step 3: Run it** — `npm test -- env` — Expected: FAIL, module not found.

- [ ] **Step 4: Implement `src/shared/lib/env.ts`**

Zod schema `{ VITE_SUPABASE_URL: z.string().url(), VITE_SUPABASE_ANON_KEY: z.string().min(1) }` parsed from `import.meta.env`; on failure throw `new Error(\`Missing env: ${issues.map(i=>i.path[0]).join(', ')}\`)`. Export `env = { SUPABASE_URL, SUPABASE_ANON_KEY }`. Write `.env.example` with both keys blank.

- [ ] **Step 5: Tokens**

`src/shared/theme/tokens.css`:
```css
@import "tailwindcss";
@theme {
  --font-display: "Fredoka", system-ui, sans-serif;
  --color-cream: #FFF9EC; --color-ink: #111111; --color-brown: #3B2A20;
  --color-yellow: #FFC531; --color-pip: #F2A65A; --color-pipear: #C97A2B;
  --color-coral: #E8534A; --color-corallight: #FF8F7A; --color-mint: #D9F2E3;
  --color-card: #FFF1DC; --color-paleyellow: #FFF0B8; --color-peach: #FFE3D3;
  --color-sky: #DCEBFF; --color-lilac: #E9E1FF; --color-sand: #E6DCC3;
  --color-blue: #6AB0FF; --color-green: #7ED3A4;
  --radius-card: 18px;
}
```
Import it from `src/index.css` (keep shadcn's variables below it). Add the Fredoka `<link>` from the artboard `<helmet>` to `index.html`.

- [ ] **Step 6: Write the failing PhoneShell test**

```tsx
// src/shared/layout/PhoneShell.test.tsx
it('renders children inside a 390px max-width column', () => {
  render(<PhoneShell><p>hi</p></PhoneShell>)
  const shell = screen.getByTestId('phone-shell')
  expect(shell).toHaveClass('max-w-[390px]')
  expect(screen.getByText('hi')).toBeInTheDocument()
})
```

- [ ] **Step 7: Implement `PhoneShell`** — `<div data-testid="phone-shell" className="mx-auto min-h-dvh max-w-[390px] bg-cream font-display text-ink">`. Run `npm test` — Expected: PASS (2 files).

- [ ] **Step 8: Commit** — `git add -A && git commit -m "feat: scaffold pawpino with tailwind tokens, shadcn and phone shell"`

---

### Task 2: Pip mascot and shared components

**Files:**
- Create: `src/shared/pip/Pip.tsx`, `src/shared/pip/pip.css`, `src/shared/components/ChoiceChip.tsx`, `src/shared/components/EmptyState.tsx`, `src/shared/components/OfflineBanner.tsx`, `src/shared/layout/PageHeader.tsx`, `src/shared/layout/TabBar.tsx`
- Test: `Pip.test.tsx`, `ChoiceChip.test.tsx`, `TabBar.test.tsx`, `OfflineBanner.test.tsx`

**Interfaces:**
- Produces: `Pip({ pose: 'hello'|'yum'|'walk'|'resting'|'done'|'ding'; size?: number })`; `ChoiceChip({ selected, onSelect, label, hint?, mode: 'radio'|'checkbox', icon? })`; `EmptyState({ variant: 'no-tasks'|'offline'|'no-pets'; onAction })`; `OfflineBanner()` (renders when `!navigator.onLine`); `PageHeader({ title, back?: boolean|string, right?: ReactNode })`; `TabBar()` (4 `NavLink`s to `/today`, `/health`, `/tips`, `/profile`).

- [ ] **Step 1: Failing Pip test**

```tsx
it.each(['hello','yum','walk','resting','done','ding'] as const)('renders pose %s with an accessible label', (pose) => {
  render(<Pip pose={pose} />)
  expect(screen.getByRole('img')).toHaveAccessibleName(/Pip/)
})
```

- [ ] **Step 2: Run** — Expected: FAIL.

- [ ] **Step 3: Implement `Pip`** — port the six SVGs from `Poses.dc.html` (each `<svg role="img" aria-label="Pip …">`) into one component keyed by `pose`; the base body is shared, each pose adds its accessory group. Move the `@keyframes wave` and friends from the artboards' `<helmet>` into `pip.css` with the `@media (prefers-reduced-motion: reduce){.anim{animation:none!important}}` guard.

- [ ] **Step 4: Failing ChoiceChip test**

```tsx
it('exposes radio semantics and toggles on click', async () => {
  const onSelect = vi.fn()
  render(<ChoiceChip mode="radio" label="Dog" selected={false} onSelect={onSelect} />)
  const chip = screen.getByRole('radio', { name: 'Dog' })
  expect(chip).toHaveAttribute('aria-checked', 'false')
  await userEvent.click(chip)
  expect(onSelect).toHaveBeenCalledOnce()
})
```

- [ ] **Step 5: Implement `ChoiceChip`** — `<button type="button" role={mode} aria-checked={selected}>`; selected style `bg-yellow border-ink`, unselected `bg-white border-ink`; 2.5px border, `rounded-card`, `min-h-11`. Add shadcn `button`, `input`, `label`, `checkbox`, `switch`, `sheet`, `dialog`, `progress`, `tabs` via `npx shadcn@latest add …`.

- [ ] **Step 6: Failing TabBar and OfflineBanner tests**

```tsx
it('marks the current tab with aria-current', () => {
  render(<MemoryRouter initialEntries={['/health']}><TabBar /></MemoryRouter>)
  expect(screen.getByRole('link', { name: 'Health' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getAllByRole('link')).toHaveLength(4)
})
it('shows the offline copy when the browser goes offline', () => {
  render(<OfflineBanner />)
  expect(screen.queryByText("You're offline")).toBeNull()
  act(() => { Object.defineProperty(navigator, 'onLine', { value: false, configurable: true }); window.dispatchEvent(new Event('offline')) })
  expect(screen.getByText("You're offline")).toBeInTheDocument()
})
```

- [ ] **Step 7: Implement `TabBar`, `PageHeader`, `EmptyState`, `OfflineBanner`** — TabBar markup follows `Onb09.dc.html` `<nav aria-label="Main">` (grid of 4, active item `bg-yellow rounded-card`). EmptyState copy is screen 26 verbatim. OfflineBanner listens to `online`/`offline` window events and shows "You're offline — We'll save what you do and sync later."

- [ ] **Step 8: Run all tests** — Expected: PASS. **Commit** — `feat: add Pip mascot, choice chips, tab bar and empty states`

---

### Task 3: Supabase schema and RLS

**Files:**
- Create: `supabase/migrations/0000_test_helpers.sql`, `supabase/migrations/0001_init.sql`, `supabase/seed.sql`, `supabase/tests/rls.test.sql`, `src/shared/lib/supabase.ts`, `src/shared/lib/database.types.ts` (generated), `src/shared/lib/queryKeys.ts`

**Interfaces:**
- Produces: tables below; `supabase` client typed with `Database`; `queryKeys.pets.all()`, `.detail(id)`, `queryKeys.tasks.today(petId, date)`, `queryKeys.walks.byPet(petId)`, `queryKeys.mood.byPet(petId)`, `queryKeys.health.vaccines(petId)`, `.visits(petId)`, `.weights(petId)`, `queryKeys.notifications.all()`.

- [ ] **Step 1: Init and write the migration**

`npx supabase init && npx supabase start`. In `supabase/config.toml` set `[auth.email] enable_signup = true`, `enable_confirmations = false`, and `double_confirm_changes = false` so no email is ever sent. (On a hosted project, untick "Confirm email" under Authentication → Providers → Email.) In `0001_init.sql`:

Enums: `species ('dog','cat','other')`, `pet_sex ('boy','girl','unknown')`, `age_band ('under_1','1_3','4_7','8_plus')`, `task_kind ('meal','walk','medicine','custom')`, `log_status ('done','skipped')`, `mood ('happy','sleepy','itchy','not_great')`, `symptom_duration ('today','2_3_days','week_plus')`, `moment_kind ('potty','water','photo')`.

Tables (all `id uuid primary key default gen_random_uuid()`, `created_at timestamptz default now()`):
- `profiles(id uuid pk references auth.users on delete cascade, display_name text, phone text)` + trigger `on auth.users insert → insert profiles(id, display_name from raw_user_meta_data->>'name')`.
- `pets(owner_id uuid references auth.users not null, name text not null, species species not null, breed text, sex pet_sex not null default 'unknown', age_band age_band not null, goals text[] not null default '{}', photo_url text, walk_goal_min int not null default 30, meals_per_day int not null default 2)`.
- `tasks(pet_id uuid references pets on delete cascade, kind task_kind not null, title text not null, scheduled_time time not null, sort int not null default 0)`.
- `task_logs(task_id uuid references tasks on delete cascade, pet_id uuid references pets on delete cascade, done_on date not null, status log_status not null, done_at timestamptz default now(), unique(task_id, done_on))`.
- `walks(pet_id, started_at timestamptz not null, ended_at timestamptz, duration_s int, distance_m int default 0, stops int default 0, note text)`.
- `walk_moments(walk_id uuid references walks on delete cascade, kind moment_kind not null, at timestamptz default now())`.
- `mood_logs(pet_id, logged_on date not null, mood mood not null, symptoms text[] default '{}', duration symptom_duration, unique(pet_id, logged_on))`.
- `vaccines(pet_id, name text not null, interval_months int not null, last_dose date, remind_days_before int not null default 7)`.
- `vet_visits(pet_id, title text not null, vet_name text, clinic text, at timestamptz not null, notes text)`.
- `weights(pet_id, measured_on date not null, kg numeric(5,2) not null)`.
- `emergency_info(pet_id uuid pk references pets on delete cascade, vet_name text, vet_phone text, allergies text, owner_name text, owner_phone text, lost_mode boolean default false)`.
- `notifications(user_id uuid references auth.users, title text not null, body text, kind text not null, read boolean default false)`.
- `saved_tips(user_id uuid references auth.users, tip_slug text not null, primary key(user_id, tip_slug))`.

Function `owns_pet(p uuid) returns boolean language sql security definer stable as $$ select exists(select 1 from pets where id = p and owner_id = auth.uid()) $$`.

RLS: enable on every table. `profiles`: `id = auth.uid()` for all. `pets`: `owner_id = auth.uid()` for all. Every table with `pet_id`: `owns_pet(pet_id)` for all (for `walk_moments`: `exists(select 1 from walks w where w.id = walk_id and owns_pet(w.pet_id))`). `notifications`, `saved_tips`: `user_id = auth.uid()`. Storage bucket `pet-photos` public-read, write policy `owns_pet((storage.foldername(name))[1]::uuid)`.

- [ ] **Step 2: Write the failing RLS test**

```sql
-- supabase/tests/rls.test.sql
begin; select plan(2);
select tests.create_supabase_user('alice'); select tests.create_supabase_user('bob');
select tests.authenticate_as('alice');
insert into pets(owner_id,name,species,age_band) values (tests.get_supabase_uid('alice'),'Buddy','dog','1_3');
select tests.authenticate_as('bob');
select is((select count(*) from pets), 0::bigint, 'bob cannot see alice''s pet');
select tests.authenticate_as('alice');
select is((select count(*) from pets), 1::bigint, 'alice sees her own pet');
select * from finish(); rollback;
```
`0000_test_helpers.sql` installs `basejump-supabase_test_helpers` (copy from its README).

- [ ] **Step 3: Run** — `npx supabase db reset && npx supabase test db` — Expected: both assertions pass. If the first fails with 1 row, RLS is not enabled on `pets`.

- [ ] **Step 4: Generate types and client**

`npx supabase gen types typescript --local > src/shared/lib/database.types.ts`. `supabase.ts`: `export const supabase = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY)`. Add script `"types": "supabase gen types typescript --local > src/shared/lib/database.types.ts"`. Write `queryKeys.ts` as plain functions returning readonly tuples.

- [ ] **Step 5: Seed** — `seed.sql` creates one auth user (`demo@pawpino.app`) and inserts pet "Buddy" (golden retriever, dog, boy, 1_3) with tasks Breakfast 08:00 meal, Morning walk 08:30 walk, Dinner 18:30 meal, vaccines Rabies 12 months last 2025-12-02, DHPP 12 months last 2026-03-09, Leptospirosis 12 months null, Kennel cough 12 months null, weight 24.5, emergency info Dr. Rao 98765 43210 / Asha 91234 56789 / allergies "Chicken, dust". Copy `.env.example` → `.env.local` with the local URL and anon key printed by `supabase start`.

- [ ] **Step 6: Commit** — `feat: add supabase schema, RLS policies and seed`

---

### Task 4: Auth (login, sign up, forgot, session)

**Files:**
- Create: `src/features/auth/authApi.ts`, `SessionProvider.tsx`, `useSession.ts`, `LoginPage.tsx`, `SignUpPage.tsx`, `ForgotPasswordPage.tsx`, `src/app/routes/RequireAuth.tsx`
- Test: `authApi.test.ts`, `SignUpPage.test.tsx`, `RequireAuth.test.tsx`

**Interfaces:**
- Produces: `signUpWithEmail({ name, email, password }): Promise<void>`, `signInWithEmail({ email, password })`, `signOut()`; `useSession(): { session: Session|null; loading: boolean }`; `RequireAuth` route element. No OAuth and no reset-mail wrapper: those buttons are UI only (see Out of scope).

- [ ] **Step 1: Failing authApi test**

```ts
vi.mock('@/shared/lib/supabase', () => ({ supabase: { auth: { signUp: vi.fn().mockResolvedValue({ error: null }) } } }))
it('passes the display name as user metadata on sign up', async () => {
  await signUpWithEmail({ name: 'Asha', email: 'a@b.co', password: 'secret123' })
  expect(supabase.auth.signUp).toHaveBeenCalledWith({ email: 'a@b.co', password: 'secret123', options: { data: { name: 'Asha' } } })
})
it('throws the supabase error message', async () => {
  vi.mocked(supabase.auth.signUp).mockResolvedValueOnce({ error: { message: 'Email taken' } } as never)
  await expect(signUpWithEmail({ name:'A', email:'a@b.co', password:'x'.repeat(8) })).rejects.toThrow('Email taken')
})
```

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement `authApi.ts`** — thin wrappers over `supabase.auth.signUp`, `signInWithPassword`, `signOut` that throw `error.message`.

- [ ] **Step 4: Failing SignUpPage test**

```tsx
it('disables Create account until terms are agreed and fields are valid', async () => {
  renderWithRouter(<SignUpPage />)
  const submit = screen.getByRole('button', { name: 'Create account' })
  expect(submit).toBeDisabled()
  await userEvent.type(screen.getByLabelText('What should we call you?'), 'Asha')
  await userEvent.type(screen.getByLabelText('Email'), 'a@b.co')
  await userEvent.type(screen.getByLabelText('Password'), 'secret123')
  await userEvent.click(screen.getByRole('checkbox', { name: /I agree to the Terms/ }))
  expect(submit).toBeEnabled()
})
```

- [ ] **Step 5: Implement the three pages** — copy, order and buttons as screens 06, 08, 09. Zod form schema: name min 1, email, password min 8. Password "Show" toggle. Google and Apple buttons show a shadcn `sonner` toast "Coming soon" and do nothing else. On success navigate: sign up → `/setup/card`, login → `/today`. Error text rendered in `text-coral` under the form. Forgot page shows the 30-minute copy and, after "Send reset link" is pressed with a valid email, swaps to a local success state "Check your inbox" without calling Supabase.

- [ ] **Step 6: Failing RequireAuth test**

```tsx
it('redirects to /login when there is no session', () => {
  vi.mocked(useSession).mockReturnValue({ session: null, loading: false })
  render(<MemoryRouter initialEntries={['/today']}><Routes>
    <Route element={<RequireAuth/>}><Route path="/today" element={<p>today</p>}/></Route>
    <Route path="/login" element={<p>login</p>}/></Routes></MemoryRouter>)
  expect(screen.getByText('login')).toBeInTheDocument()
})
```

- [ ] **Step 7: Implement `SessionProvider` (onAuthStateChange → context), `useSession`, `RequireAuth` (`<Outlet/>` or `<Navigate to="/login" replace/>`; renders nothing while `loading`)**. Run tests — PASS. **Commit** — `feat: add email and OAuth auth with session guard`

---

### Task 5: Router and app shell

**Files:**
- Create: `src/app/App.tsx`, `providers.tsx`, `router.tsx`, `routes/TabsLayout.tsx`; placeholder pages for every route in the UI Inventory that later tasks replace
- Test: `router.test.tsx`

**Interfaces:**
- Produces: `routes: RouteObject[]` and `router` with the exact paths in the UI Inventory; `TabsLayout` = `<PhoneShell><OfflineBanner/><Outlet/><TabBar/></PhoneShell>`.

- [ ] **Step 1: Failing router test**

```tsx
it.each(['/today','/health','/tips','/profile'])('%s renders inside the tab layout', (path) => {
  vi.mocked(useSession).mockReturnValue({ session: fakeSession, loading: false })
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
})
it('/ renders the Welcome screen without a tab bar', () => {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
  expect(screen.queryByRole('navigation', { name: 'Main' })).toBeNull()
})
```

- [ ] **Step 2: Implement `routes` array + `router = createBrowserRouter(routes)`** — public: `/`, `/intro`, `/setup/pet`, `/setup/age`, `/setup/goals`, `/login`, `/signup`, `/forgot`, `/share/:petId`. Under `RequireAuth`: `/setup/card`, `TabsLayout` children (`/today`, `/health`, `/tips`, `/profile`), and full-screen `/walk`, `/walk/done/:walkId`, `/mood`, `/streak`, `/health/vaccines`, `/health/visits`, `/tips/:slug`, `/profile/emergency`, `/notifications`, `/pets/new`, `/pets/:petId/edit`. `providers.tsx` wraps `QueryClientProvider` (staleTime 30s), `MotionConfig reducedMotion="user"`, `SessionProvider`. Page transitions: `<AnimatePresence mode="wait">` in `TabsLayout` with a 150 ms fade/slide per `Outlet` keyed by pathname.

- [ ] **Step 3: Run tests, `npm run dev`, click through placeholders. Commit** — `feat: add router, providers and tab layout`

---

### Task 6: Onboarding screens 01–05 with a persisted draft

**Files:**
- Create: `src/features/onboarding/draft.ts`, `WelcomePage.tsx`, `IntroPage.tsx`, `PetStep.tsx`, `AgeStep.tsx`, `GoalsStep.tsx`, `SetupProgress.tsx`
- Test: `draft.test.ts`, `PetStep.test.tsx`

**Interfaces:**
- Produces: `type PetDraft = { name: string; species: Species; breed?: string; sex: PetSex; ageBand?: AgeBand; goals: string[] }`; `readDraft(): PetDraft|null`, `writeDraft(d: PetDraft)`, `clearDraft()` (key `pawpino.petDraft` in `sessionStorage`); `useDraft()` hook returning `[draft, setDraft]`.

- [ ] **Step 1: Failing draft test**

```ts
it('round-trips a draft through sessionStorage', () => {
  writeDraft({ name:'Buddy', species:'dog', sex:'boy', goals:[] })
  expect(readDraft()).toEqual({ name:'Buddy', species:'dog', sex:'boy', goals:[] })
})
it('returns null for corrupt storage', () => { sessionStorage.setItem('pawpino.petDraft','{nope'); expect(readDraft()).toBeNull() })
```

- [ ] **Step 2: Implement `draft.ts`** with a Zod schema for `PetDraft`; `readDraft` safe-parses.

- [ ] **Step 3: Failing PetStep test**

```tsx
it('requires a name and kind before Next and interpolates the name into the sex question', async () => {
  renderWithRouter(<PetStep />)
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  await userEvent.click(screen.getByRole('radio', { name: 'Dog' }))
  await userEvent.type(screen.getByLabelText("What's their name?"), 'Buddy')
  expect(screen.getByText('Is Buddy a boy or a girl?')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
})
```

- [ ] **Step 4: Implement the five pages** — copy per screens 01–05. `SetupProgress` shows "1 of 3" etc. and a 3-segment bar. Pip pose on Welcome: `hello`. Age and Goals use `ChoiceChip` (radio / checkbox). "Add another pet" on PetStep is hidden until a session exists (it links to `/pets/new`, Task 7). Next on Goals → `/signup` when no session, else `/setup/card`. Welcome's "Log in" → `/login`; Intro "Skip" → `/setup/pet`. Each step writes the draft on every change.

- [ ] **Step 5: Run tests, commit** — `feat: add onboarding steps with persisted pet draft`

---

### Task 7: Pets feature and the Care card

**Files:**
- Create: `src/features/pets/petsApi.ts`, `usePets.ts`, `useActivePet.ts`, `PetSwitcherSheet.tsx`, `AddPetPage.tsx`, `EditPetPage.tsx`; `src/features/onboarding/CareCardPage.tsx`, `useMaterializeDraft.ts`
- Test: `petsApi.test.ts`, `useMaterializeDraft.test.tsx`, `PetSwitcherSheet.test.tsx`

**Interfaces:**
- Consumes: `PetDraft`, `readDraft`, `clearDraft` (Task 6); `useSession` (Task 4).
- Produces: `Pet = Database['public']['Tables']['pets']['Row']`; `createPetFromDraft(d: PetDraft, ownerId: string): Promise<Pet>` (also inserts default tasks Breakfast 08:00 meal, Morning walk 08:30 walk, Dinner 18:30 meal, and the four vaccines Rabies/DHPP/Leptospirosis/Kennel cough at 12 months with null `last_dose`); `listPets()`, `updatePet(id, patch)`, `uploadPetPhoto(petId, file): Promise<string>`; `usePets()`; `useActivePet(): { pet: Pet|undefined; setActivePetId(id: string): void }` (id in `localStorage` key `pawpino.activePetId`, defaults to first pet); `PetSwitcherSheet({ open, onOpenChange })`.

- [ ] **Step 1: Failing petsApi test** — mock `supabase.from().insert().select().single()`; assert `createPetFromDraft` inserts a pet with `age_band` from the draft, then inserts 3 tasks and 4 vaccines for the returned id.

- [ ] **Step 2: Implement `petsApi.ts`**.

- [ ] **Step 3: Failing useMaterializeDraft test**

```tsx
it('creates the pet from the draft once a session exists, then clears the draft', async () => {
  writeDraft(draft); mockSession('user-1'); vi.mocked(createPetFromDraft).mockResolvedValue(pet)
  renderHook(() => useMaterializeDraft(), { wrapper })
  await waitFor(() => expect(createPetFromDraft).toHaveBeenCalledWith(draft, 'user-1'))
  expect(readDraft()).toBeNull()
})
it('does nothing when there is no draft', async () => { renderHook(() => useMaterializeDraft(), { wrapper }); expect(createPetFromDraft).not.toHaveBeenCalled() })
```

- [ ] **Step 4: Implement `useMaterializeDraft`** — runs in `CareCardPage` on mount; sets the new pet active; invalidates `queryKeys.pets.all()`. Guard against a double run with a `useRef`.

- [ ] **Step 5: Implement `CareCardPage`** (screen 07: photo upload via `uploadPetPhoto`, chips breed/species/sex/age, three stat tiles, reminders ask card whose "Turn on" calls `Notification.requestPermission()`, "Go to Buddy's day" → `/today`, "Save and share card" → `/share/:petId`). Implement `PetSwitcherSheet` (shadcn Sheet, screen 22, radio list + "Add another pet" → `/pets/new`), `AddPetPage` (reuses the three onboarding steps with a `mode="add"` prop that writes straight to `createPetFromDraft`), `EditPetPage` (name, breed, sex, age, walk goal, meals per day).

- [ ] **Step 6: PetSwitcherSheet test** — renders two pets, clicking "Luna" calls `setActivePetId('luna-id')`. Run all, commit — `feat: add pets feature, care card and pet switcher`

---

### Task 8: Dates and today's tasks data layer

**Files:**
- Create: `src/shared/lib/dates.ts`, `src/features/today/tasksApi.ts`, `useTodayTasks.ts`
- Test: `dates.test.ts`, `useTodayTasks.test.tsx`

**Interfaces:**
- Produces: `toLocalDate(d: Date): string` (`YYYY-MM-DD` local), `formatTime('18:30:00') → '6:30 pm'`, `addMonths(iso: string, n: number): string`, `daysBetween(a: string, b: string): number` (b minus a, in days); `TodayTask = Task & { log: TaskLog|null }`; `useTodayTasks(petId): UseQueryResult<TodayTask[]>` sorted by `scheduled_time`; `useLogTask(petId): UseMutationResult<void, Error, { taskId: string; status: LogStatus }>` with optimistic update of the today query.

- [ ] **Step 1: Failing dates test**

```ts
it('formats the local date, not UTC', () => {
  const d = new Date(2026, 11, 6, 23, 50) // 23:50 local on 6 Dec
  expect(toLocalDate(d)).toBe('2026-12-06')
})
it('formats a postgres time as 12-hour', () => { expect(formatTime('18:30:00')).toBe('6:30 pm'); expect(formatTime('08:00:00')).toBe('8:00 am') })
it('adds months to an ISO date', () => { expect(addMonths('2025-12-02', 12)).toBe('2026-12-02') })
it('counts days between', () => { expect(daysBetween('2026-12-06', '2026-12-10')).toBe(4) })
```

- [ ] **Step 2: Implement `dates.ts`** — build the string from `getFullYear/getMonth/getDate`; never `toISOString`.

- [ ] **Step 3: Failing useTodayTasks test** — mock `supabase.from('tasks').select('*, task_logs(*)').eq('pet_id', id).eq('task_logs.done_on', today)`; assert the hook returns tasks with `log` attached; `useLogTask` optimistically sets `log.status` before the request resolves, rolls back when the mocked upsert rejects with `{ message: 'duplicate key' }`, and keeps the tick when it rejects with `new TypeError('Failed to fetch')`.

- [ ] **Step 4: Implement `tasksApi.ts` (`fetchTodayTasks`, `upsertTaskLog` using `onConflict: 'task_id,done_on'`) and the hooks**. Run, commit — `feat: add local date helpers and today task queries`

---

### Task 9: Today page (screens 10, 14, 15, 26)

**Files:**
- Create: `src/features/today/TodayPage.tsx`, `NextActionCard.tsx`, `ComingUpList.tsx`, `MealReminderDialog.tsx`, `AllDone.tsx`, `greeting.ts`
- Test: `TodayPage.test.tsx`, `greeting.test.ts`

**Interfaces:**
- Consumes: `useActivePet`, `PetSwitcherSheet` (Task 7); `useTodayTasks`, `useLogTask`, `formatTime` (Task 8); `Pip`, `EmptyState` (Task 2). `useStreak` (Task 12) and `useLogMood` (Task 11) are stubbed with `vi.fn` modules until those tasks land.
- Produces: `greetingFor(hour: number): 'Good morning'|'Good afternoon'|'Good evening'` (<12, <17, else); `nextTask(tasks: TodayTask[]): TodayTask|undefined` (first task without a log).

- [ ] **Step 1: Failing greeting test** — 8 → morning, 13 → afternoon, 19 → evening; `nextTask` skips done and skipped tasks.

- [ ] **Step 2: Failing TodayPage tests**

```tsx
it('shows the next task as the big action and the rest under Coming up') // "Start walk" when next is a walk
it('shows "0 of 3 done" and increments after checking a task')
it('renders the all-done state when every task is logged') // "All done for today!" and Pip pose resting
it('renders the No tasks today empty state when the pet has no tasks')
it('opens the meal reminder dialog with Done / Remind me in 15 min / Skip this meal when the next task is a meal')
```

- [ ] **Step 3: Implement** — header: pet name button opens `PetSwitcherSheet`, bell → `/notifications`. `NextActionCard`: walk → "Start walk" navigates to `/walk`; meal → opens `MealReminderDialog`; "Later" moves the card to the following task for this render. "Remind me in 15 min" sets a `setTimeout` that reopens the dialog (in-session only; note this in a `// ponytail:` comment). Streak row from `useStreak` with `WeekDots` → `/streak`. Mood row: four `ChoiceChip`s; "Not great" → `/mood`, others call `useLogMood` inline. Animate list items with `motion.li layout` and the done tick with a 200 ms scale. `AllDone` uses `Pip pose="resting"` and the "Quiet time" card.

- [ ] **Step 4: Run, commit** — `feat: add Today page with next action, coming up and all-done states`

---

### Task 10: Walks (screens 11, 12)

**Files:**
- Create: `src/features/walks/activeWalkStore.ts`, `useWalkTimer.ts`, `walksApi.ts`, `WalkPage.tsx`, `WalkDonePage.tsx`; `src/shared/ui/react-bits/CountUp.tsx` (React Bits)
- Test: `activeWalkStore.test.ts`, `useWalkTimer.test.ts`, `WalkPage.test.tsx`

**Interfaces:**
- Consumes: `useActivePet`, `useLogTask`, `nextTask`, `useStreak`.
- Produces: `ActiveWalk = { petId: string; startedAt: number; pausedAt: number|null; pausedTotalMs: number; stops: number; moments: { kind: MomentKind; at: number }[] }`; `startWalk(petId)`, `getActiveWalk(): ActiveWalk|null`, `pauseWalk()`, `resumeWalk()`, `addMoment(kind)`, `endWalk(): ActiveWalk` (clears store) — all on `localStorage` key `pawpino.activeWalk`; `useWalkTimer(walk): { elapsedS: number; paused: boolean }`; `saveWalk(walk: ActiveWalk, distanceM: number): Promise<Walk>` (also marks today's walk task done).

- [ ] **Step 1: Failing store and timer tests**

```ts
it('survives a reload', () => { startWalk('p1'); expect(JSON.parse(localStorage.getItem('pawpino.activeWalk')!)).toMatchObject({ petId: 'p1' }) })
it('excludes paused time from elapsed', () => {
  vi.useFakeTimers(); startWalk('p1'); vi.advanceTimersByTime(60_000); pauseWalk(); vi.advanceTimersByTime(30_000); resumeWalk(); vi.advanceTimersByTime(10_000)
  const { result } = renderHook(() => useWalkTimer(getActiveWalk()!)); expect(result.current.elapsedS).toBe(70)
})
```

- [ ] **Step 2: Implement store and timer** — 1 s interval, elapsed derived from `Date.now()` so a sleeping tab does not drift.

- [ ] **Step 3: Install CountUp from React Bits** — run the `npx jsrepo add …` command shown on reactbits.dev → Text Animations → Count Up (TS + Tailwind variant), targeting `src/shared/ui/react-bits/`. Commit the file; it is now project code.

- [ ] **Step 4: Failing WalkPage test** — renders `mm:ss`, "of your 30 min goal" from `pet.walk_goal_min`, "About 18 min to go"; clicking "Potty stop" increments Stops; "End walk" calls `saveWalk` and navigates to `/walk/done/:id`; with no active walk it redirects to `/today`.

- [ ] **Step 5: Implement pages** — distance: if `navigator.geolocation` exists, accumulate haversine distance between `watchPosition` fixes with accuracy ≤ 30 m, else show "—". Pace = elapsed / km. `WalkDonePage` uses `CountUp` for the three stats, streak via `useStreak`, "Up next" from `nextTask`, "Add a note or photo" saves `walks.note`. Pip pose `walk` on WalkPage, `done` on WalkDonePage.

- [ ] **Step 6: Run, commit** — `feat: add walk tracking with persisted timer and summary`

---

### Task 11: Mood check-in (screen 13)

**Files:**
- Create: `src/features/mood/moodApi.ts`, `useLogMood.ts`, `useMoodSummary.ts`, `MoodCheckInPage.tsx`
- Test: `MoodCheckInPage.test.tsx`, `useMoodSummary.test.ts`

**Interfaces:**
- Produces: `useLogMood(petId): UseMutationResult<void, Error, { mood: Mood; symptoms?: string[]; duration?: SymptomDuration }>` (upsert on `pet_id,logged_on`); `summarizeMoods(logs: MoodLog[]): { happy: number; sleepy: number; itchy: number; notGreat: number; label: string }` (label "Mostly happy" when happy ≥ half, else "Mixed week"); `useMoodSummary(petId, days = 7)`.

- [ ] **Step 1: Failing tests** — `summarizeMoods` of 4 happy + 1 sleepy → label "Mostly happy", counts 4/1/0/0. Page: Save disabled until a symptom and a duration are picked; Save calls the mutation with `mood: 'not_great'`, the chosen symptoms and duration, then navigates to `/today`; "Call a vet now" is a `tel:` link when `emergency_info.vet_phone` exists, otherwise plain text.

- [ ] **Step 2: Implement.** Symptom list and durations verbatim from screen 13. Run, commit — `feat: add mood check-in and mood summary`

---

### Task 12: Streak (screens 10 row, 16)

**Files:**
- Create: `src/features/streak/streak.ts`, `useStreak.ts`, `WeekDots.tsx`, `StreakPage.tsx`
- Test: `streak.test.ts`, `StreakPage.test.tsx`

**Interfaces:**
- Produces: `completeDays(logs: TaskLog[], taskCount: number): Set<string>` (a `done_on` is complete when its `done` logs equal `taskCount`); `computeStreak(completeDays: Set<string>, today: string): { current: number; best: number }`; `useStreak(petId): { current: number; best: number; week: { date: string; done: boolean; isToday: boolean }[]; month: Set<string> }`.

- [ ] **Step 1: Failing streak test**

```ts
it('counts consecutive complete days ending today or yesterday', () => {
  expect(computeStreak(new Set(['2026-12-03','2026-12-04','2026-12-05']), '2026-12-06').current).toBe(3) // today still open
  expect(computeStreak(new Set(['2026-12-01','2026-12-02']), '2026-12-06').current).toBe(0)
  expect(computeStreak(new Set(['2026-11-01','2026-11-02','2026-11-03','2026-11-04','2026-12-05']), '2026-12-06').best).toBe(4)
})
it('works across a month boundary', () => { expect(computeStreak(new Set(['2026-11-30','2026-12-01']), '2026-12-01').current).toBe(2) })
```

- [ ] **Step 2: Implement pure functions, then the hook (fetches logs for the last 60 days) and UI** — `WeekDots` renders M T W T F S S with filled mint dots; `StreakPage` renders "N days in a row!", "Your best is B." and the month grid with green days; dots animate in with a `motion` stagger of 40 ms.

- [ ] **Step 3: Run, commit** — `feat: add streak computation, week dots and streak page`

---

### Task 13: Health, vaccines, vet visits (screens 17, 18, 24)

**Files:**
- Create: `src/features/health/vaccines.ts`, `healthApi.ts`, `useHealth.ts`, `HealthPage.tsx`, `VaccinesPage.tsx`, `VetVisitsPage.tsx`, `AddVisitDialog.tsx`
- Test: `vaccines.test.ts`, `VaccinesPage.test.tsx`, `HealthPage.test.tsx`

**Interfaces:**
- Consumes: `addMonths`, `daysBetween`, `toLocalDate` (Task 8); `useMoodSummary` (Task 11).
- Produces: `vaccineStatus(v: Vaccine, today: string): { state: 'unknown'|'due_soon'|'overdue'|'up_to_date'; nextDose: string|null }` where `nextDose = addMonths(last_dose, interval_months)`, `due_soon` when `0 ≤ daysBetween(today, nextDose) ≤ remind_days_before`, `overdue` when negative; `useVaccines(petId)`, `useSetVaccineDate(petId)`, `useVisits(petId)`, `useAddVisit(petId)`, `useWeights(petId)`.

- [ ] **Step 1: Failing vaccines test**

```ts
it('returns unknown when there is no last dose', () => { expect(vaccineStatus({ ...rabies, last_dose: null }, '2026-12-06')).toEqual({ state: 'unknown', nextDose: null }) })
it('is due soon within remind_days_before', () => { expect(vaccineStatus({ ...rabies, last_dose: '2025-12-10', remind_days_before: 7 }, '2026-12-06').state).toBe('due_soon') })
it('is overdue after the next dose date', () => { expect(vaccineStatus({ ...rabies, last_dose: '2025-11-01' }, '2026-12-06').state).toBe('overdue') })
```

- [ ] **Step 2: Implement `vaccines.ts`.**

- [ ] **Step 3: Failing VaccinesPage test** — a vaccine with null date shows an "Add date" button that reveals a native `<input type="date">`; picking a date calls `useSetVaccineDate` with `{ id, last_dose }`; "Remind me before each dose" is a switch bound to `remind_days_before` 7 ↔ 0.

- [ ] **Step 4: Implement pages** — `HealthPage` tiles: Weight (latest kg and delta vs. the reading ≥ 30 days earlier), Mood (`useMoodSummary`), Vaccines (status pills "Due soon" coral / "Up to date" mint / "Add missing dates"), Next vet visit (first future visit or "Nothing booked yet" + "Add visit"). `VetVisitsPage`: next visit card with "Directions" (`https://www.google.com/maps/search/?api=1&query=<clinic>`) and "Reschedule" (opens `AddVisitDialog` prefilled), past visits list, "Add a visit".

- [ ] **Step 5: Run, commit** — `feat: add health overview, vaccines and vet visits`

---

### Task 14: Tips (screens 19, 20)

**Files:**
- Create: `src/features/tips/tips.json`, `tips.ts`, `tipsApi.ts`, `useTips.ts`, `TipsPage.tsx`, `TipDetailPage.tsx`
- Test: `tips.test.ts`

**Interfaces:**
- Produces: `Tip = { slug: string; title: string; teaser: string; category: 'food'|'health'|'training'|'exercise'; readMin: number; species: Species[]; ageBands: AgeBand[]; sections: { heading: string; body: string }[]; logPrompt?: string }`; `tipsFor(pet: Pet, all: Tip[]): Tip[]` (matches species and age band); `tipOfTheDay(tips: Tip[], date: string): Tip` (deterministic hash of date); `useSavedTips()`, `useToggleSavedTip()`.

- [ ] **Step 1: Failing test** — `tipsFor` excludes cat tips for a dog; `tipOfTheDay` returns the same tip for the same date and a different one for the next day when there are ≥ 2 tips.

- [ ] **Step 2: Write `tips.json`** with the five tips named on screen 19, "Why dogs scratch" content from screen 20 (with `logPrompt`), and three cat tips. Implement pages: filter chips "For Buddy / Food / Health / Training"; detail page with Save (saved_tips), sections, "Buddy scratched today. Want to log it?" → `/mood` when `logPrompt` exists, "Was this helpful? Yes / No" stored in `localStorage`.

- [ ] **Step 3: Run, commit** — `feat: add tips feed and tip detail`

---

### Task 15: Profile, emergency card, share card (screens 21, 25, Share)

**Files:**
- Create: `supabase/migrations/0002_public_cards.sql`, `src/features/profile/ProfilePage.tsx`, `EmergencyCardPage.tsx`, `ShareCardPage.tsx`, `profileApi.ts`, `useEmergencyInfo.ts`
- Test: `EmergencyCardPage.test.tsx`, `ShareCardPage.test.tsx`

**Interfaces:**
- Consumes: `vaccineStatus` (Task 13), `useWeights`, `signOut`, `updatePet`.
- Produces: `useEmergencyInfo(petId)`, `useSaveEmergencyInfo(petId)`; `fetchPublicCard(petId): Promise<{ id; name; breed; species; sex; age_band; photo_url }>` reading the `public_cards` view (migration 0002: `create view public_cards with (security_invoker = false) as select id, name, breed, species, sex, age_band, photo_url from pets; grant select on public_cards to anon, authenticated;`).

- [ ] **Step 1: Failing EmergencyCard test** — "Call vet now" is `<a href="tel:9876543210">`; "Turn on lost pet mode" toggles `lost_mode`; shows weight from the latest reading and a vaccine summary like "Rabies due 2 Dec, DHPP ok" built from `vaccineStatus`.

- [ ] **Step 2: Failing ShareCard test** — renders the 400×500 card with name, breed, species chip, sex, age band and "Made with Pawpino" from `fetchPublicCard`; a "Share" button calls `navigator.share` when present, otherwise copies the URL.

- [ ] **Step 3: Implement** — `ProfilePage` rows as screen 21; Edit → `/pets/:id/edit`; Family sharing row disabled with "Coming soon"; Reminders row re-asks `Notification.requestPermission()`; Walk goal row inline stepper 10–120 min saving `walk_goal_min`; Log out calls `signOut()` then navigates to `/`. Run, commit — `feat: add profile, emergency card and public share card`

---

### Task 16: Notifications (screen 23) and generated reminders

**Files:**
- Create: `src/features/notifications/notificationsApi.ts`, `useNotifications.ts`, `useSyncNotifications.ts`, `NotificationsPage.tsx`, `generate.ts`
- Test: `generate.test.ts`, `NotificationsPage.test.tsx`

**Interfaces:**
- Produces: `generateNotifications(input: { pet: Pet; vaccines: Vaccine[]; streak: number; today: string; existing: Notification[] }): NotificationInsert[]` (pure: one "<name> shot due soon" per `due_soon` vaccine, one "N day streak!" when `streak > 0 && streak % 4 === 0`, deduped by `kind + body` against `existing`); `useNotifications()`, `useMarkAllRead()`, `useSyncNotifications(petId)` (effect, once per session).

- [ ] **Step 1: Failing generate test** — produces the vaccine notice for a due-soon vaccine, skips it when an identical one exists, produces the streak notice at 4 and not at 5.

- [ ] **Step 2: Implement**; `TodayPage` mounts `useSyncNotifications(pet.id)`. Page: "New" / "Earlier" groups, "Mark all as read". Bell on Today shows a yellow dot when unread > 0.

- [ ] **Step 3: Run, commit** — `feat: add in-app notifications`

---

### Task 17: Polish, coverage, deploy readiness

**Files:**
- Modify: `index.html` (manifest link, `theme-color` `#FFF9EC`); Create: `public/manifest.webmanifest`, `pawpino/README.md`

- [ ] **Step 1: Run `npm test -- --coverage`** — Expected: ≥ 80% lines overall; add tests to any feature folder under 80%.
- [ ] **Step 2: Run `npm run build` and `npx vite preview`**; walk screens 01 → 07 → 10 → 11 → 12 on a 390px viewport with "prefers-reduced-motion: reduce" emulated; confirm Pip stops animating and page transitions are instant.
- [ ] **Step 3: Write `pawpino/README.md`**: setup (`npx supabase start`, `.env.local`, `npm run dev`), the one hosted-project setting to flip (untick "Confirm email"), deploying to Vercel or Netlify with the two env vars, `npx supabase db push` for the hosted project.
- [ ] **Step 4: Commit** — `chore: add PWA manifest, README and coverage gate`

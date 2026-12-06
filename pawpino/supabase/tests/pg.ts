import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { PGlite } from '@electric-sql/pglite'

const MIGRATIONS = path.resolve(__dirname, '../migrations')

/** Stubs the parts of a hosted Supabase database the migrations lean on. */
const SUPABASE_STUB = `
  create schema if not exists auth;
  create table if not exists auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}'::jsonb);
  create or replace function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  end $$;
  grant usage on schema public to anon, authenticated;
`

export async function freshDb() {
  const db = new PGlite()
  await db.exec(SUPABASE_STUB)
  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql') && !f.includes('storage')).sort()
  for (const f of files) await db.exec(readFileSync(path.join(MIGRATIONS, f), 'utf8'))
  await db.exec(`grant all on all tables in schema public to anon, authenticated;`)
  return db
}

export async function createUser(db: PGlite, id: string, name = 'User') {
  await db.query(`insert into auth.users (id, raw_user_meta_data) values ($1, $2)`, [id, { name }])
}

/** Run `fn` as the authenticated user `uid`, inside a transaction so RLS applies to a non-owner role. */
export async function as<T>(db: PGlite, uid: string | null, fn: (q: PGlite['query']) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'};`)
    await tx.exec(`select set_config('request.jwt.claim.sub', '${uid ?? ''}', true);`)
    return fn(tx.query.bind(tx) as PGlite['query'])
  })
}

export const ALICE = '00000000-0000-0000-0000-00000000000a'
export const BOB = '00000000-0000-0000-0000-00000000000b'

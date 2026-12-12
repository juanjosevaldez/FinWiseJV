---
name: supabase-data
description: FinWise Supabase rules - schema and data modeling, SQL migrations, Row Level Security patterns, auth (OAuth-first), sync, free-tier limits and local-only development. Use when designing tables, writing migrations or policies, or building auth and sync.
user-invocable: false
metadata:
  owner: backend-database-engineer
  covers: "Supabase (Auth, client, RLS); SQL/PostgreSQL and migrations; data modeling"
---

# Supabase data (owner: Vault)

Sources: `docs/07-database-design.md` (§3 tables, §4 RLS, §6 deletion/export, §8 migrations), `docs/13-cost-analysis.md` §4 (free limits).

## Development rules
- **Local stack only** (`supabase start`, `supabase db reset`; run the CLI by name or via a reviewed `npm run` script, never `npx supabase`, which is denied) with fictional seed data. Never link, push to or query a remote project; never use a service-role key.
- Every schema change is a migration in `supabase/migrations/` (timestamped, forward-only, reviewed). No dashboard edits.

## Modeling
- Every user-data table has `user_id uuid not null references auth.users on delete cascade`, client-generated `id uuid`, `created_at`, `updated_at`, and soft-delete only if sync needs it.
- Money as `bigint` cents + `currency char(3)`; dates as `date`/`timestamptz`.
- Composite FKs `(user_id, x_id)` need `unique (user_id, id)` on the referenced table.
- CHECK constraints for enums and ranges; indexes on `(user_id, date)` for list queries.
- Keep rows small: the free database is 500 MB (budget 400 MB).

## RLS pattern (mandatory, Sentinel reviews every policy)
```sql
alter table public.transactions enable row level security;
create policy "own rows" on public.transactions
  for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
```
No `security definer` functions without Sentinel approval; `admin` schema never exposed via the API.

## Auth (Supabase Free)
- **OAuth first** (GitHub, Google): built-in email is limited to **2 emails/hour**. Email/password is secondary; map `over_email_send_rate_limit` to a friendly message.
- Session handling via `@supabase/supabase-js`; tokens never in Cache Storage; sign-out clears local caches of account data.

## Sync
Local-first; queued upserts by UUID; last-write-wins by `updated_at` (🧭); handle HTTP 402/paused project gracefully; never lose local data.

## Tests (with Verity)
- [ ] RLS matrix: user A cannot read/write user B's rows (every table, every operation)
- [ ] Anonymous access denied
- [ ] Account deletion removes all rows; export is complete
- [ ] Migrations apply cleanly from zero

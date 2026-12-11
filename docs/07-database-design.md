# 07 — Database Design (Supabase Postgres)

🧭 Proposed schema. Applies to **account (cloud) mode**. The guest IndexedDB store (Dexie) mirrors the same entities and field names so that data can migrate without transformation.

## 1. Principles
- Every user-owned row has `user_id uuid not null references auth.users(id) on delete cascade`.
- **Row Level Security (RLS) enabled on every table** in exposed schemas; default deny. Policies use `(select auth.uid())` (wrapping it in a select lets Postgres cache the value per statement; this is Supabase's recommended performance pattern).
- Money: `bigint` minor units (`amount_minor`) + `currency char(3)`.
- IDs: `uuid` generated on the client (UUID v7) to support offline creation; `created_at`, `updated_at`, `deleted_at` (soft delete for sync).
- Admin and agent tables live in a **separate schema `admin`** that is **not exposed** through the Supabase Data API. Only Netlify Functions reach it, using the service role. User financial tables are never readable by agent code paths.
- Constraints at the database level (checks) as well as Zod validation in the app.

## 2. Entity-relationship diagram

```mermaid
erDiagram
  profiles ||--o{ accounts : has
  profiles ||--o{ categories : defines
  profiles ||--o{ transactions : records
  accounts ||--o{ transactions : contains
  categories ||--o{ transactions : classifies
  profiles ||--o{ budgets : sets
  categories ||--o{ budgets : limits
  profiles ||--o{ savings_goals : pursues
  profiles ||--o{ debts : owes
  profiles ||--o{ health_scores : snapshots
  profiles ||--|| user_preferences : configures
  profiles ||--o{ consents : grants
  profiles ||--o{ csv_import_batches : imports
```

## 3. Tables (public schema, user data)

```sql
-- Profile (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  locale text not null default 'en' check (locale in ('en','es','pt')),
  primary_currency char(3) not null default 'USD',
  theme text not null default 'system' check (theme in ('system','light','dark')),
  gross_monthly_income_minor bigint check (gross_monthly_income_minor >= 0),
  emergency_target_months smallint not null default 6 check (emergency_target_months between 1 and 24),
  shared_device boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.accounts (            -- user-declared, NOT linked bank accounts
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('cash','checking','savings','credit_card','investment','loan','other')),
  currency char(3) not null,
  is_liquid boolean not null default false,       -- counts toward emergency fund
  opening_balance_minor bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.categories (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  kind text not null check (kind in ('income','expense')),
  is_essential boolean not null default false,
  icon text, color text,
  system_key text,                                 -- e.g. 'groceries' for i18n of defaults
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, name, kind)
);

create table public.csv_import_batches (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text, row_count int, imported_count int,
  mapping jsonb,                                   -- column mapping template
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  kind text not null check (kind in ('income','expense','transfer')),
  amount_minor bigint not null check (amount_minor > 0),   -- sign derived from kind
  currency char(3) not null,
  occurred_on date not null,
  description text check (char_length(description) <= 200),
  notes text check (char_length(notes) <= 1000),
  is_recurring boolean not null default false,
  import_batch_id uuid references public.csv_import_batches(id) on delete set null,
  dedupe_hash text,                                -- for CSV duplicate detection
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on public.transactions (user_id, occurred_on desc);
create index on public.transactions (user_id, category_id);

create table public.budgets (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  month date not null check (extract(day from month) = 1),   -- first day of month
  limit_minor bigint not null check (limit_minor >= 0),
  currency char(3) not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, category_id, month)
);

create table public.savings_goals (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  target_minor bigint not null check (target_minor > 0),
  current_minor bigint not null default 0 check (current_minor >= 0),
  monthly_contribution_minor bigint not null default 0 check (monthly_contribution_minor >= 0),
  annual_rate_bps int not null default 0 check (annual_rate_bps between 0 and 5000),  -- basis points
  currency char(3) not null,
  target_date date,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.debts (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('credit_card','student_loan','auto','mortgage','personal','medical','other')),
  balance_minor bigint not null check (balance_minor >= 0),
  apr_bps int not null check (apr_bps between 0 and 10000),
  minimum_payment_minor bigint not null check (minimum_payment_minor >= 0),
  currency char(3) not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.health_scores (            -- snapshots; recomputable
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_month date not null,
  score smallint check (score between 0 and 100),
  components jsonb not null,                   -- {savings_rate:{value,points,weight},...}
  score_version text not null,                 -- e.g. 'v1'
  computed_at timestamptz not null default now(),
  unique (user_id, period_month, score_version)
);

create table public.consents (                 -- e.g. AI data sharing, analytics
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('ai_assistant','analytics','marketing_email')),
  granted boolean not null,
  policy_version text not null,
  created_at timestamptz not null default now()  -- append-only history
);
```

AI conversation storage: 🧭 **not stored server-side by default**. Conversations stay in the client session; an optional "save chat" writes them to `ai_conversations` with RLS and a 90-day retention job.

## 4. RLS policies (pattern)

```sql
alter table public.transactions enable row level security;

create policy "own rows: select" on public.transactions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows: insert" on public.transactions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows: update" on public.transactions
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "own rows: delete" on public.transactions
  for delete to authenticated using ((select auth.uid()) = user_id);
-- Repeat for every user-owned table. No policies for 'anon' → anonymous access denied.
-- consents: insert + select only (append-only; no update/delete policy).
```

Cross-reference integrity: a user must not be able to point `transactions.category_id` at another user's category. Enforce it with a composite foreign key `(user_id, category_id)` → `categories(user_id, id)` (this needs a `unique (user_id, id)` constraint on `categories`; the same applies to accounts), or with a `with check` subquery. 🧭 Prefer composite FKs.

## 5. Admin schema (not exposed through the API)

```sql
create schema admin;   -- NOT added to exposed schemas in API settings
create table admin.admin_users (user_id uuid primary key references auth.users(id), role text not null check (role in ('owner','admin')), mfa_required boolean not null default true);
create table admin.agent_jobs (
  id uuid primary key default gen_random_uuid(),
  agent_name text not null, requested_by uuid not null,
  task text not null, status text not null check (status in ('queued','running','awaiting_review','approved','rejected','pr_opened','failed','cancelled')),
  step int not null default 0, state jsonb not null default '{}',     -- resumable loop state
  proposal jsonb, diff text, pr_url text, cost_usd numeric(10,4) default 0,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table admin.agent_messages (id bigserial primary key, job_id uuid references admin.agent_jobs(id) on delete cascade, role text, content jsonb, created_at timestamptz default now());
create table admin.audit_log (id bigserial primary key, actor uuid, action text not null, target text, metadata jsonb, ip inet, created_at timestamptz default now());
```
`audit_log` is append-only: the service role inserts only, and a trigger blocks update/delete.

## 6. Account deletion and data export
- **Export:** the client fetches all of the user's rows (RLS) and produces JSON plus CSV files. In guest mode it reads IndexedDB.
- **Deletion:** the `account-delete` function verifies the JWT and requires recent re-authentication, then calls `auth.admin.deleteUser(uid)` with the service role. `on delete cascade` removes all user rows. An audit entry is written (without financial data). Backups expire per the Supabase retention policy (7 days on Pro); disclose this in the privacy policy.

## 7. Demo data
A static seed (`src/lib/data/demo/seed.ts`) with fictional people, 6 months of transactions, budgets, 2 goals and 3 debts, built deterministically from a fixed seed. Demo data is never written to Supabase.

## 8. Migrations and checks
- SQL migrations in `supabase/migrations/` managed with the Supabase CLI. Changes to RLS policies require Security-agent and human review (protected path, [09](09-agent-console.md)).
- Run Supabase **security and performance advisors** in CI or before release (they flag tables without RLS).
- pgTAP tests (or SQL tests run in CI against a local Supabase) assert that user A cannot read or write user B's rows ([12](12-testing-and-accessibility.md)).

## Unresolved decisions
- ❓ Whether to store AI chat history at all (proposed: no, by default).
- ❓ Multi-currency per account vs single primary currency for the MVP (proposed: per-transaction currency stored, single primary currency for reports).
- ❓ Household sharing model (future): `households` + membership table with RLS via membership.

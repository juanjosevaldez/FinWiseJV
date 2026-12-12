# Supabase Free: backup, recovery and reactivation

> PO decision D12 (2026-12-12): stay on **Supabase Free**, accept its inactivity and usage limits, and **do not generate artificial traffic** to avoid pausing. These procedures are carried out by the **PO** (agents never hold production credentials and the command guard blocks remote Supabase commands). Facts ✅ verified on supabase.com on 2026-12-12; re-check before relying on them.

## 1. Facts

- ✅ The Free plan has **no automatic backups** (Supabase pricing page; FAQ "Does Supabase automatically back up my database on the Free plan?": no, back up manually with the Supabase CLI).
- ✅ A Free project with too little database activity over **7 days** is **paused**. Supabase emails the owner a warning about a week before, then a confirmation (docs, "Project Pausing", updated 2026-09-22).
- ✅ A paused project can be **resumed from the dashboard for up to 1 year** and returns with its data and configuration (same page). (Earlier, in 2024, the window was 90 days; the current docs say 1 year.)
- ✅ After that window, the latest logical backup and Storage objects can still be **downloaded** from the project overview until the project is deleted, and restored into a new project (Supabase troubleshooting guide).
- ✅ Paid plans can't be paused; preventing pauses needs the Pro plan — **not allowed** under the zero-cost policy.
- FinWise is **local-first**: when the project is paused, demo and guest modes and on-device data keep working; only sign-in and sync are unavailable.

## 2. Manual backup (PO, on the PO's own computer)

Frequency 🧭: before every production release with a migration, and at least monthly while real users exist. Free tools only: Supabase CLI, Docker Desktop (free for personal use ❓ confirm the license for your situation), `psql`.

1. Dashboard → project → **Connect** → copy the **session pooler** connection string (or the direct one if your network supports IPv6).
2. Use the database password from your password manager (reset it in Database Settings if needed). Never paste it into chat, issues, `.env` files committed to Git, or an agent session.
3. Run, replacing `[CONNECTION_STRING]` (from the Supabase docs, "Backup and Restore using the CLI"):

   ```bash
   supabase db dump --remote=[CONNECTION_STRING] -f roles.sql --role-only
   ```
   ```bash
   supabase db dump --remote=[CONNECTION_STRING] -f schema.sql
   ```
   ```bash
   supabase db dump --remote=[CONNECTION_STRING] -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
   ```
4. Store the three files **encrypted** (e.g. an encrypted disk image or password-protected archive) **outside the Git repository**. They contain users' personal data: never commit or upload them anywhere public.
5. Keep the last 3 backups; delete older ones securely.

Users can also protect themselves: the app's **Export** (JSON/CSV) is the user-level backup, and the privacy policy tells them to keep exports.

## 3. Recovery

| Situation | Steps |
|---|---|
| Bad migration or data corruption | Stop releases (Launch freezes deploys). Create a **new** Free project only if one of the 2 free active-project slots is free; restore `roles.sql`, `schema.sql`, `data.sql` with `psql` per the Supabase guide; switch the site's Supabase URL and keys in Netlify env vars; reconfigure auth providers (Google), Storage and functions, which the restore does not carry over. |
| Project paused (inactivity) | See §4. |
| Paused longer than the restore window | Download the latest logical backup and Storage objects from the paused project's overview **before it is deleted**, then restore into a new project as above. |
| Accidental deletion of the project | Data is unrecoverable except from your own manual backups. |

After any recovery: Verity runs the RLS test matrix against the restored project before re-enabling sign-in; Sentinel reviews; the PO approves.

## 4. Reactivation after an inactivity pause

1. Read the warning email; decide whether to resume now or let it pause (both are acceptable for the prototype).
2. To resume: Dashboard → organization → paused project → **Resume project** → confirm. Allow a few minutes.
3. Check: sign in with a test Google account (fictional data only), confirm sync works, check that RLS tests still pass in the next CI run.
4. Record the pause and resume dates in the monthly usage log (`docs/ops/`).

**Not allowed:** scheduled pings, cron jobs, bots or any artificial traffic meant to keep the project active (PO decision D12). Visiting the dashboard yourself when you are actually working on the project is normal use.

## 5. Usage limits

Watch the Supabase usage page monthly (Launch's free-tier report). If a limit is near: reduce usage (smaller payloads, fewer sync calls), pause new sign-ups, or ask the PO. **Never upgrade** without the PO's written approval.

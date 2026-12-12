# FinWise Privacy Policy — DRAFT

> **Draft for legal review — not legal advice. Not yet published.** Every statement must be true for the version of the app that ships; Sentinel verifies them against the code before release. Last drafted: 2026-12-12.

**Effective date:** [date] · **Contact:** [contact method chosen by the PO, e.g. a GitHub issue form or a dedicated free email address ❓]

## 1. Who we are

FinWise ("we") is a free, educational personal finance prototype available at `https://finwisejv.netlify.app` [confirm the final address]. FinWise is not a bank, lender, credit bureau, broker or financial adviser.

## 2. The short version

- You can use FinWise **without an account**. In demo mode, everything is fictional. In guest mode, your data stays **on your device**.
- If you choose to **sign in with Google**, we store your FinWise data in our database so it can sync between your devices.
- We **never** ask for your bank login, never connect to your bank, never sell your data and never use it for advertising.
- You can **export** or **delete** your data at any time.

## 3. Data we handle

| Mode | What is stored | Where |
|---|---|---|
| Demo | Nothing personal; fictional sample data | Your browser |
| Guest | What you enter: transactions, budgets, goals, debts, settings, imported CSV rows | Your device only (browser storage, IndexedDB). We cannot see it. |
| Signed in with Google | Your Google account's basic profile (name, email address, profile picture) from Google sign-in [confirm the scopes used: `openid`, `email`, `profile`], plus your FinWise data | Our database provider, Supabase [region ❓], and your device |

Data we do **not** collect: bank usernames or passwords, card numbers, government ID numbers, precise location. Please don't type such details into notes or descriptions.

Technical data: our hosting provider (Netlify) and database provider (Supabase) may process technical information such as IP addresses and request logs to run and secure the service, under their own policies. ❓ List any analytics or error-tracking tool here if one is added (none is planned for the prototype).

## 4. How we use data

Only to provide FinWise features: calculations, budgets, insights and sync. All calculations and insights run with fixed, rule-based logic; **no artificial-intelligence service receives your data** in the prototype.

We do not sell or share personal data for advertising, and we do not use it for credit or eligibility decisions.

## 5. Service providers

| Provider | Role | Link |
|---|---|---|
| Netlify | Hosts the app | [Netlify privacy policy] |
| Supabase | Database and sign-in for signed-in users | [Supabase privacy policy] |
| Google | Sign-in provider (only if you choose Google sign-in) | [Google privacy policy] |
| Frankfurter, FRED | Public exchange-rate and economic data. Our servers request these; **your personal data is not sent** | [links] |

## 6. Your choices and rights

- **Export:** download your data as JSON or CSV from Settings.
- **Delete:** delete your account and all synced data from Settings. Guest data is deleted by clearing it in the app or clearing your browser's site data.
- **Correct:** edit any entry in the app.
- FinWise is offered initially in the **United States** (PO decision D17). ❓ State-specific rights (e.g., California) to be confirmed in the [legal review checklist](legal-review-checklist.md); other regions' laws apply only if FinWise expands.

## 7. Retention and backups

Synced data is kept until you delete it or your account. The prototype runs on free plans **without automatic backups**: data loss is possible, so keep your own exports. If our database project is paused for inactivity, sync is unavailable until we resume it; your on-device data keeps working.

## 8. Security

We use encryption in transit (HTTPS), database access rules so that each user can only reach their own rows, and no secrets in the app code. No system is perfectly secure; see our [security policy] (`SECURITY.md`) to report a vulnerability.

## 9. Children

FinWise is intended for adults. You must be **18 or older** to use it (PO decision D16).

## 10. Changes

We will update this page and change the effective date. Significant changes will be announced in the app.

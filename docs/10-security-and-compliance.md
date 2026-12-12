# 10 — Security, Privacy and Regulatory Considerations

> **Not legal advice.** The regulatory notes below are research to guide a review by a qualified attorney before public launch. Laws and agency interpretations change. Where something is uncertain it is marked ❓.

## 1. Product classification

FinWise is a **personal finance education and self-tracking tool**. It:
- ❌ does **not** hold customer funds, transmit money, execute payments or trades;
- ❌ does **not** collect bank usernames/passwords or connect to bank accounts (Phases 1–4);
- ❌ does **not** issue credit, make lending decisions, or furnish data to credit bureaus;
- ❌ does **not** give personalized investment advice about specific securities or manage assets;
- ❌ is **not** a bank, credit union, broker-dealer, investment adviser or licensed financial planner, and must never present itself as one.

Draft legal texts and the legal review checklist (PO decision D13, 2026-12-12): [legal/](legal/README.md).

Required public statements (🧭): a footer disclaimer ("FinWise provides educational tools and information, not financial, investment, tax or legal advice. FinWise is not a bank or licensed adviser."), a clear "Financial Health Score is not a credit score" notice, and source attributions (FRED notice, CoinGecko attribution).

## 2. US regulatory considerations (research notes)

| Area | Why it may matter | FinWise position / action |
|---|---|---|
| **FTC Act §5** (unfair or deceptive practices) | Applies broadly to consumer-facing businesses: privacy promises must be true; security must be reasonable | Accurate privacy policy; reasonable security program (this document); no dark patterns |
| **Gramm-Leach-Bliley Act (GLBA)** — FTC Privacy Rule and **Safeguards Rule** (16 CFR 314) | Covers "financial institutions" significantly engaged in financial activities; the FTC has interpreted this broadly (e.g., some financial-data services) | ❓ **Counsel to determine applicability** to a non-custodial, manual-entry budgeting tool. 🧭 Regardless, adopt Safeguards-style controls: designated security owner, risk assessment, access controls, encryption, MFA for admins, monitoring, incident response, vendor oversight. |
| **Investment Advisers Act of 1940** | Giving advice about securities for compensation can require registration; there is an exclusion for bona fide publishers of impersonal, general information | Keep content general and impersonal; no specific security recommendations; the AI assistant is constrained accordingly; the app stays free. ❓ Counsel review if any paid tier adds investing features. |
| **Fair Credit Reporting Act (FCRA)** | "Consumer reports" and credit scores are regulated; FinWise must not appear to provide one | The score is self-assessment only, never shared, never used for eligibility; never called a "credit score". |
| **ECOA / lending laws** | Apply to creditors | Not applicable: FinWise does not lend or make credit decisions. |
| **CFPB Personal Financial Data Rights rule (Dodd-Frank §1033, 12 CFR 1033)** | Governs consumer-authorized data access from financial institutions via third parties | Not applicable while FinWise does not connect to banks. Relevant if an open-banking import is added in the future. ❓ Monitor the rule's status. |
| **State money transmitter laws** | Apply to moving or holding money | Not applicable (no funds flow). |
| **State privacy laws** (e.g., CCPA/CPRA in California, and other state comprehensive privacy laws) | Applicability depends on thresholds (revenue, number of consumers, data sales) | Likely below thresholds initially. 🧭 Still honor the core rights: access/export, deletion, no sale/sharing of personal data, a clear notice at collection. |
| **COPPA** | Children under 13 | Terms require users to be **18+** (PO decision D16, 2026-12-12); no targeting of children; no knowingly collecting data from under-13s. Student personas assume 18+ for accounts. |
| **CAN-SPAM** | Commercial email | Only transactional emails initially; any marketing is opt-in with unsubscribe. |
| **ADA / accessibility** | Accessibility litigation risk for websites | WCAG 2.2 AA target ([11](11-ui-ux-design.md)). |
| **Data-source terms** | FRED, CoinGecko, Alpha Vantage licenses | See [04](04-api-research.md): FRED notice + terms pass-through; no Alpha Vantage free key in production. |

International note: the initial region is the **United States** (PO decision D17); Spanish and Portuguese are offered as languages, not as regional launches. Spanish and Portuguese support may attract EU/Portugal (GDPR) and Brazil (LGPD) users. Before serving those regions, review them; if so, GDPR/LGPD duties (lawful basis, DPA with processors, data transfers) apply.

## 3. Security controls (aligned with OWASP Top 10 and OWASP ASVS)

### 3.1 Authentication & sessions
- Supabase Auth: **Google OAuth first** (PO decision D11, 2026-12-12; no email sign-in or SMTP initially); email + magic link and/or other OAuth providers only by later decision; password policy if passwords are enabled (length ≥ 12, breached-password check where available ❓ verify the Supabase feature and plan).
- **MFA (TOTP) mandatory for admins**; optional for users. Admin actions require `aal2`.
- Sessions: Supabase JWT access tokens with refresh rotation. 🧭 Short access-token lifetime (default ~1 h) and sign-out on all devices. Shared-device mode: no persistent session and an inactivity timeout (15 min).
- Account recovery via email; re-authentication for account deletion, data export and email change.

### 3.2 Authorization & data isolation
- **RLS on every user table**, default deny, `auth.uid() = user_id` policies ([07](07-database-design.md)).
- Admin authorization: server-side check against the `admin.admin_users` table (not client-side flags, and not only JWT custom claims that the client could misinterpret).
- Admin schema not exposed via the Data API. The agent runtime uses a DB role limited to `admin.agent_*`.

### 3.3 Input validation & output encoding
- Zod schemas on the client **and** in every function; DB check constraints.
- React escapes output by default; **no `dangerouslySetInnerHTML`** except for sanitized Markdown (DOMPurify) in lessons and AI answers.
- CSV: size and row limits, parsed in a worker, and formula-injection neutralization on export.
- AI output treated as untrusted (rendered as sanitized Markdown, links restricted to an allow-list).

### 3.4 Transport & headers (Netlify `_headers` / `netlify.toml`)
- HTTPS only + HSTS.
- **Content-Security-Policy:** `default-src 'self'; connect-src 'self' https://<project>.supabase.co wss://<project>.supabase.co; img-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline' (❓ remove if feasible); frame-ancestors 'none'; base-uri 'self'; form-action 'self'`.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation disabled), `Cross-Origin-Opener-Policy: same-origin`.

### 3.5 Secrets / API key protection
- All third-party keys live only in Netlify environment variables marked **secret**. Never in Git, never with a `VITE_` prefix, never in logs.
- `.gitignore` covers `.env*`; pre-commit and CI secret scanning (gitleaks). GitHub push protection / secret scanning enabled (❓ availability depends on repository visibility and plan; verify).
- Key rotation runbook (Claude, FRED, CoinGecko, GitHub token, Supabase service key); separate keys per environment where possible.
- Provider-side spend limits (Claude Console workspace limits).

### 3.6 Encryption
- In transit: TLS everywhere.
- At rest: Supabase-managed disk encryption (✅ per Supabase docs; verify the current statement). 🧭 No extra field-level encryption in the MVP, because amounts must be queryable. Consider it for free-text `notes`.
- On device: IndexedDB is not app-encrypted by default; optional PIN-based encryption ([05](05-pwa-requirements.md)).

### 3.7 Rate limiting & abuse
- Netlify function `rateLimit` rules per IP; per-user quotas in the DB for AI; Supabase Auth's built-in rate limits for sign-up and sign-in.
- Bot friction for anonymous AI use (❓ CAPTCHA provider).

### 3.8 Logging, monitoring, audit
- Structured logs without financial values, prompts or tokens; PII scrubbing.
- `admin.audit_log` (append-only) for admin and security events; user-visible "recent sign-ins" (❓ Supabase feature support).
- Alerts: function error spikes, auth anomalies, credit/cost thresholds.

### 3.9 Data lifecycle
- **Export:** JSON + CSV of all user data on demand.
- **Deletion:** self-service account deletion with cascade; backups age out (disclosed).
- **Retention (🧭):** user data kept until deletion; inactive accounts (24 months) get a notice and are then deleted; AI chats are not stored by default (or 90 days if the user saves them); logs ≤ 30 days; audit log 1 year.
- **Service worker:** never caches personal data or auth responses ([05](05-pwa-requirements.md)).
- **Shared devices:** "This is a shared device" mode, sign-out clears local data, inactivity lock.

### 3.10 Dependencies & supply chain
- Lockfile committed; Dependabot/Renovate; `npm audit` in CI; pin GitHub Actions to commit SHAs; minimal Action permissions (`permissions: contents: read` by default).
- Dependency changes proposed by agents require explicit human review (protected).

### 3.11 Incident response
- A `SECURITY.md` with a vulnerability disclosure contact.
- A runbook: contain (rotate keys, disable features via env flags), assess, notify affected users and comply with state breach-notification laws (❓ counsel), post-mortem.

## 4. Agent Console–specific controls (see [09](09-agent-console.md))
- Admin-only + MFA + server-side role check; separate API keys and spend caps.
- GitHub: a token limited to this repository with minimal permissions (no Workflows/Administration/Secrets); later a GitHub App.
- Protected branch `main` with required checks and reviews, no bypass.
- Approved-path allow-list; protected paths (security policies, env/config, auth, RLS, workflows, deployment settings, agent definitions) can't be changed through proposals.
- Prompt-injection defense: untrusted repository content, write tools only through human approval, server-side re-validation of diffs.
- Mandatory human approval before any repository write; audit-logged.
- Agents have **no access to user financial records** (DB role separation, no `public` schema grants, separate functions).

## 5. Threat model summary (STRIDE, abbreviated)

| Threat | Example | Mitigation |
|---|---|---|
| Spoofing | Stolen session token on a shared device | Short tokens, shared-device mode, MFA |
| Tampering | User modifies another user's transaction via the API | RLS with `with check`, composite FKs |
| Repudiation | Admin denies approving a bad change | Audit log + GitHub PR history |
| Information disclosure | SW caches financial data; key leaked to client | SW deny-by-default; no `VITE_` secrets; CI secret scan |
| Denial of service / cost | Bot floods the AI endpoint and exhausts the budget, or the Netlify credits are exhausted → site paused | Rate limits, quotas, global budget kill-switch, CDN caching |
| Elevation of privilege | Prompt injection makes an agent modify auth code | Protected paths, human approval, CI path check, CODEOWNERS |

## Unresolved decisions
- ❓ GLBA Safeguards Rule applicability (counsel).
- ✔ Minimum age: 18+ (D16).
- ❓ Launch geographies (US only vs EU/Brazil → GDPR/LGPD).
- ❓ Error-tracking vendor and its data processing terms.

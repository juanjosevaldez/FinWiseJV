# 09 — Agent Console and Multi-Agent Development System

> **Zero-cost policy (2026-12-11):** the live Agent Console requires the paid Claude API, so it is **disabled by default** (`AGENT_CONSOLE_MODE=off`, roadmap track 4B). At $0, development agents work through Claude Code (the PO's existing plan) and GitHub pull requests, with the same approval rules. **PO decision (2026-12-12):** postponed until the core application is functional. This document is kept as the design for that later activation ([zero-cost-policy.md](zero-cost-policy.md)). Netlify Agent Runners are **not allowed** (they consume the shared credit pool).

> Phase 4. An **administrator-only** area inside the deployed app (`/admin`) for working with the development agents that are defined in `.claude/agents/`. It is completely separate from the public financial assistant and **has no access to user financial records**.

## 1. Goals
1. List every agent in `.claude/agents/` with its name, model, personality, responsibilities and capabilities.
2. Let the administrator chat with one agent, assign tasks and review recommendations.
3. Agents **propose** code changes as diffs. Nothing reaches the repository until the administrator **approves**.
4. After approval: create a branch and a pull request, run automated tests and security checks, have a human merge under protected-branch rules, and let Netlify redeploy production from `main`.

## 2. Agent definition format

Claude Code subagents are Markdown files with YAML frontmatter in `.claude/agents/` (✅ per code.claude.com/docs, "Subagents"). Documented fields include `name`, `description`, `tools` and `model`; the Markdown body is the agent's system prompt. ❓ Re-check the current field list before implementation; do not rely on undocumented keys being ignored safely.

🧭 To keep the files compatible with Claude Code, FinWise-specific metadata goes **inside the body** under fixed headings that the console parses:

```markdown
---
name: financial-analyst
description: Validates financial formulas, scoring methodology and educational accuracy. Use for any change under src/lib/finance or docs/03.
tools: Read, Grep, Glob
model: opus
---
## Personality
Careful, plain-spoken economist; cites sources; flags assumptions.
## Responsibilities
- Review and author formulas and test vectors ...
## Permissions
- May propose changes to: src/lib/finance/**, docs/03-*.md, src/features/education/content/**
- May not modify: security policies, RLS, workflows, env/config
## Deliverables
- Formula spec + test vectors; review notes on PRs
## Limitations
- No access to user data; no investment recommendations
```

The console reads the files **from the repository at build time** (bundled as JSON into the admin chunk) or **at runtime via the GitHub contents API** (always current). 🧭 Use runtime reads with a 5-minute cache.

## 3. Proposed agents

| Agent | Model (🧭) | Responsibilities | Allowed paths (propose only) | Explicitly forbidden | Deliverables |
|---|---|---|---|---|---|
| **Product Manager** | Opus | Roadmap, user stories, acceptance criteria, prioritization, KPI reviews | `docs/**`, `.github/ISSUE_TEMPLATE/**` | Code, config | PRDs, stories with acceptance criteria, release notes |
| **Financial Analyst & Economist** | Opus | Formulas, health score methodology, education accuracy, market-data interpretation | `src/lib/finance/**`, `docs/03-*`, `src/features/education/content/**` | Security, infra | Formula specs, test vectors, content reviews |
| **Frontend Developer** | Sonnet/Opus | React components, routing, i18n, PWA, charts | `src/**` (excl. `src/lib/finance/**` without Analyst review), `public/**`, `index.html` | Functions' secrets handling, workflows | Components, unit tests, screenshots |
| **Backend & Database Engineer** | Opus | Netlify Functions, Supabase schema, sync, API integrations | `netlify/functions/**` (excl. admin/auth), `supabase/migrations/**` (non-RLS) | RLS policies, auth config, env vars | Functions, migrations, integration tests |
| **AI & Data Analytics** | Opus | Assistant prompts, tool schemas, insight rules, evaluation sets | `src/features/assistant/**`, `netlify/functions/assistant*`, `evals/**` | Agent Console code, keys | Prompts, eval reports, cost reports |
| **UX/UI Designer** | Sonnet/Opus | Design system, accessibility, flows, copy tone | `src/components/**`, `src/styles/**`, `docs/11-*`, `src/lib/i18n/**` | Logic, data | Specs, tokens, a11y reviews |
| **Cybersecurity & Compliance** | Opus | Threat modeling, reviews, dependency audit, privacy | **Review-only** by default; may propose `docs/10-*`, `SECURITY.md` | Cannot self-approve its own changes to security config | Security review reports, risk register |
| **QA & Testing** | Sonnet/Opus | Test plans, unit/integration/e2e tests, a11y tests, regression | `tests/**`, `e2e/**`, `**/*.test.ts` | Production code (except test helpers) | Test suites, test reports |

**Global restrictions for all agents (enforced in code, not only in prompts):**
- **Protected paths that no agent proposal may touch:** `.github/workflows/**`, `netlify.toml` (security headers and redirects), `supabase/migrations/**` files containing `policy`/`grant`/`alter role`, `netlify/functions/admin*`, `netlify/functions/*auth*`, `src/features/admin/**`, `.claude/agents/**`, `CODEOWNERS`, `.env*`, `package.json` scripts/`dependencies` (dependency changes need separate human review), and any file matching secret patterns. Changes to these paths are made by a human directly, outside the console. *(PO decision 2026-12-12, roster I3: this protection applies to **console proposals**. In development PRs from Claude Code sessions, agents may author these paths with mandatory Sentinel review plus PO review via CODEOWNERS. The job model for multi-agent work inside the console, roster I8, is deferred to the console ADR.)*
- No access to Supabase user tables; the agent runtime has **no** Supabase service key for the `public` schema (only a restricted DB role for `admin.agent_*` tables).
- No network tools other than the GitHub read API scoped to the repository and documentation fetches from an allow-list.

## 4. Workflow

```mermaid
stateDiagram-v2
  [*] --> queued: Admin assigns task
  queued --> running: background fn starts
  running --> running: step loop (tool calls, file reads)
  running --> awaiting_review: proposal + diff ready
  running --> failed
  awaiting_review --> rejected: Admin rejects / requests changes
  awaiting_review --> approved: Admin approves (MFA re-check)
  rejected --> queued: revise
  approved --> pr_opened: branch + commit + PR via GitHub API
  pr_opened --> merged: CI green + human merge (branch protection)
  merged --> deployed: Netlify production deploy from main
  deployed --> [*]
```

1. **Task assignment.** The admin picks an agent, writes a task and optionally attaches context files. `POST /api/admin/jobs` creates an `admin.agent_jobs` row (status `queued`) and invokes `agent-job-background`.
2. **Agent run (background function, ≤ 15 min per invocation).** A tool-use loop with the Claude Messages API. Tools: `read_file`, `list_dir`, `search_code` (GitHub API, read-only, path allow-list), `propose_change` (records full new file contents for allowed paths only), `ask_admin` (pauses the job). The loop state is checkpointed to `agent_jobs.state` after each step.
3. **Long jobs.** If the job nears ~12 minutes, it checkpoints and re-invokes itself (a new background invocation with the job ID). There is a hard cap per job (e.g., 4 invocations and a $ budget). The UI **polls** `GET /api/admin/jobs/:id` every 3–5 s (or streams via a short-lived SSE endpoint ≤ 60 s that the client reconnects to).
4. **Review.** The console shows the explanation, the list of files and a **side-by-side diff** (computed server-side with a `diff` library against the current `main` blob SHAs), plus the risk flags from the server-side validator: protected path attempted, dependency change, size over limit, secrets detected by pattern scan.
5. **Approval.** The admin clicks *Approve* and must re-authenticate (TOTP step-up, `aal2`) if the session is older than 10 minutes. An audit entry is written.
6. **PR creation (approve function, server-side):**
   - `GET /repos/{owner}/{repo}/git/ref/heads/main` → base SHA
   - `POST /repos/{owner}/{repo}/git/refs` → `refs/heads/agent/<agent>/<job-short-id>`
   - Multi-file commit with the Git Database API: `POST git/blobs` → `POST git/trees` (base_tree) → `POST git/commits` → `PATCH git/refs/heads/<branch>`. (For single files: `PUT /repos/{owner}/{repo}/contents/{path}` with `branch`.)
   - `POST /repos/{owner}/{repo}/pulls` with `head`, `base: main`, `draft: true` optional, a body with the task, the agent, the job link and a checklist.
   - If the base moved: the server re-validates that the diff applies; otherwise the PR shows the conflict for human resolution.
7. **CI (GitHub Actions on `pull_request`):** typecheck, lint, unit tests (finance vectors), integration tests, Playwright e2e smoke, axe a11y, `npm audit --audit-level=high`, secret scan (e.g., gitleaks), CodeQL (free for public repositories; ❓ verify private-repo availability), a **protected-path check** (fail if the diff touches protected paths), bundle-size check. The Netlify Deploy Preview builds for visual review (0 credits).
8. **Merge:** only a human with write access merges, after required checks pass and the required review is given. Netlify deploys production from `main` (15 credits per production deploy; 🧭 batch merges on the Free plan).

## 5. GitHub access model

**Option A (MVP): fine-grained personal access token** (✅ docs.github.com: fine-grained PATs can be limited to selected repositories, have granular permissions and support expiration):
- Repository access: **only `juanjosevaldez/FinWiseJV`**.
- Permissions: **Contents: Read & write**, **Pull requests: Read & write**, **Metadata: Read** (mandatory), **Commit statuses / Checks: Read**. **Do NOT grant: Workflows, Administration, Secrets, Environments, Actions write, Webhooks.** Without the *Workflows* permission, the token cannot create or modify `.github/workflows/*` files.
- Expiration ≤ 90 days; rotation documented; stored as the secret env var `GITHUB_AGENT_TOKEN`, readable only by the agent functions.
- ⚠️ A PAT acts **as the user**. If the user is a repository admin, it could bypass branch protection unless the rules disallow bypass. Hence Option B.

**Option B (recommended before broad use): a GitHub App** installed only on this repository, with the same minimal permissions. It uses short-lived installation tokens and has its own bot identity (PRs are clearly authored by the app), and it can be excluded from bypass lists.

**Branch protection / rulesets on `main` (🧭, configured by a human):**
- Require a pull request before merging; require ≥ 1 approving review from CODEOWNERS; dismiss stale approvals on new commits.
- Require status checks: `ci/test`, `ci/security`, `ci/protected-paths`, `ci/a11y`, Netlify deploy preview.
- Block force pushes and deletions; require linear history (optional); **do not allow bypass** (including administrators) for the agent identity.
- CODEOWNERS: `/.github/`, `/supabase/`, `/netlify/functions/admin*`, `/src/features/admin/`, `/.claude/` → owner only.
- ✅ At research time, `main` in this repository had **no branch protection** (GitHub API returned "Branch not protected"). This must be configured before Phase 4.

## 6. Security of the Console
- Route `/admin` and `/api/admin/*`: JWT verification **plus** membership in `admin.admin_users` **plus** MFA assurance level `aal2` (Supabase TOTP). Fail closed.
- Separate Claude API key/workspace with its own spend limit. Use a **separate Supabase DB role** for agent tables only.
- **Prompt-injection defenses:** repository content, issues and web pages are untrusted data. The system prompt tells the agent this; the tool layer enforces the path allow-list, file size caps and a deny list; agents cannot call write tools that touch GitHub, because only the approve endpoint (human-triggered) writes. Diff validation runs again server-side at approval time.
- No secrets in prompts or proposals; a secret scan runs on every proposal and blocks it on a match.
- Audit log for every action: login, task created, approved, rejected, PR created.
- Rate and cost caps: max concurrent jobs = 1–2 (🧭, to control cost and credit use), max $ per job, max jobs/day.
- The console's code is lazy-loaded and excluded from the service worker precache; non-admins never download it (🧭 serve it behind an auth check, or accept that the code is public but the endpoints are protected; the endpoints are the real boundary).

## 7. Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| **Self-hosted loop on Netlify background functions** (🧭 MVP) | Full control, cheap, everything in one place | 15-min invocation limit → checkpointing; we maintain the loop |
| **Anthropic Managed Agents** (beta; Anthropic hosts the agent loop and a per-session sandbox) | No harness to maintain; long-running sessions; could run tests in its sandbox | Beta; bills session runtime on top of tokens; repository access must be scoped carefully; another vendor surface to secure |
| **Claude Code in GitHub Actions** (triggered by issues/labels) | Runs in CI with repository access; produces PRs natively | Less interactive; workflow permissions must be tightly scoped |
| **Netlify Agent Runners** (included on all Netlify plans; consumes compute + AI-inference credits) | Built into the dashboard | Uses the shared credit pool (risk of pausing the site on Free); not integrated with our agent definitions |

❓ Decide in Phase 4 after a spike. The approval workflow, protected paths and branch rules are the same for all options.

## 8. Acceptance criteria (summary; full list in [12](12-testing-and-accessibility.md))
- A non-admin user receives 403 on every `/api/admin/*` endpoint (tested).
- An admin without TOTP cannot approve.
- A proposal touching a protected path is blocked before review and again in CI.
- No GitHub write call is possible without an `approved` job row created by an admin action.
- The agent runtime cannot query `public.*` tables (tested with the DB role).

## Unresolved decisions
- ✔ Decided 2026-12-12 (PO decision D7): a **fine-grained personal access token, created only when necessary and restricted to this repository**; no GitHub App planned. The console itself is **postponed until the core application is functional** (D6).
- ❓ Self-hosted loop vs Managed Agents vs Claude Code Actions.
- ❓ Whether agent definitions are editable from the console (proposed: no; they are a protected path).

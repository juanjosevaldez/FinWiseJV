# Security Prerequisites Guide (P1–P12)

> Step-by-step instructions for the **product owner / repository admin** to complete prerequisites P1–P12 from [expert-roster.md §2.2](expert-roster.md) **before any agent writes application code**.
>
> These are human tasks. Per governance G1–G3, agents may draft files, but they must not change repository settings, rulesets or account security.
>
> GitHub, Netlify, Supabase and Anthropic rename menu items from time to time. If a label below doesn't match exactly, look for the nearest equivalent. Repository facts were ✅ verified on 2026-12-11; UI paths are 🧭 best-known locations.

## Recommended order

| Step | Prerequisites | Time | Why in this order |
|---|---|---|---|
| 1 | P9 (account 2FA) | 15 min | Protect the accounts before anything else |
| 2 | P12, P6, P7 + private vulnerability reporting | 10 min | Pure settings, no dependencies |
| 3 | P11 (license and visibility decision) | decision | Affects what you commit next |
| 4 | P4, P3, P8 (`.gitignore`, `SECURITY.md`, `CODEOWNERS`, `.claude/settings.json`) | 20 min | These files must exist on `main` before the ruleset forces every change through PRs |
| 5 | P2 (approval model) | decision + 10 min test | Decides how P1 is configured |
| 6 | P1 (ruleset on `main`) | 10 min | Locks `main`; from now on **every** change, including yours, goes through a PR |
| 7 | P9 (Claude account 2FA; no API keys under the zero-cost policy), P10 (environment hygiene) | 10 min | Needed before agents run |
| 8 | P5 (baseline CI) | with the project scaffold | CI needs `package.json`; then add the checks to the ruleset |

---

## Step 1 — Two-factor authentication on every account (P9, part 1)

Turn on 2FA (an authenticator app or passkey, not SMS where avoidable) for:

- [ ] **GitHub:** profile picture → **Settings → Password and authentication → Two-factor authentication**. Save the recovery codes offline.
- [ ] **Netlify:** **User settings → Security** (two-factor authentication).
- [ ] **Supabase:** **Account → Security** (multi-factor authentication).
- [ ] **Anthropic Console** (platform.claude.com): account security settings. Prefer SSO or passkey if offered.
- [ ] **Email account** used for all of the above: it is the recovery path for everything.

## Step 2 — Repository settings (P12, P6, P7)

In GitHub: **`juanjosevaldez/FinWiseJV` → Settings**.

**P12 — Delete branches after merge**
- [ ] **General → Pull Requests →** check **Automatically delete head branches**.
- [ ] Optional (same section): allow only **Squash merging** for a clean history.

**P6 — Dependabot and vulnerability reporting**
- [ ] **Advanced Security** (older UI: *Code security and analysis*) → **Dependabot alerts: Enable**.
- [ ] **Dependabot security updates: Enable** (✅ currently disabled).
- [ ] **Private vulnerability reporting: Enable.** It gives researchers a private channel; `SECURITY.md` below links to it.
- [ ] Optional: **Secret scanning → Non-provider patterns** and **Validity checks: Enable**. Secret scanning and push protection are ✅ already enabled.
- [ ] **CodeQL:** leave it for now; enable **Code scanning → default setup** once the code scaffold exists (Step 8).

**P7 — GitHub Actions safety**
- [ ] **Actions → General → Actions permissions:** choose *Allow juanjosevaldez, and select non-juanjosevaldez, actions and reusable workflows*, with **Allow actions created by GitHub** and **Allow actions by Marketplace verified creators** checked. (A simpler alternative is "Allow all actions" with SHA-pinning enforced in review.)
- [ ] **Fork pull request workflows from outside collaborators:** **Require approval for all external contributors** (the repository is public, so anyone can open a PR).
- [ ] **Workflow permissions:** **Read repository contents and packages permissions**.
- [ ] **Uncheck** **Allow GitHub Actions to create and approve pull requests**.
- [ ] While you are here, check the items the audit couldn't read: **Collaborators** (only people you expect), **Webhooks** (none expected), **Environments** (none expected), **Deploy keys** (none expected).

## Step 3 — License and visibility (P11)

The repository is ✅ **public** with **no license**, which legally means "all rights reserved": people can read the code but have no right to reuse it.

Decide:
- **Keep public and all rights reserved:** do nothing. Transparency without granting reuse.
- **Open source:** **Add file → Create new file**, name it `LICENSE`, then **Choose a license template** (e.g., MIT or Apache-2.0; Apache-2.0 adds an explicit patent grant). ❓ Get advice if unsure.
- **Make private:** **Settings → General → Danger Zone → Change visibility.** Trade-offs: GitHub Actions minutes become limited, some security features (code scanning, some ruleset options) may require a paid plan for private repositories, and secret scanning push protection availability may change. ❓ Verify on github.com/pricing before switching.

Either way, everything in the repository (docs, agent prompts, workflows) should be written assuming it is public.

## Step 4 — Commit the baseline files (P4, P3, P8)

Add these four files in **one commit or PR to `main`** while `main` is still unprotected (or afterwards via a PR). You can create them in the GitHub web UI (**Add file → Create new file**) or ask me to draft them as a PR for your review.

### 4a. `.gitignore` (P4)

```gitignore
# Secrets — never commit
.env
.env.*
!.env.example
*.pem
*.key
supabase/.temp/
supabase/.branches/

# Dependencies and builds
node_modules/
dist/
build/
coverage/
.vite/

# Netlify and tooling
.netlify/
playwright-report/
test-results/
blob-report/

# Claude Code personal settings
.claude/settings.local.json

# OS / editor
.DS_Store
Thumbs.db
.vscode/*
!.vscode/extensions.json
.idea/
```

### 4b. `SECURITY.md` (P4)

```markdown
# Security Policy

FinWise is a personal finance education app. We take the security of users' data seriously.

## Reporting a vulnerability

Please **do not open a public issue**. Report vulnerabilities privately through
GitHub: **Security → Report a vulnerability** on this repository
(private vulnerability reporting).

Include steps to reproduce, the affected URL or file, and the impact.
We aim to acknowledge reports within 5 business days.

## Scope

- The FinWise web app and its Netlify Functions
- The Supabase database policies (Row Level Security)
- The administrator Agent Console

Out of scope: denial-of-service testing, social engineering, and third-party services
(Netlify, Supabase, Anthropic, data providers) — report those to the vendor.

## Safe harbor

We will not pursue action against good-faith research that respects user privacy,
avoids data destruction, and gives us reasonable time to fix issues.
```
❓ Adjust the response time and safe-harbor wording to what you can commit to.

### 4c. `.github/CODEOWNERS` (P3)

```text
# Default: the product owner reviews everything
*                                   @juanjosevaldez

# Sensitive paths (see docs/expert-roster.md §4 and docs/09-agent-console.md §3)
/.github/                           @juanjosevaldez
/.claude/                           @juanjosevaldez
/supabase/                          @juanjosevaldez
/netlify.toml                       @juanjosevaldez
/netlify/functions/admin*           @juanjosevaldez
/netlify/functions/agent-job*       @juanjosevaldez
/netlify/functions/account-*        @juanjosevaldez
/src/features/admin/                @juanjosevaldez
/src/lib/finance/                   @juanjosevaldez
/docs/10-security-and-compliance.md @juanjosevaldez
/SECURITY.md                        @juanjosevaldez
```
With a single human owner, the default line already covers everything. The explicit lines document intent and make it easy to add a second reviewer later. CODEOWNERS only takes effect when the ruleset requires Code Owner review (Step 6).

### 4d. `.claude/settings.json` (P8)

Project-level Claude Code permission rules that apply to every agent working in this repository. **Source of truth: the file in PR #1** (updated 2026-12-12 to close gaps found while reconciling it with the agent team); the copy below mirrors it. The syntax was ✅ verified against code.claude.com/docs/en/permissions on 2026-12-11: rules are evaluated **deny → ask → allow**, `Bash(cmd *)` matches a command prefix, and `Read`/`Edit` rules use gitignore-style paths, where `/path` is relative to the project root.

```json
{
  "permissions": {
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./**/.env)",
      "Read(./**/.env.*)",
      "Read(./**/*.pem)",
      "Read(./**/*.key)",
      "Read(./**/*.p12)",
      "Read(./**/*.pfx)",
      "Edit(/.claude/settings.json)",
      "Edit(/.github/CODEOWNERS)",
      "Edit(/SECURITY.md)",
      "Edit(/.claude/settings.local.json)",
      "Edit(/.claude/hooks/**)",
      "Bash(git push * main)",
      "Bash(git push * HEAD:main)",
      "Bash(git push --force *)",
      "Bash(git push -f *)",
      "Bash(netlify deploy *)",
      "Bash(netlify env *)",
      "Bash(netlify link *)",
      "Bash(npx netlify *)",
      "Bash(supabase db push *)",
      "Bash(supabase link *)",
      "Bash(npx supabase *)",
      "Bash(gh secret *)",
      "Bash(gh variable *)",
      "Bash(gh repo edit *)",
      "Bash(gh repo delete *)",
      "Bash(gh api * rulesets*)",
      "Bash(gh api * protection*)",
      "Bash(git push *:main)",
      "Bash(git push *refs/heads/main)",
      "Bash(git push * +main)",
      "Bash(git push * --force*)",
      "Bash(git push * -f)",
      "Bash(git push * -f *)",
      "Bash(git push *--mirror*)",
      "Bash(netlify deploy*)",
      "Bash(netlify env*)",
      "Bash(netlify sites*)",
      "Bash(netlify login*)",
      "Bash(netlify switch*)",
      "Bash(netlify init*)",
      "Bash(netlify api *)",
      "Bash(netlify blobs*)",
      "Bash(supabase login*)",
      "Bash(supabase secrets*)",
      "Bash(supabase projects*)",
      "Bash(supabase orgs*)",
      "Bash(supabase branches*)",
      "Bash(supabase functions deploy*)",
      "Bash(supabase * --linked*)",
      "Bash(supabase * --db-url*)",
      "Bash(supabase * --project-ref*)",
      "Bash(gh pr merge*)",
      "Bash(gh repo create*)",
      "Bash(gh repo rename*)",
      "Bash(gh repo archive*)",
      "Bash(gh release*)",
      "Bash(gh ruleset*)",
      "Bash(gh auth token*)",
      "Bash(npm publish*)",
      "Bash(pnpm publish*)",
      "Bash(yarn publish*)",
      "Bash(printenv*)",
      "Agent(general-purpose)",
      "Agent(claude)",
      "Agent(statusline-setup)",
      "Agent(agent-console-engineer)"
    ]
  }
}
```

Important limits (✅ from the same docs page):
- Deny rules are a **speed bump, not the security boundary.** The docs show that `Bash(git push *)` does not match variants such as `git -C . push origin main` or a command run inside `sh -c`. **The real controls are the GitHub ruleset (P1), credentials that agents don't have (P10) and CI.**
- Deny rules on `.github/workflows/**`, `netlify.toml`, `supabase/migrations/**` and the admin paths are **not** included yet. Whether agents may author those files is open decision **I3** in the roster. Add `Edit(...)` denies there if you choose "human-authored only".
- Because Edit to `.claude/settings.json` is denied, you change this file yourself (or approve an exception).
- PR #3 adds a `hooks` block to this file (approved by the PO on 2026-12-12). It runs `.claude/hooks/team-guard.sh` before every Bash and file edit and applies each agent's guards by agent name ([agents/execution-modes.md §4](agents/execution-modes.md)).
- `Agent(general-purpose)`, `Agent(claude)` and `Agent(statusline-setup)` are denied because those built-in agents run without the team's guard hooks; `Agent(agent-console-engineer)` is denied while Cortex is dormant. Remove a line only by your own decision.
- `npx supabase *` and `npx netlify *` are denied. Agents run the local CLIs by name (`supabase start`, `netlify dev`) after you install them, or through reviewed `npm run` scripts.
- ✅ **Verified 2026-12-12 in a fresh cloud session** started on the PR #3 branch (Claude Code 2.1.346, auto mode): every Bash and Edit deny rule tested blocked; the guard hooks blocked a `qa-engineer` push and out-of-path write and an `orchestrator` write to `src/main.tsx`. The `general-purpose` agent was refused, but by the auto-mode classifier, so that deny rule itself was not demonstrated. The earlier failures happened only in a session that had started **before** `.claude/settings.json` existed: settings and hooks added mid-session are not reliably enforced. Start agent sessions fresh on a branch that already contains these files ([agents/execution-modes.md §5](agents/execution-modes.md)).

## Step 5 — Decide the approval model (P2)

GitHub does not let the author of a pull request approve it. With a single human (you), what matters is **which identity opens the agents' PRs**.

**Quick test (10 min):** let an agent session open a small PR (e.g., the Step 4 files). On GitHub, open the PR and look at the author.
- If the author is **you** (`juanjosevaldez`): you **cannot** approve it. Choose **Option B** for now.
- If the author is a **bot/app identity**: you can approve it. **Option A** works.

| | Option A — bot identity + required approval (recommended long-term) | Option B — checks + PO merge (works today) |
|---|---|---|
| Ruleset: required approvals | 1 | 0 |
| Require review from Code Owners | ✅ | ❌ (needs an approval to work) |
| Required status checks | ✅ | ✅ |
| Who merges | You, after approving | You; **your merge is the approval** |
| Needs | A GitHub App installed only on this repo (Contents R/W, Pull requests R/W, Metadata R, Checks R, Commit statuses R; **no** Workflows, Administration, Secrets) — as planned in [09 §5 Option B](09-agent-console.md) | Nothing extra |
| Risk | Low | The process relies on you not merging un-reviewed PRs, and on CI |

**Decision (2026-12-12): Option B.** PO decision D7 rules out a GitHub App (a fine-grained personal access token is used only when necessary), and PRs opened from Claude Code sessions are authored by your account, so you cannot approve them. Option A stays documented for reference only.

### What GitHub Free offers this repository

✅ Verified 2026-12-12 against docs.github.com and the repository's own settings API. The repository is **public**, owned by a personal account on **GitHub Free**. Nothing below needs a paid plan; do not upgrade.

| Protection | Available on Free (public repo)? | Current state | Use it / free alternative |
|---|---|---|---|
| Branch rulesets (PR required, block force push, restrict deletion, linear history, required checks) | ✅ Yes | ❌ No ruleset; `main` unprotected | **Use it** (Step 6) |
| Classic branch protection rules | ✅ Yes | Not set | Not needed; rulesets replace them |
| Required approving reviews | ✅ Yes | — | Set **0**: you author the PRs and can't approve your own. **Alternative:** your manual review and merge is the approval (Option B) |
| Require review from Code Owners | ✅ Yes, but it needs an approval | — | **Off** (needs an approver other than the author). **Alternative:** CODEOWNERS still auto-requests your review; you review every PR before merging |
| CODEOWNERS file | ✅ Yes | In PR #1 | Use it |
| Push rulesets (block paths, extensions, file sizes on every push) | ❌ No: GitHub Team, private/internal repositories only | — | **Alternative:** CODEOWNERS + your review + the CI `protected-paths` check (Step 8) + the Claude Code deny rules |
| Secret scanning and push protection | ✅ Yes | ✅ Enabled | Keep |
| Non-provider patterns, validity checks | ✅ Free for public repositories (🧭 per docs at research time) | Disabled | Optional (Step 2) |
| Dependabot alerts and security updates | ✅ Yes | Security updates disabled; alerts ❓ (not readable from this session) | Enable (Step 2) |
| Private vulnerability reporting | ✅ Yes (public repositories) | ❌ **Disabled**, but `SECURITY.md` (PR #1) tells reporters to use it | **Enable before merging PR #1** (Step 2) |
| Code scanning (CodeQL default setup) | ✅ Free for public repositories | Not configured | Enable with the scaffold (Step 8) |
| GitHub Actions minutes | ✅ Free for public repositories on standard runners | — | Keep workflows on standard runners |

## Step 6 — Protect `main` with a ruleset (P1)

**Settings → Rules → Rulesets → New ruleset → New branch ruleset**

- [ ] **Ruleset name:** `protect-main`
- [ ] **Enforcement status:** **Active**
- [ ] **Bypass list:** **leave empty.** This means you too must use pull requests. If you want an emergency escape hatch, add only **Repository admin** with *"For pull requests only"*, never a bot, app or agent identity.
- [ ] **Target branches → Add target → Include default branch**
- [ ] **Restrict deletions** ✅
- [ ] **Block force pushes** ✅
- [ ] **Require linear history** ✅ (optional; pairs with squash merging)
- [ ] **Require a pull request before merging** ✅
  - Required approvals: **0** (Option B, decided 2026-12-12)
  - **Dismiss stale pull request approvals when new commits are pushed** ✅
  - **Require review from Code Owners** ✅ (Option A only)
  - **Require approval of the most recent reviewable push** ✅ (Option A only)
  - **Require conversation resolution before merging** ✅
- [ ] **Require status checks to pass:** leave **off for now**. Turn it on in Step 8 when CI exists, otherwise there is nothing to select.
- [ ] **Create.**

Verify: run `git push origin main` with a trivial change from your machine. It should be **rejected**. After this, direct pushes to `main` (including the doc pushes made in earlier sessions) are no longer possible; all changes arrive by PR.

## Step 7 — AI accounts and environment hygiene (P9 part 2, P10)

**Claude account (P9) — zero-cost update (2026-12-11)**
- [ ] Turn on 2FA for the Claude account used with Claude Code.
- [ ] **Do not create Anthropic API workspaces or keys.** Under the [zero-cost policy](zero-cost-policy.md), development agents use your existing Claude Code plan, and the in-app assistant and Agent Console that would need the API are disabled by default.
- [ ] Don't put an API key into Claude Code (it would switch to per-token billing), and keep any paid "extra usage" option on your plan **off** (🧭 check your plan settings).
- [ ] *Only if you later amend the policy:* create separate workspaces per surface with monthly spend limits, and store keys only in Netlify environment variables marked **secret**.

**Environment hygiene (P10)**
- [ ] **No production secrets in development environments.** Don't add the Supabase service-role key, production Anthropic keys, a Netlify token or a GitHub admin token to Claude Code cloud environment variables or local `.env` files used by agents.
- [ ] Agents develop against **local Supabase** (`supabase start`) with **fictional seed data** only.
- [ ] When the production Supabase project is created, enable **MFA** on the account and keep the service-role key only in Netlify's secret env vars.
- [ ] Netlify: connect the site via the Git integration (production branch `main`, Deploy Previews on PRs); **do not** create a Netlify personal access token for agents; keep **auto-recharge off** ([13](13-cost-analysis.md)).

## Step 8 — Baseline CI, then required checks (P5)

CI needs a `package.json`, so it arrives with the **project scaffold PR** (Phase 0), authored by Launch with Verity and Sentinel. It must include at least:

- `typecheck`, `lint`, `test` (unit, including the finance test vectors once they exist)
- `secret-scan` (gitleaks) and `npm audit --audit-level=high`
- `protected-paths` (fails if a PR touches paths that the roster reserves for the PO without the agreed review)
- Workflow hygiene: `on: pull_request` (**never** `pull_request_target`), top-level `permissions: contents: read`, third-party actions **pinned to full commit SHAs**

Then:
- [ ] Merge the scaffold PR.
- [ ] Edit the `protect-main` ruleset → **Require status checks to pass** ✅ → add `typecheck`, `lint`, `test`, `secret-scan`, `protected-paths` (and later `a11y`, `e2e-smoke`, the Netlify Deploy Preview check) → **Require branches to be up to date before merging** ✅.
- [ ] **Advanced Security → Code scanning → CodeQL default setup: Enable** (free for public repositories).

## Completion checklist

| ID | Prerequisite | Done |
|---|---|---|
| P1 | Ruleset `protect-main` active, no agent bypass | ☐ |
| P2 | Approval model chosen (A or B) and tested | ☐ |
| P3 | `.github/CODEOWNERS` on `main` | ☐ |
| P4 | `.gitignore` and `SECURITY.md` on `main` | ☐ |
| P5 | Baseline CI merged and required in the ruleset | ☐ (with scaffold) |
| P6 | Dependabot alerts + security updates; private vulnerability reporting | ☐ |
| P7 | Actions: read-only token, no PR approvals by Actions, fork approval | ☐ |
| P8 | `.claude/settings.json` deny rules on `main` | ☐ |
| P9 | 2FA everywhere; no Anthropic API keys or extra usage (zero-cost policy) | ☐ |
| P10 | No production secrets or data in dev environments | ☐ |
| P11 | License/visibility decision recorded | ☐ |
| P12 | Auto-delete head branches | ☐ |

When P1–P4 and P6–P12 are done, Forge can start drafting the agent definitions. P5 completes with the scaffold.

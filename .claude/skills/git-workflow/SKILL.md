---
name: git-workflow
description: FinWise branch, commit and pull request workflow, mandatory reviewers, handoff notes and GitHub token rules. Use when preparing a change for review, writing a PR description, or deciding who must review a change.
metadata:
  owner: orchestrator
  covers: "Git workflow and PR hygiene; GitHub REST API, tokens and repository security"
---

# Git workflow and PR hygiene (owner: Atlas; GitHub token rules: Sentinel)

Sources: `docs/expert-roster.md` §7.3–7.5 (delegation, rules, mandatory reviewers), governance G1, G9, G10.

## Flow
Branch → small focused commits → PR → mandatory reviews → green CI → **PO merges** → Netlify deploys `main` on the release train.
- Agents never push, merge, deploy or change repository settings (the bash guard blocks it). The main session prepares branches and PRs; only the PO merges.
- One topic per PR; ≤ ~400 changed lines where possible; no unrelated formatting changes.
- Branch names: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `test/…`.
- Commits: Conventional Commits (`feat(budget): add over-limit warning`), imperative, explain why in the body.

## PR description template
```
## What and why
## Owner / reviewers   (owner agent; mandatory reviewers from roster §7.5)
## Checks              (tests, axe, Lighthouse, bundle size, zero-cost check result)
## Risks and rollback
## Docs updated / ADR  (links)
```

## Mandatory reviewers (summary of roster §7.5)
Finance math → Keynes + Verity · RLS migrations/auth/account functions → Sentinel + Vault + Verity + **PO** · Service worker/caching → Pulse + Sentinel · UI → Sable/Wren + Verity · Data sources → Nexus + Sentinel · Workflows/netlify.toml → Launch + Sentinel + PO · Agents/skills/settings → Forge + Sentinel + **PO** · New dependency/service → Blueprint + Sentinel (+ PO).

## GitHub tokens
No token is created now. A **fine-grained personal access token** is created by the PO **only when a feature needs it**, restricted to `juanjosevaldez/FinWiseJV`, with the minimum permissions and an expiry, stored only as a Netlify secret. Never a classic token; never in Git, chat or logs.

## Handoff note (end of every agent task)
```
Done: … | Files: … | Tests: … | Open questions: … | Next: [agent] should …
```

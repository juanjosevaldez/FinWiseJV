---
name: agent-design
description: How to write, review and improve FinWise Claude Code subagents and skills - frontmatter fields, least-privilege tools, path and command guard hooks, skill preloading, prompts and evaluation. Use when creating or changing anything in .claude/agents or .claude/skills.
user-invocable: false
metadata:
  owner: meta-agent
  covers: "agent design and multi-agent collaboration; prompt engineering; Claude agent loops (Agent Console, dormant)"
---

# Agent and skill design (owner: Forge)

Sources: `docs/expert-roster.md`, `docs/zero-cost-policy.md` §8, official docs code.claude.com/docs/en/sub-agents and /skills (✅ read 2026-12-12, Claude Code 2.1.346).

## Subagent file (`.claude/agents/[identifier].md`)
- Frontmatter starts on line 1. Required: `name` (lowercase-hyphen identifier from roster §3.2), `description` (one or two sentences: when to delegate). Keep descriptions short - all descriptions share a 15,000-token budget.
- `tools`: explicit allowlist (least privilege). Only Atlas lists `Agent`. Reviewers and designers get no `Bash`.
- `model`: full ID (`claude-sonnet-5-5` default; `claude-opus-5-5` only for finance math, RLS/security, architecture; `claude-haiku-5-5` for bulk). Never Fable. `effort`: `medium` unless the roster says `high`.
- `skills`: preload ≤ 4 relevant skills - their **full text** is injected at every start, so each one costs tokens.
- `hooks`: every agent with `Edit`/`Write` uses `.claude/hooks/path-guard.sh` with its path allow-list from roster §4; every agent with `Bash` uses `.claude/hooks/bash-guard.sh`. Hooks run only after the PO accepts the workspace trust dialog.
- Body sections: Persona · Mission · Responsibilities · Expertise · Communication style · Tools and permissions · Quality standards · Restrictions · Handoffs · Decision authority · Success criteria. Point to docs instead of copying them.

## Skill file (`.claude/skills/[name]/SKILL.md`)
- `description` first states what and when (≤ ~300 characters; listing budget is small). `user-invocable: false` for background knowledge.
- **No `allowed-tools`** (it would pre-approve tools and widen permissions).
- Concise, imperative, checklists; one owner in `metadata.owner`.

## Governance
- Forge proposes; the PO approves every agent or skill change through a PR (CODEOWNERS on `.claude/`). Forge cannot widen its own or anyone's permissions independently; permission changes also need Sentinel's review.
- Settings (`.claude/settings*.json`) and hooks are PO-owned; Forge drafts changes as text in the PR description.

## Evaluate
For each changed agent: 3–5 realistic prompts (one should-delegate, one should-not, one boundary case, one blocked path or command). Check: delegated correctly, stayed in its paths, used its skills, short handoff, no paid service. Record results in the PR.

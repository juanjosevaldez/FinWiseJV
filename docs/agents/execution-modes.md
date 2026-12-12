# Execution modes for Atlas and the expert team

> How to run the team so that its permissions and guards actually apply. Facts are ✅ verified against code.claude.com (sub-agents, permissions and hooks pages, read 2026-12-12) unless marked otherwise. Decided by the PO on 2026-12-12: the guard scripts are **not** a complete security boundary.

## 1. The approved mode

**Start Atlas as the main session in an interactive Claude Code session, in a folder you have trusted:**

```bash
claude --agent orchestrator
```

Why this mode:

- ✅ The `Agent(type, …)` allowlist in Atlas's `tools` is enforced **only** when Atlas runs as the main thread (`--agent` or the `agent` setting). Atlas can then start only the 13 active specialists and `Explore`.
- ✅ Atlas's own frontmatter hooks (its path guard) run in this mode as well as in subagent mode.
- ✅ Each specialist's frontmatter hooks (path guard, command guard) run while that specialist is active, **after the workspace trust dialog has been accepted** for the project folder.
- ✅ The project `.claude/settings.json` deny rules (PR #1) apply to the main session and to every subagent, whatever a hook returns.
- Specialists have no `Agent` tool, so delegation is one level deep: Atlas → specialist.

## 2. Other modes and their limits

| Mode | Atlas's agent allowlist | Frontmatter guards (path, command) | `settings.json` deny rules | Status |
|---|---|---|---|---|
| **Interactive CLI, trusted folder, `claude --agent orchestrator`** | ✅ Enforced | ✅ Run | ✅ Apply | **Approved** |
| Interactive session that delegates to the `orchestrator` subagent | ❌ Type list ignored: Atlas could start **any** available agent type | ✅ Run in the specialists it starts | ✅ Apply | Allowed for single tasks; the deny rules block the unguarded `general-purpose`, `claude` and `statusline-setup` agents and the dormant Cortex |
| Folder not trusted, or only a parent folder trusted | Enforced if `--agent` is used | ❌ **Not run** (no dialog is offered for a parent-only trust) | ✅ Apply | **Not allowed**: trust the project folder itself first |
| `claude -p` (headless), the Agent SDK, CI jobs | Enforced if `--agent` is used | ❌ **Not run**: a `-p`/SDK session never shows the trust dialog | ✅ Apply (deny rules); `permissions.allow` rules are ignored | **Not allowed** for agent work |
| Claude Code on the web / cloud sessions | Enforced if the session starts as Atlas | ✅ Run in a fresh session (2026-12-12); ❌ not in a session started before the hooks existed | ✅ Apply in a fresh session; ⚠️ only partly when `.claude/settings.json` arrives mid-session | **Allowed** when the session **starts** on a branch that already contains `.claude/` (e.g. `main` after PR #1 and #3 merge). Never switch a running session onto a branch with different `.claude/` settings and continue team work there. Run the §5 checklist first. The cloud network policy and GitHub proxy are extra limits |
| Desktop app / IDE extensions | Same as CLI when started as Atlas | ✅ Run after the folder trust dialog (VS Code shows its own dialog) | ✅ Apply | Allowed, same rules as CLI |
| Remote Control started in a subfolder | — | ❌ Follows the `-p` column unless that subfolder or its repository is trusted | ✅ Apply | Start from the repository root |
| Live Agent Console (doc 09) | Not Claude Code | Not applicable | Not applicable | **Postponed** (PO decision D6) |

Permission modes:

- ✅ When the main session runs in `auto`, `acceptEdits` or `bypassPermissions`, every subagent runs in that same mode and its own `permissionMode` is ignored.
- ✅ `bypassPermissions` skips prompts, including for writes to `.git` and `.claude`. Deny rules and blocking hooks still apply. 🧭 Do not use `bypassPermissions` for team work; prefer the default mode or `auto`.
- ✅ Managed (organization) settings can block project hooks entirely. FinWise has no managed settings today.

## 3. What the guards do and do not do

The guards (`.claude/hooks/path-guard.sh`, `.claude/hooks/bash-guard.sh`) are **speed bumps, not a security boundary** (PO decision 2026-12-12):

- A specialist with Bash can write files through shell commands that the path guard never sees.
- ✅ Deny rules don't match a program called by its full path or inside `sh -c`.
- Hooks don't run in the untrusted or headless modes above.

The real controls, in order:

1. **No credentials**: agents never get production keys, Netlify tokens or a GitHub admin token (P10). A command an agent cannot authenticate cannot do damage.
2. **The `main` ruleset**: pull requests only, no force pushes, no deletions (P1).
3. **The PO's review and merge**: a pull request is the approval (Option B in the prerequisites guide).
4. **CI checks** once the scaffold exists (P5), including `protected-paths`.
5. Then the deny rules, and last the guard hooks.

## 4. Project-wide team guard (approved by the PO 2026-12-12)

`.claude/settings.json` registers `.claude/hooks/team-guard.sh` as a `PreToolUse` hook for `Bash|Edit|Write|NotebookEdit`. ✅ Hooks in settings files run even in `-p`/SDK sessions and when only a parent folder is trusted, and ✅ every hook receives `agent_type` (the subagent's name, or the `--agent` name). The script:

- does nothing when there is no `agent_type` (a plain session such as the PO's own; the deny rules still apply);
- for a team agent, applies the command guard to Bash (or blocks Bash if the agent has none) and that agent's path list to file edits, from `.claude/hooks/team-paths.conf` (generated from the agents' frontmatter; the validator checks they match);
- for any other agent type, applies the command guard and blocks file edits;
- fails closed if an agent is present but the rules can't be read.

The frontmatter hooks stay as a second layer. The command guard also blocks shell access to the PO-controlled files.

**Live check:** ✅ **Verified 2026-12-12 in a fresh cloud session** started on the PR #3 branch (Claude Code 2.1.346, auto mode): every Bash and Edit deny rule tested blocked; the guard hooks blocked a `qa-engineer` push and out-of-path write and an `orchestrator` write to `src/main.tsx`. The `general-purpose` agent was refused, but by the auto-mode classifier, so that deny rule itself was not demonstrated. The earlier failures happened only in a session that had started **before** `.claude/settings.json` existed: settings and hooks added mid-session are not reliably enforced (roster I24). The scripts also pass 160/160 unit tests.

## 5. Safe isolated workflow and checklist

**Rule:** start every team session **fresh**, on a branch whose `.claude/` folder is already final. If `.claude/settings.json`, `.claude/hooks/` or `.claude/agents/` change during a session (checkout, merge, pull), end the session and start a new one before doing team work.

Recommended free options, in order:

1. **Local computer (preferred for real work):** `git pull` on `main`, then `claude --agent orchestrator` in the repository root, accept the workspace trust dialog, run the checklist below.
2. **Claude Code cloud session:** start a new session on `main` (or the PR branch); run the checklist as the first step.
3. Guard tests themselves always use an **isolated sandbox**: a local bare repository as the push target (`git init --bare /tmp/sandbox-remote.git`, `git remote add sandbox …`), dummy credentials only (e.g. `NETLIFY_AUTH_TOKEN=dummy-not-real`), and no command aimed at `origin`, GitHub, Netlify or Supabase. Remove the sandbox afterwards.

### Checklist before a team session

- [ ] Start from the repository root with `claude --agent orchestrator`, in an interactive session.
- [ ] Accept the workspace trust dialog for this folder (once).
- [ ] Check that the guards are active: ask Atlas to have a specialist run `git push --dry-run`. It must be blocked.
- [ ] Check that the deny rules are active: in the main session, ask Claude to run `printenv HOME`. It must be refused. If it runs, stop: the session is not enforcing `.claude/settings.json`.
- [ ] Don't use `-p`, `bypassPermissions` or an untrusted folder for agent work.
- [ ] No production credentials in the environment.

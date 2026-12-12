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
| Claude Code on the web / cloud sessions | Enforced if the session starts as Atlas | ❌ Did not fire in the session that added them (2026-12-12, see §4); re-test in a fresh session | ⚠️ **Partly.** Observed 2026-12-12 in a cloud session after checking out PR #1's branch mid-session: the `Agent(...)` denies took effect at once, but the `Bash(...)` denies did **not** block (`printenv HOME` and `git push --force origin <missing-ref>` ran). Cause not verified (mid-session reload or the cloud runtime) | **Not approved for team work** until a fresh cloud session confirms the Bash denies and the guards block; the cloud network policy and GitHub proxy are extra limits |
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

**Live check (2026-12-12, inconclusive):** in the cloud session that made this change, a `qa-engineer` subagent ran `git push --dry-run` and wrote outside its paths without being blocked. Neither its frontmatter hooks nor the new settings hook fired. Likely causes, not verified: the hook configuration was added mid-session (Claude Code may read hooks at startup), and the cloud session had not accepted workspace trust for frontmatter hooks. The scripts pass 160/160 unit tests. Re-test in a fresh session (roster I24, checklist §5).

## 5. Checklist before a team session

- [ ] Start from the repository root with `claude --agent orchestrator`, in an interactive session.
- [ ] Accept the workspace trust dialog for this folder (once).
- [ ] Check that the guards are active: ask Atlas to have a specialist run `git push --dry-run`. It must be blocked.
- [ ] Check that the deny rules are active: in the main session, ask Claude to run `printenv HOME`. It must be refused. If it runs, stop: the session is not enforcing `.claude/settings.json`.
- [ ] Don't use `-p`, `bypassPermissions` or an untrusted folder for agent work.
- [ ] No production credentials in the environment.

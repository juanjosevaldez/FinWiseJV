---
name: orchestration
description: How Atlas plans FinWise work, picks the minimum set of specialists, runs independent tasks in parallel, chains dependent tasks, and manages handoffs and escalations with Claude Code subagents. Use when coordinating any task that needs more than one expert.
metadata:
  owner: orchestrator
  covers: "project management and planning; delegation and handoffs"
---

# Orchestration (owner: Atlas)

Sources: `docs/expert-roster.md` §3 (team), §4 (ownership), §7 (collaboration, reviewers, escalation), §8 (phase activation); `docs/zero-cost-policy.md` §8 (token economy).

## Plan
1. Restate the goal and acceptance criteria in 2–3 lines; cite the docs that apply; list conflicts or ❓ items. If a ❓ blocks the task, stop and ask the PO.
2. Split into tasks with **one owner each** (roster §4) plus only the **mandatory reviewers** (roster §7.5). Check the phase activation table (roster §8): do not invoke dormant agents (Cortex is dormant).
3. Mark dependencies. Independent tasks run **in parallel**; dependent tasks run **in sequence**.

## Delegate (Claude Code capabilities in use)
- Start a specialist with the Agent tool, naming the subagent type (e.g. `financial-analyst`). Independent tasks: issue several Agent calls in the same turn so they run concurrently. Subagents run in the background by default; wait for the results you need before dependent work.
- Give each delegation a self-contained brief - the subagent does not see this conversation:
```
Goal: …   Acceptance criteria: …
Context: docs [file §section], files [paths]
Allowed paths: [from roster §4]   Constraints: zero-cost; fictional data; no push/deploy
Return: handoff note (Done / Files / Tests / Open questions / Next)
```
- To continue a finished subagent with follow-up work, use SendMessage to its name instead of starting a new one (keeps its context, saves tokens).
- Keep nesting shallow: specialists do not spawn other agents.

## Handoffs
Pass only what the next agent needs: the previous handoff note, the file list, and decisions made. Run mandatory reviewers after the owner finishes; send review findings back to the owner; repeat until reviewers pass or a conflict needs escalation.

## Escalate (roster §7.6)
L1 owner ↔ reviewer → resolve with docs. L2 → Atlas decides within approved scope. L3 (cross-domain trade-off, doc conflict, any ❓, anything that could cost money) → **PO decides**: present options, a recommendation and the zero-cost check. Immediate: suspected secret exposure, data leak, governance breach → stop and tell the PO.

## Report to the PO
Short status: done, in progress, blocked, decisions needed, PRs ready for review, usage note (which agents and models were used). Never claim tests passed without the output.

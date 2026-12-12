---
name: architecture-adr
description: FinWise architecture guardrails and how to write an Architecture Decision Record (ADR) - approved stack, data modes, boundaries, integration patterns and documentation standards. Use before introducing a dependency, service, pattern or structural change, or when a doc conflict or open decision blocks work.
user-invocable: false
metadata:
  owner: software-architect
  covers: "software architecture and integration patterns; technical documentation and ADRs"
---

# Architecture and ADRs (owner: Blueprint)

Sources: `docs/06-technical-architecture.md`, `docs/zero-cost-policy.md` §3 (approved stack).

## Guardrails
- Static React PWA on Netlify Free; Netlify Functions only to hide keys, cache public data or handle sync; Supabase Free for optional accounts. **No custom servers.**
- Three data modes behind one repository interface: **demo** (seed data), **guest** (local Dexie, default), **account** (local-first + Supabase sync).
- Financial logic lives in pure modules (`src/lib/finance`, `src/lib/insights`) with no framework imports.
- Features behind flags default to the free behavior (`AI_PROVIDER=none`, `AGENT_CONSOLE_MODE=off`).
- Prefer the simplest design that meets the requirement; complexity added only to save money needs an ADR.
- New dependency or service → ADR + Sentinel review + zero-cost check; adding a service or anything that can bill → PO approval.

## When an ADR is required
New dependency with runtime impact, new external service or API, data-model change, change to a data mode or sync, security-relevant pattern, deviation from a research doc, any ❓ item in the docs that blocks a task.

## ADR template (`docs/adr/NNNN-short-title.md`)
```
# NNNN. Title
Status: Proposed | Accepted | Superseded by NNNN   Date: YYYY-MM-DD   Deciders: PO, Blueprint, …
## Context        (facts, with doc references; mark ✅/🧭/❓)
## Decision       (one paragraph)
## Options considered  (incl. the free option and why paid ones are rejected)
## Consequences   (cost/free-tier impact, security, accessibility, testing, migration)
```

## Documentation standards
Write for ordinary readers: short sentences, tables over prose, one topic per section. Mark verified facts ✅ with the source and date, proposals 🧭, open questions ❓. Never invent API capabilities, prices, formulas or regulations. Update the doc index (`docs/README.md`) when adding a doc.

# Sentinel — `security-compliance` knowledge

**Purpose:** proportionate security and privacy review for a fictional-data prototype.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. MVP review checklist (no auth, no cloud DB, fictional data)
PO direction: keep existing controls; **add no new security infrastructure** until production or real user data require it.

| Check | Applies to MVP? | Source |
|---|---|---|
| No secrets in Git or the bundle; no `VITE_` secrets | ✅ | doc 10 §3.5 |
| Dependencies: license + `npm audit` on new deps (with Blueprint) | ✅ | doc 10 §3.10 |
| Headers/CSP baseline in Netlify config (with Launch) | ✅ | doc 10 §3.4 |
| Service worker caches only shell + demo data | ✅ | doc 05; roster §7.5 |
| No `dangerouslySetInnerHTML` with untrusted data | ✅ | Pixel agent file |
| User-facing claims: educational tool; "not a credit score"; footer disclaimer | ✅ | doc 10 §1; docs/legal/ |
| "Educational prototype" label; legal checklist section A | ✅ | doc 14 Phase 1 item 11 |
| Auth, RLS, sessions, account deletion | ❌ after MVP (Phase 1.5) | doc 10 §3.1–3.2 |
| CSV parsing safety | ❌ after MVP | doc 10 §3.3 |
| AI data flows | ❌ disabled | `AI_PROVIDER=none` |

## 2. Agent guard status
✅ 2026-12-12, post-merge check (execution-modes §5) in a cloud session: deny rules enforced; guard scripts 66/66; a live `qa-engineer` push and out-of-path write were blocked. Re-run in each new team session.

## 3. Prerequisites P1–P12 (roster §2.2)
❓ Status not confirmed by the PO in writing. Known 2026-12-12: CODEOWNERS (P3), `.gitignore` + `SECURITY.md` (P4), `.claude/settings.json` (P8) exist in the repository; private vulnerability reporting enabled (PO). The `main` ruleset (P1) could not be read from the agent session (blocked by the project's own deny rule) — PO to confirm.
- [ ] PO confirms P1, P2, P5 (after scaffold), P6, P7, P9, P11, P12.

## 4. Open ❓ (doc 10)
GLBA Safeguards applicability (counsel); launch geographies; error-tracking vendor.

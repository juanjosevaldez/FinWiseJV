---
name: netlify-platform
description: FinWise delivery rules on Netlify Free and GitHub Actions - functions, headers, Blobs caching, deploy contexts, release train, credit budget, CI pipeline and web performance budgets. Use when changing netlify.toml, functions config, workflows, caching or anything affecting deploys, credits or performance.
user-invocable: false
metadata:
  owner: netlify-engineer
  covers: "Netlify Functions; Netlify platform (deploys, env vars, Blobs, CDN, credits); CI/CD (GitHub Actions); web performance optimization"
---

# Netlify platform and delivery (owner: Launch)

Sources: `docs/06-technical-architecture.md` §3, §8–9, `docs/13-cost-analysis.md` §3, `docs/zero-cost-policy.md` §5.

## Netlify Free facts (✅ 2026-12-11)
300 credits/month, hard limit, no auto-recharge; production deploy 15 credits; Deploy Previews 0; compute 10/GB-hour; bandwidth 20/GB; 2 per 10k requests. At the limit **every project pauses**. Sync functions 60 s, background 15 min, scheduled 30 s.

## Rules
- Site on `https://[site-name].netlify.app`. No custom domain, no paid add-ons, no auto-recharge, no credit packs.
- **Production deploys only from `main` after a PO merge**, as a weekly release train (≤ 4/month + 1 security hotfix). Review on Deploy Previews.
- Agents never run `netlify deploy`, `netlify env`, `netlify link`, `netlify sites`, `netlify blobs` (blocked by the bash guard and `.claude/settings.json`) and never hold a Netlify token. Run the local CLI by name (`netlify dev`) or via a reviewed `npm run` script, never `npx netlify` (denied).
- Env vars: names documented in docs/06 §8; values set by the PO; secrets never `VITE_`. Functions check the deploy context so previews never use production-only keys.
- Functions: small, typed, Zod-validated input, timeouts, rate limits, structured logs without personal data, `Cache-Control`/`Netlify-CDN-Cache-Control` where public.
- Blobs: small public snapshots with TTL only.

## Credit budget and thresholds
≤ 240 credits/month (80%). 50% watch → 75% deploy freeze (security fixes only) → 90% stop; never upgrade. Free capacity ≈ 2,000 MAU (docs/13 §3).

## Performance budgets
Initial JS ≤ 200 KB gzipped; LCP ≤ 2.5 s and INP ≤ 200 ms on a mid-range phone; hashed assets cached 1 year; images optimized at build; no third-party scripts or fonts. Lighthouse mobile ≥ 90.

## CI (GitHub Actions, public repo = free minutes)
- Trigger on `pull_request` (never `pull_request_target`); `permissions: contents: read`; actions pinned by full SHA.
- Jobs: install (cached) → typecheck → lint → unit tests → build → bundle-size check → e2e smoke + axe → gitleaks/secret scan → test run with paid flags off.
- Daily scheduled `/api/health` check. CodeQL once the scaffold exists.

## Checklist
- [ ] Credit impact estimated for the change
- [ ] Headers/CSP reviewed by Sentinel
- [ ] Budgets enforced in CI

---
name: economic-data-apis
description: FinWise rules for external financial data - Frankfurter (FX) and FRED (indicators) as primary sources, caching, fallbacks, attribution and licensing. Use when adding, changing or reviewing any market or economic data feature or function.
user-invocable: false
metadata:
  owner: financial-api-integrator
  covers: "economics and macro indicators; REST integration, caching, resilience; API licensing, attribution and data accuracy"
---

# Economic data APIs (owner: Nexus)

Sources: `docs/04-api-research.md` (§3 Frankfurter, §4 FRED, §10 caching), `docs/zero-cost-policy.md` §4.2.

## Approved sources (PO decision 2026-12-12)
| Data | Source | Key | Status |
|---|---|---|---|
| Exchange rates | **Frankfurter** | none | Primary |
| Inflation, policy and mortgage rates | **FRED** | free key, server-side only | Primary; public-domain series only; show the FRED non-endorsement notice and link the terms |
| CPI fallback, Treasury rates | BLS, Treasury Fiscal Data | free / none | Fallback only |
| Crypto (CoinGecko) | - | - | **Off** (`MARKET_CRYPTO_ENABLED=false`) |
| Stocks (Alpha Vantage) | - | - | **Not allowed** (license) |
| Bank connections | - | - | **Not allowed** - manual entry and CSV only |

Never add a provider, a paid plan or a key without PO approval (zero-cost policy §9) and Sentinel's licensing review.

## Integration pattern
1. Call providers only from Netlify Functions (`netlify/functions/market-*`); the browser never holds a key.
2. Cache three ways: CDN headers on the function response, Netlify Blobs snapshot with TTL, IndexedDB copy on the client with `fetchedAt`.
3. Scheduled refresh for indicators (daily at most); FX on demand with ≥ 10 min cache.
4. Timeouts (≤ 8 s), one retry with backoff, then a circuit breaker; never a retry storm.
5. On failure, serve the last good value labeled "Last updated [date]". Never show zero or a guess.
6. Validate every response with Zod; reject and log (without personal data) on schema drift.
7. Keep a source + date + series ID with every stored value; show attribution in the UI.

## Accuracy
- Use the provider's stated units and frequency; convert YoY CPI correctly (Keynes reviews interpretation).
- Market data is informational; never present it as advice or as a real-time trading price.

## Checklist
- [ ] Source is on the approved list; terms and attribution handled
- [ ] Key (if any) only in server env; never `VITE_`
- [ ] Caching + fallback + "last updated" in place
- [ ] Credit impact estimated (Launch) - see `docs/13-cost-analysis.md` §3
- [ ] Tests cover provider failure, slow response and malformed data

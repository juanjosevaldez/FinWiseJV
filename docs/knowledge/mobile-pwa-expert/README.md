# Pulse — `mobile-pwa-expert` knowledge

**Purpose:** make the MVP installable, fast and usable offline on phones.
**Status:** 🟢 first notes (2026-12-12). **Maintained by the PO** (agents read only). Facts ✅ carry a source and date; 🧭 = proposal; ❓ = open. Read the linked doc section instead of copying it.

## 1. Install behavior
✅ Verified on MDN (recorded in `docs/05-pwa-requirements.md` §1–2). Summary:
- **Android Chrome (with Google services):** install prompt; `beforeinstallprompt` lets FinWise show its own Install button.
- **iOS/iPadOS 16.4+:** no `beforeinstallprompt`; Share → **Add to Home Screen** (Safari and other browsers). FinWise shows illustrated manual steps.
- Firefox desktop: no install from a manifest.
- ❓ Apple behavior changes between releases: re-verify on WebKit's site before Phase 1 install UX.

## 2. MVP implications (D19, fictional data)
- No user data exists in the MVP, so offline caching is simple: **precache the app shell and the fictional demo data only**; no runtime caching of `/api/*` (none exists).
- Installed users keep working during a Netlify pause because the shell is precached (doc 14 Phase 1 item 10).
- Guest-mode storage, eviction and `navigator.storage.persist()` (doc 05 §2) apply **after** the MVP.

## 3. Device and emulation test matrix (🧭)
| Target | How (free) | Checks |
|---|---|---|
| 360 × 800 (small Android) | Playwright mobile emulation | layout, bottom nav, safe areas |
| iPhone (Safari) | Playwright WebKit emulation + PO's own device if available | Add to Home Screen flow, safe areas |
| Android Chrome | PO's own device if available | install prompt, standalone launch |
| Offline | Playwright with network blocked | app shell + demo data load |
❓ Device lab decision (doc 12): physical devices vs cloud service; free options only.

## 4. Targets
Lighthouse mobile ≥ 90; installable PWA (doc 12 §4).

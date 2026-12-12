---
name: pwa-offline-mobile
description: FinWise PWA rules - manifest, icons, Workbox service worker with a deny-by-default cache list, precached app shell, IndexedDB (Dexie) storage, sync queue, iOS/Android install and mobile testing. Use when touching installability, offline behavior, local storage or mobile layout.
user-invocable: false
metadata:
  owner: mobile-pwa-expert
  covers: "PWA (manifest, service worker, Workbox); offline storage (IndexedDB/Dexie) and sync queue; mobile web, responsive layout and device testing"
---

# PWA, offline and mobile (owner: Pulse)

Sources: `docs/05-pwa-requirements.md` (§1–2 platform facts, §3 manifest, §4 service worker, §5 offline), `docs/zero-cost-policy.md` §6.

## Service worker (vite-plugin-pwa / Workbox)
- **Precache the app shell** (HTML, JS, CSS, fonts, icons) so installed users keep working offline and during a Netlify pause.
- Runtime caching is **deny-by-default**: only static assets and public market-data responses may be cached.
- **Never cache**: auth endpoints, Supabase requests, anything with personal data, `/api/assistant*`, admin routes.
- Update flow: new version waits; show a calm "Update available - Refresh" prompt; never reload mid-edit.
- Keep PWA plugin options in `src/pwa/` (Pulse) and import them into `vite.config.*` (Blueprint).

## Local data (Dexie / IndexedDB)
- Guest mode is the default and fully featured offline. Schema versions with explicit migrations.
- Store money as integer cents; dates as ISO strings; client-generated UUIDs.
- Account mode: local first, then a **sync queue** (idempotent upserts by UUID, retries with backoff). If Supabase is paused, restricted (HTTP 402) or offline, show "Cloud sync is temporarily unavailable. Your data is safe on this device."
- Export (JSON/CSV) and "delete all my data" always available.
- Ask for persistent storage (`navigator.storage.persist()`) after the user adds data; explain why.

## Install
Manifest with name, short_name, icons 192/512 + maskable, `display: standalone`, theme color `#14532D`, background `#FFFFFF`. Android: install prompt via `beforeinstallprompt` (offer once, not on first visit). iOS: in-app instructions for "Share → Add to Home Screen"; Apple touch icon.

## Mobile quality
360 px first; safe-area insets; `100dvh` instead of `100vh`; no hover-only UI; inputs use the right `inputmode` (decimal for amounts); Lighthouse mobile ≥ 90.

## Tests (with Verity)
- [ ] Offline: app opens and core flows work with the network blocked
- [ ] Netlify-pause simulation: shell served from cache
- [ ] Cache Storage contains no personal data or auth responses
- [ ] Install works on Android Chrome and iOS Safari (manual check on real devices; no paid device cloud)

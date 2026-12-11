# 05 — Progressive Web App Requirements

Primary source: MDN "Making PWAs installable" (last modified 2026-10-06, read 2026-12-11) and MDN PWA guides. Apple and Google platform behavior should be re-tested on real devices for each release (see [12](12-testing-and-accessibility.md)).

## 1. Installability requirements (✅ Verified, MDN)

1. **A web app manifest** linked from every page: `<link rel="manifest" href="/manifest.webmanifest">`.
2. **Chromium browsers (Chrome, Edge, Samsung Internet) require** these manifest members:
   - `name` or `short_name`
   - `icons` with a **192px** and a **512px** icon
   - `start_url`
   - `display` and/or `display_override`
   - `prefer_related_applications` must be `false` or absent
3. **HTTPS** (or `localhost`/`127.0.0.1` for development). Netlify serves HTTPS by default with automatic certificates.
4. A service worker is **not** strictly required for installability per MDN, but FinWise uses one for offline support and fast loads.

## 2. Platform behavior (✅ Verified, MDN)

| Platform | Install path | Notes |
|---|---|---|
| **Android, Chrome (with Google Mobile Services) / Samsung Internet** | Browser install prompt or menu → "Install app"; installed as a **WebAPK** (a real launcher, app-switcher and settings entry) | `beforeinstallprompt` lets FinWise show its own "Install" button. `description` + `screenshots` enrich the prompt (Android only). |
| Android, other browsers (Firefox, Edge, Opera, Chrome without GMS) | Browser-badged home-screen shortcut | Opens in the browser |
| **iOS/iPadOS 16.4+** | **Share menu → "Add to Home Screen"** in Safari, Chrome, Edge, Firefox, Orion | **No `beforeinstallprompt` on iOS.** FinWise must show illustrated manual instructions. |
| iOS ≤ 16.3 | Safari only | |
| Desktop Chromium | Install icon in the address bar | |
| macOS Safari 17+ | File → Add to Dock | |
| Firefox desktop | Does not install from a manifest | Works as a normal website |

Other iOS considerations (🧭 test on devices; Apple behavior changes between releases):
- Provide `apple-touch-icon` (180×180) and the `<meta name="apple-mobile-web-app-title">` tag.
- Respect safe areas (`viewport-fit=cover`, `env(safe-area-inset-*)`) for the bottom navigation.
- Storage for websites and Home Screen web apps can be evicted by the OS under storage pressure or inactivity. Call `navigator.storage.persist()` where supported, and **prompt guest users to export or back up**.
- Web Push for Home Screen web apps is supported from iOS 16.4 (re-verify). Push is not in the MVP.

## 3. Proposed manifest (🧭)

```json
{
  "name": "FinWise — Your Money, Made Simple",
  "short_name": "FinWise",
  "description": "Free, private personal finance: budgets, goals, health score and calculators.",
  "id": "/",
  "start_url": "/?source=pwa",
  "scope": "/",
  "display": "standalone",
  "display_override": ["standalone", "minimal-ui"],
  "orientation": "portrait",
  "background_color": "#FFFFFF",
  "theme_color": "#14532D",
  "lang": "en",
  "dir": "ltr",
  "categories": ["finance", "education", "productivity"],
  "prefer_related_applications": false,
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "screenshots": [
    { "src": "/screens/home.png", "sizes": "1080x1920", "type": "image/png", "form_factor": "narrow", "label": "Dashboard" }
  ],
  "shortcuts": [
    { "name": "Add transaction", "url": "/transactions/new", "icons": [{ "src": "/icons/add-96.png", "sizes": "96x96" }] }
  ]
}
```
Localized names: the manifest is a single file. 🧭 Keep a neutral brand name ("FinWise") and localize the in-app UI.

## 4. Service worker strategy (🧭)

Tooling: **`vite-plugin-pwa`** (Workbox) to generate the precache manifest and handle updates.

| Resource | Strategy | Cached? |
|---|---|---|
| App shell (HTML, JS, CSS, fonts, icons), versioned | Precache; update on new deploy | ✅ |
| Education content (static JSON/Markdown) | Stale-while-revalidate | ✅ |
| Public market data (FX, CPI) via `/api/market/*` | Network-first, short-lived runtime cache (≤ 24 h) | ✅ (public, non-personal) |
| **Supabase REST/Auth responses (personal financial data)** | **Network-only, never cached by the SW** | ❌ |
| **AI assistant requests/responses** | Network-only | ❌ |
| **Agent Console** (`/admin/*`, `/api/admin/*`) | Network-only; excluded from precache | ❌ |

**Rule: the service worker never caches responses that contain personal financial data, auth tokens or admin data.** Implement it with an explicit allow-list of cacheable URL patterns (deny by default), and add a test for it ([12](12-testing-and-accessibility.md)).

Update UX: show "New version available — Refresh" (`registerType: 'prompt'`) so that a deploy never interrupts data entry.

## 5. Offline functionality and storage

| Mode | Where data lives | Offline behavior |
|---|---|---|
| Demo | Generated in memory from a fixed seed | Fully offline |
| Guest (local-only) | **IndexedDB** (via Dexie) on the device | Fully offline |
| Account (cloud sync) | Supabase (source of truth) + optional local IndexedDB copy | Read cached local copy; queue writes; sync when online |

Safe offline storage practices (🧭):
- IndexedDB is origin-scoped but **not encrypted at rest by the browser** beyond OS disk encryption. On shared devices, other users of the same OS/browser profile can read it.
- Offer a **"Shared device" mode**: no local copy for signed-in users (data stays only in memory and Supabase) and automatic sign-out after inactivity.
- Optional **app passcode** (Web Crypto AES-GCM key derived with PBKDF2 from a user PIN) to encrypt the local guest database. ❓ This adds a recovery problem: a forgotten PIN means lost data unless exported.
- "Delete all local data" control in Settings; sign-out clears IndexedDB, caches and in-memory state.
- Data retention: guest data stays until the user deletes it or the browser evicts it. Show the last backup date.

## 6. Responsive / mobile requirements
- Mobile-first layouts from 320 px wide; bottom navigation on small screens, side rail at ≥ 1024 px.
- Touch targets ≥ 24×24 CSS px (WCAG 2.2 SC 2.5.8 minimum); 🧭 aim for 44×44.
- Avoid hover-only interactions; support system dark mode (`prefers-color-scheme`) and reduced motion.
- Performance budget: initial JS ≤ 200 KB gzipped (🧭); lazy-load charts, calculators and admin code.

## 7. In-app installation instructions (🧭)
- **Android/desktop Chromium:** custom "Install FinWise" button using `beforeinstallprompt`, shown after the user's second meaningful action (not on first load).
- **iOS:** detect iOS and non-standalone mode, then show a dismissible sheet: *Tap Share → "Add to Home Screen" → Add*, with illustrations in EN/ES/PT.
- Track installs only as an aggregate count (`display-mode: standalone`).

## 8. When a native wrapper (Capacitor) would be needed

A standard PWA is sufficient for the MVP. Consider **Capacitor** (or a TWA for Android via Bubblewrap/PWABuilder) only if FinWise needs:

| Need | PWA today | Wrapper needed? |
|---|---|---|
| App Store / Play Store presence (discoverability, institutional requirements) | Not possible on the iOS App Store without a wrapper; Play Store possible via a TWA | Yes for iOS, TWA for Android |
| Biometric unlock (Face ID / fingerprint) for the app | WebAuthn/passkeys can be used for **sign-in**, but not as a local app lock in all browsers | Capacitor plugin for a consistent app lock |
| Reliable background tasks, local notifications, scheduled reminders | Limited (push only, with permission; no background sync on iOS) | Yes |
| Secure key storage (Keychain/Keystore) | Not available to web apps | Yes |
| Widgets, Siri/Shortcuts, deeper OS integration | No | Yes |
| Guaranteed persistent storage on iOS | Best-effort only | Better with native storage |

🧭 Decision: PWA-only for Phases 1–3; re-evaluate Capacitor in Phase 4 based on user demand. Note that store distribution adds review policies, privacy "nutrition labels" and finance-app requirements.

## Unresolved decisions
- ❓ Whether to offer local encryption with a PIN in the MVP or later.
- ❓ Default for signed-in users: keep a local offline copy (convenience) or not (shared-device safety)? Proposed: ask during sign-in ("Is this your personal device?").

# 11 — UI/UX Design

## 1. Design principles
1. **Calm and trustworthy.** Dark green, white and neutrals; generous whitespace; no alarmist red unless it is an actual warning.
2. **One primary action per screen.** E.g., "Add transaction" on the Transactions tab.
3. **Explain every number.** A "Why?" affordance (ⓘ) opens the formula, inputs and a lesson link.
4. **Mobile-first, thumb-friendly.** Bottom navigation; primary actions reachable at the bottom of the screen.
5. **Accessible by default.** WCAG 2.2 AA is the baseline, not an add-on.
6. **Progressive disclosure.** Simple first; advanced options behind "More options".

## 2. Design tokens (🧭 Proposed; contrast ratios computed with the WCAG 2.x relative-luminance formula)

### Light theme
| Token | Hex | Use | Contrast on white |
|---|---|---|---|
| `brand-900` | `#14532D` | Primary buttons, header, active nav | **9.11:1** ✅ AAA |
| `brand-800` | `#166534` | Hover/pressed, links | 7.13:1 ✅ AAA |
| `brand-700` | `#15803D` | Large accents, focus ring | 5.02:1 ✅ AA (text) |
| `ink-900` | `#0F172A` | Body text | 17.85:1 |
| `ink-600` | `#475569` | Secondary text | 7.58:1 |
| `ink-500` | `#64748B` | Captions (≥ 14 px) | 4.76:1 ✅ AA |
| `danger-700` | `#B91C1C` | Over-budget, errors | 6.47:1 |
| `warning-700` | `#B45309` | Warnings | 5.02:1 |
| surface | `#FFFFFF` / `#F8FAFC` | Backgrounds | — |
| ⚠️ `#22C55E` (bright green) | — | **Do not use for text on white** | 2.28:1 ❌ |

### Dark theme (background `#0B1F17`, deep green-black)
| Token | Hex | Contrast on `#0B1F17` |
|---|---|---|
| Text primary | `#F8FAFC` | 16.42:1 |
| Text secondary | `#CBD5E1` | 11.57:1 |
| Muted | `#94A3B8` | 6.70:1 |
| Brand accent | `#4ADE80` | 9.86:1 |
| Danger | `#F87171` | 6.21:1 |
| Warning | `#FBBF24` | 10.29:1 |

Typography: **system font stack** (PO decision 2026-12-12, roster I13; no Inter, no bundled Apple fonts); base 16 px; line-height 1.5; tabular numerals (`font-variant-numeric: tabular-nums`) for amounts. Spacing on a 4 px grid; radius 12–16 px on cards. Implement it as Tailwind theme tokens using `darkMode: 'class'` + `prefers-color-scheme` default (❓ check the Tailwind v4 configuration syntax at implementation).

## 3. Information architecture & navigation

**Bottom navigation (5 tabs):** 🏠 **Home** · 🧾 **Transactions** · 📊 **Budget** · 🎯 **Goals** · 💬 **Assistant**

**Tools & More** (from Home's "Tools" card and the header ⚙️ menu):
- Calculators (compound interest, loan, credit card, emergency fund, investment growth)
- Debt planner (snowball vs avalanche)
- Markets & economy (FX, inflation, rates; optional stocks/crypto)
- Learn (education hub)
- Health score details
- Settings (language, currency, theme, data mode, export/delete, privacy, AI consent, install app)
- Admin (only for admins, hidden otherwise)

The Assistant tab, with AI consent off or AI unavailable, shows **Insights** (the rule-based engine) and an explanation of the optional AI.

## 4. Key screens (wireframe notes)

```
┌──────────────────────────────┐
│ FinWise           EN ▾  ⚙️   │
│ Hello, Ana · March 2026      │
│ ┌──────────────────────────┐ │
│ │ Available balance        │ │
│ │ $1,240.50   ▲ 4% vs Feb  │ │
│ └──────────────────────────┘ │
│ Income $4,000 │ Expenses $3,400│
│ Savings $6,000│ Debt $11,500   │
│ ┌ Health score  69  Good ⓘ ┐ │
│ │ ▓▓▓▓▓▓▓░░░  Next step: …  │ │
│ └──────────────────────────┘ │
│ [Spending by category chart] │
│ Insights (2) ›               │
│      [ + Add transaction ]   │
├──────────────────────────────┤
│ 🏠   🧾   📊   🎯   💬        │
└──────────────────────────────┘
```

- **Onboarding (3 steps):** language → currency → mode (Try demo / Use on this device / Create account). It states the privacy promise upfront ("We never ask for bank passwords").
- **Transactions:** list grouped by date, search and filter; quick-add sheet (amount keypad first, then category chips); CSV import wizard (upload → map → preview → import).
- **Budget:** monthly category list with progress bars, labels ("$320 of $400 · 80%") and status text/icons, not color alone.
- **Goals:** goal cards with progress; the simulator shows sliders for contribution and rate, and the result: "17 months · by Aug 2027".
- **Health score:** gauge + component breakdown + "How to improve" list + "Not a credit score" note.
- **Assistant:** consent gate → data preview → chat with a "Figures calculated by FinWise" badge and a persistent disclaimer.

## 5. Accessibility (WCAG 2.2 AA) requirements

✅ WCAG 2.2 (W3C Recommendation, October 2023) adds criteria over 2.1, including **2.4.11 Focus Not Obscured (Minimum)**, **2.5.7 Dragging Movements**, **2.5.8 Target Size (Minimum, 24×24 CSS px)**, **3.2.6 Consistent Help**, **3.3.7 Redundant Entry** and **3.3.8 Accessible Authentication (Minimum)** (4.1.1 Parsing was removed). Source: w3.org/TR/WCAG22.

| Requirement | FinWise implementation |
|---|---|
| 1.4.3 Contrast (text 4.5:1, large 3:1); 1.4.11 non-text 3:1 | Tokens above; chart lines/bars ≥ 3:1 against the background |
| 1.4.1 Use of color | Status uses text + icons + patterns, not only color |
| 1.4.4 / 1.4.10 Resize & reflow | Works at 200% zoom and 320 px width without horizontal scrolling |
| 2.1.1 Keyboard | All controls reachable; sliders have numeric inputs as an alternative |
| 2.4.7 / 2.4.11 Focus visible & not obscured | Visible 2–3 px focus ring; the bottom nav and sticky headers never cover the focused element (scroll padding) |
| 2.5.7 Dragging | Any drag (e.g., reordering) has button alternatives |
| 2.5.8 Target size | ≥ 24×24 px minimum; 🧭 44×44 for primary controls |
| 3.3.1–3.3.4 Errors & prevention | Inline errors linked with `aria-describedby`; confirm before deleting; undo for transaction delete |
| 3.3.7 Redundant entry | Remember the last account/category; CSV mapping templates |
| 3.3.8 Accessible authentication | Magic link / passkeys; allow paste and password managers; no cognitive puzzles |
| 3.2.6 Consistent help | Help/"Learn" link in the same place on every screen |
| 4.1.2 / 4.1.3 Name, role, value; status messages | Semantic HTML first; ARIA live regions for "Transaction saved" and budget alerts |
| Language | `lang` attribute per locale; correct number and currency formats |
| Motion | Respect `prefers-reduced-motion` |

### Accessible financial charts
- Every chart sits in a `<figure>` with a `<figcaption>` summary generated from data ("Spending was highest in Housing at $1,200, 35% of total").
- Provide a "View as table" toggle with a real `<table>` (caption, header cells).
- Do not rely on color alone: direct labels on lines and bars, patterns or markers for series, max ~5 series per chart.
- Keyboard-focusable data points with tooltips that also appear on focus (custom Recharts tooltip/active index). ❓ Validate Recharts keyboard support in the spike; if it is insufficient, the table view is the accessible path.
- Screen readers: decorative SVG internals get `aria-hidden="true"`; the summary and table carry the information.
- Number formatting: `Intl.NumberFormat(locale, {style:'currency', currency})`; negative values with a minus sign **and** a word ("−$210, deficit").

## 6. Content & tone
- Plain language (target ~8th-grade reading level for EN). Friendly, non-judgmental ("Let's look at…", never "You failed").
- Spanish: neutral Latin American Spanish (🧭) with *tú*. Portuguese: Brazilian Portuguese (🧭) with *você*. ❓ Confirm regional variants.
- Glossary terms (APR, APY, DTI, inflation) are linked to the education hub.

## 7. Education section (initial topics)
Budgeting basics (50/30/20 and zero-based) · Emergency funds · Understanding credit scores (what they are, how FICO/VantageScore work at a high level, your free annual credit reports at AnnualCreditReport.com) · Interest rates, APR vs APY · Inflation · Investing basics (diversification, risk, fees, compound growth; Investor.gov) · Debt repayment strategies · Fraud and scam prevention (FTC, CFPB). Each lesson: 3–5 minute read, key takeaways, a related calculator, sources and a "last reviewed" date. The Financial Analyst agent drafts; a human reviews.

## Unresolved decisions
- ❓ Brand assets (logo, icon set). Font: system stack (decided 2026-12-12).
- Glass materials (roster I4, decided 2026-12-12): these tokens stay the baseline; any translucent material layer needs solid fallbacks, verified worst-case contrast and PO approval of the Sable + Wren proposal before this document changes.
- ❓ Spanish/Portuguese regional variants.
- ❓ Whether to show a gauge or a simple bar for the health score (usability test).

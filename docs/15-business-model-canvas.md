# 15 — Business Model Canvas

🧭 Proposed canvas for FinWise's free launch phase. Revisit after 6 months of usage data.

```
┌────────────────────┬────────────────────┬────────────────────┬────────────────────┬────────────────────┐
│ KEY PARTNERS       │ KEY ACTIVITIES     │ VALUE PROPOSITIONS │ CUSTOMER           │ CUSTOMER SEGMENTS  │
│                    │                    │                    │ RELATIONSHIPS      │                    │
│ • Netlify (hosting)│ • Build & maintain │ • Free, private    │ • Self-service app │ • Students (18–24) │
│ • Supabase (auth/  │   the PWA          │   money manager    │ • Guided onboarding│ • Young            │
│   DB)              │ • Maintain finance │ • No bank          │ • In-app education │   professionals    │
│ • Anthropic (Claude│   engine & score   │   credentials ever │ • Optional AI      │ • Families /       │
│   API)             │ • Create education │ • Transparent 0–100│   assistant        │   households       │
│ • Public data:     │   content (EN/ES/PT│   health score     │ • Community        │ • Habit builders,  │
│   Frankfurter,     │ • Security, privacy│ • Learn while you  │   feedback channel │   privacy-minded   │
│   FRED, BLS,       │   & compliance     │   track            │ • Transparent      │ • Spanish &        │
│   Treasury         │ • AI safety & evals│ • Works offline,   │   changelog        │   Portuguese       │
│ • GitHub (code/CI) │ • Agent-assisted   │   installable      │                    │   speakers         │
│ • Financial-       │   development      │ • Trilingual       │                    │ • (Later) schools, │
│   literacy NGOs,   │                    │ • Optional AI that │                    │   credit unions,   │
│   schools (future) │                    │   explains, never  │                    │   non-profits      │
│                    │                    │   invents numbers  │                    │                    │
├────────────────────┼────────────────────┤                    ├────────────────────┤                    │
│                    │ KEY RESOURCES      │                    │ CHANNELS           │                    │
│                    │ • Finance engine & │                    │ • Web (SEO on      │                    │
│                    │   methodology      │                    │   calculators &    │                    │
│                    │ • Education library│                    │   lessons)         │                    │
│                    │ • Brand & trust    │                    │ • PWA install      │                    │
│                    │ • Codebase + agent │                    │ • Social / short   │                    │
│                    │   definitions      │                    │   video education  │                    │
│                    │ • Owner/admin time │                    │ • University &     │                    │
│                    │                    │                    │   community orgs   │                    │
│                    │                    │                    │ • Word of mouth    │                    │
├────────────────────┴────────────────────┴──────────┬─────────┴────────────────────┴────────────────────┤
│ COST STRUCTURE                                      │ REVENUE STREAMS                                    │
│ • Hosting (Netlify: $0 → $9 → $20/mo)               │ • Phase 1–3: none required (free core)             │
│ • Database (Supabase: $0 → $25/mo)                  │ • Voluntary donations / supporter badge            │
│ • AI tokens (Claude; capped, ≈$0.0005/msg on Haiku) │ • Optional "Plus" for cost-incurring extras (higher │
│ • Agent Console tokens (capped, ~$36–50/mo)         │   AI quota, extended sync history) — core stays    │
│ • Domain, legal review, design assets               │   free                                             │
│ • Owner time                                        │ • Institutional licensing / white-label for        │
│ (see 13-cost-analysis.md)                           │   financial-literacy programs                      │
│                                                     │ • Grants                                           │
│                                                     │ ✗ No data selling ✗ No affiliate product pushing   │
└─────────────────────────────────────────────────────┴────────────────────────────────────────────────────┘
```

## Building blocks (detail)

1. **Customer segments:** students, young professionals, families, habit builders/privacy-minded users, Spanish and Portuguese speakers; later institutions (B2B2C).
2. **Value propositions:** free and private; no bank credentials; an explainable health score; education embedded in the numbers; offline and installable; trilingual; optional AI with verified figures.
3. **Channels:** the web (searchable calculators and lessons), PWA installation, community partnerships, social education content, word of mouth.
4. **Customer relationships:** self-service with guided onboarding; contextual education; feedback in the app; a public roadmap and changelog.
5. **Revenue streams:** none required at launch; voluntary support; an optional Plus tier for features that cost money to run; institutional licensing; grants. Rejected: data sales and affiliate offers.
6. **Key resources:** the tested finance engine and methodology, the education content, the brand's trust, the codebase and agent definitions, the owner's time.
7. **Key activities:** product development, content creation and review, security and compliance, AI evaluation, cost monitoring.
8. **Key partners:** Netlify, Supabase, Anthropic, GitHub, public data providers (ECB/central banks via Frankfurter, St. Louis Fed, BLS, Treasury), future NGO/education partners.
9. **Cost structure:** mostly variable and capped (see [13](13-cost-analysis.md)); near-zero fixed costs at launch.

## Success indicators linked to the canvas
See [01](01-business-concept.md) §8: activation ≥ 35%, week-4 retention ≥ 25%, install rate ≥ 20%, ≥ 1 lesson per active user per month, operating cost ≤ $15/month at ≤ 1,000 MAU (excluding the optional Agent Console), zero data incidents.

## Unresolved decisions
- ❓ Whether and when to introduce a Plus tier; price to be set at or above the per-user cost of AI and sync.
- ❓ Institutional partnership model (licensing vs sponsorship).

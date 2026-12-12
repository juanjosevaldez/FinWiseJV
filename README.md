# FinWise — Your Money, Made Simple.

A free, mobile-first personal finance **educational prototype**. Every name, transaction and amount is **fictional demo data** kept only in your browser. There are no accounts, cloud databases, bank connections or paid APIs.

**Features:** a dashboard (net balance, income, expenses, charts) · transactions you can add, edit, delete and undo · a monthly budget · savings goals · a debt planner (snowball vs. avalanche) and five calculators · a Financial Health Score (not a credit score) · smart rule-based recommendations and an assistant · seven short lessons · light and dark modes.

## Run it locally

Requires Node.js 22+.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173. Other commands:

| Command | What it does |
|---|---|
| `npm test` | Unit tests: finance engine (every test vector from `docs/03` §5), insights and assistant |
| `npm run typecheck` | Strict TypeScript check |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build at http://localhost:4173 |

To reset the demo, go to **Settings → Reset demo data**.

## Project structure

```
src/app/            shell, hash router, local demo store, theme
src/features/       screens: home, transactions, budget, goals, assistant, tools, learn, score, settings
src/components/     shared UI (cards, sheets, accessible charts)
src/lib/finance/    pure, tested finance engine (cents + decimal.js; cites docs/03)
src/lib/insights/   rule-based insights and assistant (deterministic, offline)
src/lib/data/       fictional demo household, categories, date helpers
src/lib/education/  lesson content
```

## Deploy on Netlify Free (the PO does this once)

1. Merge the pull request into `main`.
2. On app.netlify.com: **Add new site → Import an existing project → GitHub →** `juanjosevaldez/FinWiseJV`. Use the Free plan; do not add a card or any add-ons.
3. Netlify reads `netlify.toml`: build command `npm ci && npm run build`, publish directory `dist`, Node 22. No environment variables are needed.
4. Under **Site configuration → Site details → Change site name**, set the name to `finwisejv`. The site is then live at `https://finwisejv.netlify.app`.
5. Every merge into `main` redeploys automatically. Each build uses a few build minutes, which is well inside the free allowance.

Security headers (CSP, nosniff, frame-deny, referrer policy) are set in `netlify.toml`.

---
FinWise is an educational project for a university course. It is not a bank, financial adviser or credit bureau, and nothing in it is financial advice.

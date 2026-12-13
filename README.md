# FinWise — Your Money, Made Simple.

A free, mobile-first personal finance **educational prototype**, created by **Juan Jose Valdez Lopez** (Florida Atlantic University — Master's in Business Analytics) for the *Business Innovation with AI* course. © 2026 FinWise.

Explore it with a **fictional demo household**, or start with an **empty profile** and enter your own name, starting balance and monthly income. Everything is kept only in your browser (local storage). There are no accounts, cloud databases, bank connections or paid APIs — and you should never enter sensitive information such as account numbers or passwords.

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
| `npm test` | Unit tests: finance engine (every test vector from `docs/03` §5), profile/balance/income rules, storage, insights and assistant |
| `npm run typecheck` | Strict TypeScript check |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build at http://localhost:4173 |

Switch between your own empty profile and the demo in **Settings → Your data**. Edit your name, starting balance and monthly income in **Settings → Your profile**.

**How profile numbers are used (no double counting):**
- **Starting balance** is your cash in checking and savings at the end of the day you save it. Only transactions dated after that day are added or subtracted, so earlier transactions are never counted twice.
- **Emergency savings** (optional) is the part of that balance you keep only for emergencies. It is part of the balance, not added to it, and is capped at the current balance. FinWise never assumes your whole balance is an emergency fund; if this field is empty, the emergency indicator is left out of the score.
- **Monthly income (take-home)** is used only for a month with no income recorded. When you record a paycheck, the recorded amount is used instead — the two are never added together.
- **Gross monthly income** (optional) is used only for debt-to-income.

## Project structure

```
src/app/            shell, hash router, local store (demo or personal profile), theme
src/features/       screens: home, transactions, budget, goals, assistant, tools, learn, score, settings
src/components/     shared UI (cards, sheets, accessible charts)
src/lib/finance/    pure, tested finance engine (cents + decimal.js; cites docs/03)
src/lib/insights/   rule-based insights and assistant (deterministic, offline)
src/lib/data/       demo household, empty profile, local-storage parsing/migration, categories, dates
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

---
name: copy-i18n-education
description: FinWise voice, plain-language microcopy, EN/ES/PT localization with i18next and Intl, and financial education content rules. Use when writing or reviewing any user-facing text, translations, lessons or insight templates.
user-invocable: false
metadata:
  owner: ux-designer-apple-hig
  covers: "UX writing and localized microcopy; i18n engineering; financial education content"
---

# Copy, i18n and education (owners: Wren for copy, Pixel for the i18n framework, Keynes for financial accuracy)

Sources: `docs/11-ui-ux-design.md` §6–7, `docs/10-security-and-compliance.md` §1 (positioning).

## Voice
Simple, friendly, professional, calm. Short sentences, everyday words, active voice. Explain a term the first time it appears ("APR - the yearly interest rate"). No jargon, no hype, no fear, no blame ("You spent more than planned", not "You failed").

## Never say
- That FinWise is a bank, adviser, broker or credit bureau, or that the health score is a credit score.
- Personalized investment advice, specific securities, guaranteed returns.
Use: "FinWise provides educational tools and information, not financial, investment, tax or legal advice."

## Localization
- All strings in locale files (`src/locales/{en,es,pt}/*.json`, 🧭 path), keys by feature (`budget.overLimit.title`). No hard-coded UI text.
- English is the source; Spanish and Portuguese are written for real readers (neutral Latin American Spanish, Brazilian Portuguese by default, 🧭), not word-for-word.
- Numbers, currency, dates and percentages only through `Intl` with the user's locale; plurals through i18next plural rules.
- Allow for ~30% longer text in ES/PT; never truncate amounts.
- Financial terms in ES/PT are checked by Keynes: the usual name for a rate such as APR differs by country, so pick the term the target audience knows and explain it in plain words.

## Education content
- Each lesson: one idea, ≤ 5 minutes, an example with round numbers computed by the finance engine, a "try it" link to the matching calculator, sources (CFPB, Investor.gov, Federal Reserve) where facts are stated.
- Accuracy review by Keynes; wording review by Wren; regulatory wording by Sentinel.

## Checklist
- [ ] Plain language; terms explained; no advice
- [ ] Keys in all three locales; no missing or English-only strings
- [ ] Intl formatting; plurals correct
- [ ] Screen-reader text for icons and charts

import type { AppData } from '../data/types';
import { category } from '../data/categories';
import { monthLabel } from '../data/dates';
import { budgetLines, computeHealth, monthSummary } from '../finance/metrics';
import { debtPlan } from '../finance/debtPlan';
import { monthsToGoal } from '../finance/calculators';
import { formatMoney, formatPercent, type Cents } from '../finance/money';
import { buildInsights, findRecurring } from './insights';

export type Intent =
  | 'greeting' | 'score' | 'spending' | 'budget' | 'savings' | 'emergency' | 'debt' | 'goal'
  | 'subscriptions' | 'income' | 'tips' | 'no-advice' | 'fallback';

export interface Answer {
  intent: Intent;
  text: string;
  link?: { label: string; route: string };
}

export const SUGGESTED_QUESTIONS = [
  'How is my financial health?',
  'Where does my money go?',
  'Am I on budget this month?',
  'How can I pay off my debt faster?',
  'When will I reach my goals?',
  'Do I have subscriptions?',
  'How big is my emergency fund?',
  'Give me 3 tips',
];

const RULES: [Intent, RegExp][] = [
  ['no-advice', /\b(stocks?|crypto|bitcoin|etf|shares?|which fund|invest in|buy .*(stock|coin))\b/i],
  ['greeting', /^(hi|hello|hey|hola|olá|good (morning|afternoon|evening))\b/i],
  ['score', /\b(score|health|healthy|doing)\b/i],
  ['subscriptions', /\b(subscriptions?|recurring|streaming|memberships?)\b/i],
  ['emergency', /\b(emergency|cushion|rainy|safety net)\b/i],
  ['debt', /\b(debts?|loans?|credit card|card|snowball|avalanche|pay off|payoff|interest|apr)\b/i],
  ['goal', /\b(goals?|trip|laptop|how long|reach)\b/i],
  ['budget', /\b(budgets?|limit|on track|overspend)\b/i],
  ['savings', /\b(sav(e|ing|ings)|rate)\b/i],
  ['spending', /\b(spend|spent|spending|money go|expenses?|biggest|categor)/i],
  ['income', /\b(income|earn|salary|paycheck|paid)\b/i],
  ['tips', /\b(tips?|improve|advice|better|help|what should)\b/i],
];

/** "Hi Alex" / "Hi there" — first word of the profile name, or a neutral greeting when none is set. */
export function greetName(name: string, hello: string): string {
  const first = name.trim().split(' ')[0];
  return first ? `${hello} ${first}` : `${hello} there`;
}

export function detectIntent(q: string): Intent {
  for (const [intent, re] of RULES) if (re.test(q)) return intent;
  return 'fallback';
}

/** Rule-based assistant: every figure comes from the engine; templates fill in the values (docs/08 §2). */
export function answer(question: string, data: AppData, currentMonth: string): Answer {
  const intent = detectIntent(question.trim());
  const fmt = (c: number) => formatMoney(c as Cents, { currency: data.profile.currency, locale: data.profile.locale });
  const { overview: ov, health } = computeHealth(data, currentMonth);
  const lastMonth = ov.months.at(-1) ?? currentMonth;

  switch (intent) {
    case 'greeting':
      return { intent, text: `${greetName(data.profile.name, 'Hi')}! I can explain your numbers, budget, goals and debt using the data in this browser. Try one of the questions below.` };
    case 'no-advice':
      return { intent, text: "I can't recommend specific investments — FinWise is an educational tool, not an adviser. I can explain how compound growth works or show what regular saving could grow to in the calculator.", link: { label: 'Open growth calculator', route: '/tools/growth' } };
    case 'score': {
      if (health.kind !== 'score') return { intent, text: 'Add at least one complete month of transactions to see your Financial Health Score.' };
      const weakest = health.components.filter((c) => c.available).sort((a, b) => a.points / a.weight - b.points / b.weight)[0]!;
      return { intent, text: `Your Financial Health Score is ${health.score} out of 100 (${health.band}). Your biggest opportunity is "${weakest.label}". Remember: this is an educational indicator, not a credit score.`, link: { label: 'See score details', route: '/score' } };
    }
    case 'spending': {
      const s = monthSummary(data.transactions, lastMonth);
      const top = s.byCategory.slice(0, 3).map((c) => `${category(c.categoryId).name} ${fmt(c.cents)} (${formatPercent(c.share, 'en-US', 0)})`);
      return { intent, text: `In ${monthLabel(lastMonth)} you spent ${fmt(s.expensesCents)}. Your top categories were ${top.join(', ')}.`, link: { label: 'Open transactions', route: '/transactions' } };
    }
    case 'budget': {
      const lines = budgetLines(data, currentMonth);
      const over = lines.filter((l) => l.status === 'over');
      const warn = lines.filter((l) => l.status === 'warning');
      const spent = lines.reduce((s, l) => s + l.spentCents, 0);
      const limit = lines.reduce((s, l) => s + l.limitCents, 0);
      let text = `So far in ${monthLabel(currentMonth)} you've used ${fmt(spent)} of your ${fmt(limit)} budget (${formatPercent(limit ? spent / limit : 0, 'en-US', 0)}).`;
      text += over.length ? ` Over budget: ${over.map((l) => category(l.categoryId).name).join(', ')}.` : ' No category is over budget.';
      if (warn.length) text += ` Close to the limit: ${warn.map((l) => category(l.categoryId).name).join(', ')}.`;
      return { intent, text, link: { label: 'Open budget', route: '/budget' } };
    }
    case 'savings': {
      if (ov.avgSavingsRate === null) return { intent, text: 'I need some income data to calculate your savings rate.' };
      return { intent, text: `Over the last ${ov.months.length} months you kept ${formatPercent(ov.avgSavingsRate)} of your take-home pay (about ${fmt(ov.avgIncomeCents - ov.avgExpensesCents)} a month). A common guideline is 20%.`, link: { label: 'Learn about budgeting', route: '/learn/budgeting' } };
    }
    case 'emergency': {
      if (ov.emergencyCents === null) return { intent, text: "Add the money you keep only for emergencies in Settings, and I'll tell you how many months of essential costs it covers. FinWise doesn't treat your whole balance as an emergency fund.", link: { label: 'Open settings', route: '/settings/profile' } };
      if (ov.emergencyMonths === null) return { intent, text: 'I need some essential expenses to estimate your emergency fund coverage.' };
      const gap6 = Math.max(0, ov.essentialCents * 6 - ov.emergencyCents);
      return { intent, text: `Your emergency savings of ${fmt(ov.emergencyCents)} cover ${ov.emergencyMonths.toFixed(1)} months of essential costs (${fmt(ov.essentialCents)}/month). Many guides suggest 3–6 months; reaching 6 months needs ${fmt(gap6)} more.`, link: { label: 'Emergency fund calculator', route: '/tools/emergency' } };
    }
    case 'debt': {
      if (!data.debts.length) return { intent, text: "You haven't added any debts. 🎉" };
      const budget = (ov.debtPaymentsCents + 10000) as Cents;
      const a = debtPlan(data.debts, budget, 'avalanche');
      const s = debtPlan(data.debts, budget, 'snowball');
      const total = data.debts.reduce((x, d) => x + d.balanceCents, 0);
      if (a.kind !== 'plan' || s.kind !== 'plan') return { intent, text: `You owe ${fmt(total)} in total.`, link: { label: 'Open debt planner', route: '/tools/debt' } };
      const diff = s.totalInterestCents - a.totalInterestCents;
      const compare = diff > 0 ? `Avalanche saves about ${fmt(diff)} in interest; snowball gives quicker wins.` : 'Both strategies cost the same here.';
      return { intent, text: `You owe ${fmt(total)} across ${data.debts.length} debts. Paying ${fmt(budget)} a month (minimums + ${fmt(10000)}): avalanche finishes in ${a.months} months with ${fmt(a.totalInterestCents)} interest; snowball takes ${s.months} months with ${fmt(s.totalInterestCents)}. ${compare} Pick the one you'll stick with.`, link: { label: 'Open debt planner', route: '/tools/debt' } };
    }
    case 'goal': {
      if (!data.goals.length) return { intent, text: 'You have no goals yet. Create one on the Goals tab!', link: { label: 'Open goals', route: '/goals' } };
      const parts = data.goals.map((g) => {
        const r = monthsToGoal(g.targetCents, g.savedCents, g.monthlyCents, g.annualRate);
        if (r.kind === 'reached') return `${g.name}: reached 🎉`;
        if (r.kind === 'unreachable') return `${g.name}: add a monthly amount to get there`;
        return `${g.name}: about ${r.months} month${r.months === 1 ? '' : 's'} at ${fmt(g.monthlyCents)}/month`;
      });
      return { intent, text: parts.join(' · '), link: { label: 'Open goals', route: '/goals' } };
    }
    case 'subscriptions': {
      const rec = findRecurring(data.transactions, ov.months).filter((r) => r.categoryId === 'subscriptions');
      if (!rec.length) return { intent, text: "I didn't find repeating subscription charges in your recent months." };
      const total = rec.reduce((s, r) => s + r.monthlyCents, 0);
      return { intent, text: `I found ${rec.length} repeating charges: ${rec.map((r) => `${r.description} ${fmt(r.monthlyCents)}`).join(', ')}. Together that's ${fmt(total)} a month or ${fmt(total * 12)} a year.` };
    }
    case 'income': {
      if (!ov.months.length) {
        return data.profile.monthlyIncomeCents > 0
          ? { intent, text: `Your profile says you take home about ${fmt(data.profile.monthlyIncomeCents)} a month. Once you have a complete month of transactions, I can compare it with your spending.` }
          : { intent, text: 'Add your monthly income in Settings, or record a paycheck as a transaction, and I can tell you more.', link: { label: 'Open settings', route: '/settings' } };
      }
      const note = ov.plannedIncomeMonths > 0 ? ` (${ov.plannedIncomeMonths} of those months use the monthly income from your profile because no income was recorded)` : '';
      return { intent, text: `Your average take-home income over the last ${ov.months.length} month${ov.months.length === 1 ? '' : 's'} was ${fmt(ov.avgIncomeCents)} a month${note}, and your average spending was ${fmt(ov.avgExpensesCents)}.` };
    }
    case 'tips': {
      const tips = buildInsights(data, currentMonth, 3);
      if (!tips.length) return { intent, text: 'Everything looks steady. Keep tracking and review your budget each month.' };
      return { intent, text: tips.map((t, i) => `${i + 1}. ${t.title} — ${t.body}`).join('\n') };
    }
    default:
      return { intent: 'fallback', text: "I'm a simple rule-based assistant, so I didn't catch that. Try asking about your score, spending, budget, savings, goals, debt or subscriptions." };
  }
}

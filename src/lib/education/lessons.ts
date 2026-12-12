/**
 * Basic financial education (docs/11 §7). Plain language, ~8th-grade reading level.
 * General educational information only — not individual advice. Sources are public agencies.
 */
export interface Lesson {
  id: string;
  emoji: string;
  title: string;
  minutes: number;
  summary: string;
  sections: { heading: string; body: string[] }[];
  takeaways: string[];
  tool?: { label: string; route: string };
  sources: string[];
}

/** Content last reviewed (docs/11 §7 asks for a review date on every lesson). */
export const LESSONS_REVIEWED = '2026-12-12';

export const LESSONS: Lesson[] = [
  {
    id: 'budgeting', emoji: '🧮', title: 'Budgeting basics', minutes: 4,
    summary: 'A budget is a plan for your money, so it goes where you want it to.',
    sections: [
      { heading: 'What is a budget?', body: ['A budget compares the money you expect to earn with the money you plan to spend and save each month. It is not about saying “no” to everything — it is about choosing what matters most to you.'] },
      { heading: 'The 50/30/20 guideline', body: ['One simple starting point splits take-home pay into three parts: about 50% for needs (rent, groceries, utilities, minimum debt payments), 30% for wants (dining out, hobbies, streaming) and 20% for savings and extra debt payments.', 'It is a rule of thumb, not a law. In high-cost cities, needs often take more than 50%. Adjust the split to your life.'] },
      { heading: 'Zero-based budgeting', body: ['Another method gives every dollar a job: income minus spending, saving and debt payments equals zero. It takes more effort but shows exactly where your money goes.'] },
      { heading: 'Make it stick', body: ['Track your spending for a month before setting limits. Review your budget once a month, and change categories that never fit — a budget that matches reality is one you will keep.'] },
    ],
    takeaways: ['Start by tracking what you actually spend.', 'Use 50/30/20 as a starting point, then adjust.', 'Review and adjust your budget every month.'],
    tool: { label: 'Open your budget', route: '/budget' },
    sources: ['Consumer Financial Protection Bureau (consumerfinance.gov) — budgeting tools', 'MyMoney.gov — Budget and save'],
  },
  {
    id: 'emergency-fund', emoji: '🛟', title: 'Emergency funds', minutes: 3,
    summary: 'A cash cushion protects you from surprise bills without new debt.',
    sections: [
      { heading: 'Why it matters', body: ['Cars break, people get sick and jobs change. Without savings, a surprise bill often ends up on a credit card with high interest.'] },
      { heading: 'How much?', body: ['Many guides suggest 3 to 6 months of essential expenses — the costs you must pay even in a hard month. If that feels big, start with a smaller target, like $500 or one month of essentials.'] },
      { heading: 'Where to keep it', body: ['Keep it somewhere safe and easy to reach, separate from your everyday account so you are not tempted to spend it — for example, an insured savings account.'] },
    ],
    takeaways: ['Start small; every bit helps.', 'Aim for 3–6 months of essential costs over time.', 'Automate a monthly transfer if you can.'],
    tool: { label: 'Emergency fund calculator', route: '/tools/emergency' },
    sources: ['Consumer Financial Protection Bureau — emergency savings resources', 'FDIC — deposit insurance basics'],
  },
  {
    id: 'apr-apy', emoji: '📐', title: 'Interest rates: APR vs. APY', minutes: 4,
    summary: 'APR tells you the yearly cost of borrowing; APY tells you what savings really earn.',
    sections: [
      { heading: 'APR — annual percentage rate', body: ['APR is the yearly cost of borrowing, including interest and some fees. U.S. lenders must disclose it under the Truth in Lending Act, so you can compare offers. A lower APR means cheaper borrowing.'] },
      { heading: 'APY — annual percentage yield', body: ['APY shows how much a savings account earns in a year once compounding is included. Because interest earns interest, APY is a bit higher than the simple rate. For example, 12% compounded monthly equals about 12.68% APY.'] },
      { heading: 'Credit cards', body: ['Many credit cards charge 20% APR or more. Paying only the minimum can take years and cost a lot of interest — try the credit card calculator to see the difference a bigger payment makes.'] },
    ],
    takeaways: ['Compare loans by APR; compare savings by APY.', 'High-APR debt is the most expensive kind to carry.', 'Compounding works for you when saving and against you when borrowing.'],
    tool: { label: 'Credit card calculator', route: '/tools/card' },
    sources: ['CFPB — What is APR?', 'Truth in Lending Act / Regulation Z (12 CFR 1026)'],
  },
  {
    id: 'debt', emoji: '🏔️', title: 'Paying off debt: snowball vs. avalanche', minutes: 4,
    summary: 'Two proven ways to organize extra payments — pick the one you will stick with.',
    sections: [
      { heading: 'First: pay every minimum', body: ['Always pay at least the minimum on every debt to avoid late fees and damage to your credit history. Then put any extra money toward one target debt at a time.'] },
      { heading: 'Avalanche', body: ['Target the debt with the highest APR first. Mathematically, this usually saves the most interest.'] },
      { heading: 'Snowball', body: ['Target the smallest balance first. You pay off a debt sooner, and that quick win can keep you motivated.'] },
      { heading: 'Roll it over', body: ['When one debt is paid off, add its payment to the next target. Your total monthly payment stays the same, but more of it attacks the balance.'] },
    ],
    takeaways: ['Pay all minimums, then focus extra money on one debt.', 'Avalanche usually saves the most interest; snowball gives faster wins.', 'If you are struggling, nonprofit credit counseling can help.'],
    tool: { label: 'Debt payoff planner', route: '/tools/debt' },
    sources: ['CFPB — debt repayment resources', 'FTC — choosing a credit counselor'],
  },
  {
    id: 'compound', emoji: '🌱', title: 'Compound growth and investing basics', minutes: 5,
    summary: 'Time and consistency are powerful — but investing always involves risk.',
    sections: [
      { heading: 'Compounding', body: ['When your money earns a return, and that return also earns a return, your savings can grow faster over time. Starting early matters more than starting big.'] },
      { heading: 'Risk and diversification', body: ['Investments can lose value. Spreading money across many investments (diversification) can reduce risk but never removes it. Higher possible returns usually come with higher risk.'] },
      { heading: 'Fees and inflation', body: ['Small fees add up over decades. Inflation also reduces what money can buy, so look at “real” returns after inflation.'] },
    ],
    takeaways: ['Start early and contribute regularly.', 'No return is guaranteed.', 'Watch fees and think about inflation.'],
    tool: { label: 'Compound growth calculator', route: '/tools/growth' },
    sources: ['Investor.gov (SEC) — compound interest calculator and investing basics'],
  },
  {
    id: 'credit-score', emoji: '📊', title: 'Understanding credit scores', minutes: 4,
    summary: 'What credit scores are, what affects them, and how to check your reports for free.',
    sections: [
      { heading: 'What is a credit score?', body: ['A credit score is a number that lenders use to estimate how likely you are to repay. Common models are FICO® and VantageScore®. Scores are built from your credit reports.'] },
      { heading: 'What affects it', body: ['Paying on time, keeping credit card balances low compared with your limits, the age of your accounts, the mix of credit types and recent applications all play a role.'] },
      { heading: 'Check your reports for free', body: ['You can get free credit reports from Equifax, Experian and TransUnion at AnnualCreditReport.com — the official site. Dispute errors you find.'] },
      { heading: 'FinWise health score ≠ credit score', body: ['The FinWise Financial Health Score is an educational indicator based only on the demo data in this app. It is not a credit score and is never shared with anyone.'] },
    ],
    takeaways: ['On-time payments matter most.', 'Keep card balances low.', 'Check your reports at AnnualCreditReport.com.'],
    sources: ['CFPB — credit reports and scores', 'AnnualCreditReport.com', 'FTC — free credit reports'],
  },
  {
    id: 'scams', emoji: '🛡️', title: 'Avoiding scams and fraud', minutes: 3,
    summary: 'Spot the warning signs and protect your money and identity.',
    sections: [
      { heading: 'Common red flags', body: ['Pressure to act right now, requests to pay with gift cards, wire transfers or crypto, “guaranteed” high returns, and messages asking for passwords or codes are all warning signs.'] },
      { heading: 'Protect yourself', body: ['Never share one-time codes or bank passwords. Contact companies using a phone number or website you find yourself, not the one in the message. Turn on two-factor authentication.'] },
      { heading: 'If it happens', body: ['Contact your bank right away and report fraud at ReportFraud.ftc.gov. For identity theft, use IdentityTheft.gov.'] },
    ],
    takeaways: ['Slow down when someone pressures you.', 'Never share passwords or codes.', 'Report scams to the FTC.'],
    sources: ['FTC — consumer advice on scams', 'CFPB — fraud and scams'],
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);

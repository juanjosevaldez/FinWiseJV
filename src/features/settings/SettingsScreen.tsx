import { useEffect, useState } from 'react';
import { RotateCcw, ShieldAlert, Sparkles, UserRound } from 'lucide-react';
import { useStore } from '../../app/store';
import { useThemeContext, type ThemePref } from '../../app/theme';
import { Card, Disclaimer, Field, MoneyInput, PageHeader, Segmented, Sheet } from '../../components/ui';
import { useToast } from '../../components/toast';
import { AboutCard } from '../../components/Credits';
import { centsToMajor, formatMoney, parseMoneyInput, type Cents } from '../../lib/finance/money';
import { currentBalance } from '../../lib/finance/metrics';
import { dayLabel } from '../../lib/data/dates';
import { NAME_MAX, PROFILE_MAX_CENTS } from '../../lib/data/storage';

type Confirm = null | 'empty' | 'demo';

const fmtInput = (c: Cents) => (c > 0 ? centsToMajor(c).toFixed(2) : '');

/** Parse an optional money field: '' → 0; invalid or too large → null. */
function parseOptional(v: string): Cents | null {
  if (!v.trim()) return 0 as Cents;
  const c = parseMoneyInput(v);
  return c === null || c > PROFILE_MAX_CENTS ? null : c;
}

export default function SettingsScreen({ path }: { path: string }) {
  const { data, dispatch, resetDemo, startEmpty, today } = useStore();
  const { pref, setPref } = useThemeContext();
  const toast = useToast();
  const [confirm, setConfirm] = useState<Confirm>(null);
  const p = data.profile;
  const [name, setName] = useState(p.name);
  const [balance, setBalance] = useState(fmtInput(p.startingBalanceCents));
  const [emergency, setEmergency] = useState(p.emergencySavingsCents === null ? '' : centsToMajor(p.emergencySavingsCents).toFixed(2));
  const [income, setIncome] = useState(fmtInput(p.monthlyIncomeCents));
  const [gross, setGross] = useState(fmtInput(p.grossMonthlyIncomeCents));
  const [err, setErr] = useState<Record<string, string>>({});
  const isDemo = data.mode === 'demo';

  useEffect(() => {
    setName(p.name);
    setBalance(fmtInput(p.startingBalanceCents));
    setEmergency(p.emergencySavingsCents === null ? '' : centsToMajor(p.emergencySavingsCents).toFixed(2));
    setIncome(fmtInput(p.monthlyIncomeCents));
    setGross(fmtInput(p.grossMonthlyIncomeCents));
    setErr({});
  }, [p]);

  // #/settings/profile and #/settings/about jump to their section.
  useEffect(() => {
    const id = path.split('/')[2];
    if (id === 'profile' || id === 'about') document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, [path]);

  const saveProfile = () => {
    const b = parseOptional(balance), i = parseOptional(income), g = parseOptional(gross);
    // Empty emergency savings = not set (null), which is different from an explicit 0.
    const es = emergency.trim() ? parseOptional(emergency) : null;
    const e: Record<string, string> = {};
    const bad = 'Enter an amount like 1250 or 1,250.00.';
    if (b === null) e.b = bad;
    if (i === null) e.i = bad;
    if (g === null) e.g = bad;
    if (emergency.trim() && es === null) e.e = bad;
    if (b === null || i === null || g === null || e.e) return setErr(e);
    // A new starting balance is "as of the end of today": only transactions after today change it.
    const balanceChanged = b !== p.startingBalanceCents;
    const balanceDate = balanceChanged ? today : p.balanceDate;
    const balanceNow = currentBalance({ ...data, profile: { ...p, startingBalanceCents: b, balanceDate } });
    // Emergency savings are part of the balance, so they can't be larger than it.
    if (es !== null && es > Math.max(0, balanceNow)) e.e = `Emergency savings are part of your balance, so they can't be more than ${formatMoney(Math.max(0, balanceNow) as Cents)}.`;
    setErr(e);
    if (e.e) return;
    dispatch({
      type: 'profile/set',
      profile: { name, startingBalanceCents: b, balanceDate, emergencySavingsCents: es, monthlyIncomeCents: i, grossMonthlyIncomeCents: g },
    });
    toast('Profile saved');
  };

  const errId = (k: string, id: string) => (err[k] ? `${id}-error` : `${id}-hint`);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" />

      <section id="profile" aria-labelledby="profile-title" className="card mb-5 scroll-mt-20 p-5">
        <h2 id="profile-title" className="section-title mb-1 flex items-center gap-2"><UserRound size={20} className="text-brand-800 dark:text-brand-400" aria-hidden /> Your profile</h2>
        <p className="caption mb-4">
          {isDemo
            ? `You're exploring the fictional demo household (${p.name || 'demo user'}). Edit these numbers to see how the score and insights react, or start your own profile below.`
            : 'These numbers personalize your dashboard, budget, score and recommendations.'}
        </p>
        <div role="note" className="mb-4 flex gap-3 rounded-2xl bg-amber-50 p-3.5 text-[15px] text-ink-900 dark:bg-amber-400/10 dark:text-slate-50">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-warning-700 dark:text-warning-400" aria-hidden />
          <div>
            <p className="font-semibold">Don't enter sensitive information</p>
            <p className="muted mt-0.5 text-sm">
              Use a first name or nickname and rounded amounts. Never enter account or card numbers, passwords, your Social Security number or other bank details.
              Everything is saved only in this browser — there is no account and nothing is sent anywhere.
            </p>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); saveProfile(); }} noValidate>
          <Field label="Name (optional)" htmlFor="p-name" hint="Used for your greeting on Home.">
            <input id="p-name" className="input" value={name} maxLength={NAME_MAX} autoComplete="off" onChange={(e) => setName(e.target.value)} aria-describedby="p-name-hint" placeholder="e.g. Sam" />
          </Field>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <Field label="Starting balance" htmlFor="p-b" error={err.b} hint={`Cash in checking and savings at the end of ${dayLabel(p.balanceDate)}. Only transactions after that day are added or subtracted.`}>
              <MoneyInput id="p-b" value={balance} onChange={setBalance} invalid={!!err.b} describedBy={errId('b', 'p-b')} />
            </Field>
            <Field label="Monthly income (take-home)" htmlFor="p-i" error={err.i} hint="After taxes. Used only for months with no income recorded — never added to recorded paychecks.">
              <MoneyInput id="p-i" value={income} onChange={setIncome} invalid={!!err.i} describedBy={errId('i', 'p-i')} />
            </Field>
          </div>
          <Field label="Emergency savings (optional)" htmlFor="p-e" error={err.e} hint="Money in your balance kept only for emergencies. It's part of your balance, not added to it. Leave empty if you don't have any set aside.">
            <MoneyInput id="p-e" value={emergency} onChange={setEmergency} invalid={!!err.e} describedBy={errId('e', 'p-e')} />
          </Field>
          <Field label="Gross monthly income (optional)" htmlFor="p-g" error={err.g} hint="Before taxes; used for debt-to-income. Leave empty to estimate from take-home pay.">
            <MoneyInput id="p-g" value={gross} onChange={setGross} invalid={!!err.g} describedBy={errId('g', 'p-g')} />
          </Field>
          <button type="submit" className="btn-primary">Save profile</button>
        </form>
      </section>

      <Card className="mb-5">
        <h2 className="section-title mb-3">Appearance</h2>
        <Segmented<ThemePref> label="Theme" value={pref} onChange={setPref} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Automatic' }]} />
      </Card>

      <Card className="mb-5">
        <h2 className="section-title mb-1">Your data</h2>
        <p className="caption mb-4">
          {isDemo ? 'You are using fictional demo data. ' : 'You are using your own profile. '}
          Everything stays in this browser (local storage). Clearing your browser data removes it.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className="btn-primary" onClick={() => setConfirm('empty')}><Sparkles size={18} aria-hidden /> Start with an empty profile</button>
          <button type="button" className="btn-secondary" onClick={() => setConfirm('demo')}><RotateCcw size={18} aria-hidden /> {isDemo ? 'Reset demo data' : 'Explore demo data'}</button>
        </div>
      </Card>

      <AboutCard />

      <Sheet open={confirm !== null} onClose={() => setConfirm(null)} title={confirm === 'empty' ? 'Start with an empty profile?' : isDemo ? 'Reset demo data?' : 'Explore demo data?'}
        footer={<><button type="button" className="btn-secondary flex-1" onClick={() => setConfirm(null)}>Cancel</button><button type="button" className="btn-primary flex-1" onClick={() => {
          if (confirm === 'empty') { startEmpty(); toast('Empty profile ready — add your numbers above'); }
          else { resetDemo(); toast('Demo data loaded'); }
          setConfirm(null);
        }}>{confirm === 'empty' ? 'Start fresh' : 'Load demo'}</button></>}>
        <p className="muted text-[15px]">
          {confirm === 'empty'
            ? 'This removes all transactions, budgets, goals and debts in this browser so you can enter your own. You can load the demo again at any time.'
            : 'This replaces everything in this browser — including any numbers you entered — with the fictional demo household.'}
        </p>
      </Sheet>
      <Disclaimer />
    </div>
  );
}

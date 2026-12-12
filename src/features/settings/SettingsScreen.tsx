import { useEffect, useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { useStore } from '../../app/store';
import { useThemeContext, type ThemePref } from '../../app/theme';
import { Card, Disclaimer, Field, MoneyInput, PageHeader, Segmented, Sheet } from '../../components/ui';
import { useToast } from '../../components/toast';
import { Logo } from '../../components/Logo';
import { centsToMajor, parseMoneyInput } from '../../lib/finance/money';

export default function SettingsScreen() {
  const { data, dispatch, resetDemo } = useStore();
  const { pref, setPref } = useThemeContext();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [savings, setSavings] = useState(centsToMajor(data.profile.liquidSavingsCents).toFixed(2));
  const [gross, setGross] = useState(centsToMajor(data.profile.grossMonthlyIncomeCents).toFixed(2));
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => {
    setSavings(centsToMajor(data.profile.liquidSavingsCents).toFixed(2));
    setGross(centsToMajor(data.profile.grossMonthlyIncomeCents).toFixed(2));
  }, [data.profile]);

  const saveProfile = () => {
    const s = parseMoneyInput(savings), g = parseMoneyInput(gross);
    const e: Record<string, string> = {};
    if (s === null) e.s = 'Enter a valid amount.';
    if (g === null) e.g = 'Enter a valid amount.';
    setErr(e);
    if (s === null || g === null) return;
    dispatch({ type: 'profile/set', liquidSavingsCents: s, grossMonthlyIncomeCents: g });
    toast('Demo profile updated');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" />
      <Card className="mb-5">
        <h2 className="section-title mb-3">Appearance</h2>
        <Segmented<ThemePref> label="Theme" value={pref} onChange={setPref} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Automatic' }]} />
      </Card>

      <Card className="mb-5">
        <h2 className="section-title mb-1">Demo profile</h2>
        <p className="caption mb-4">{data.profile.name} is a fictional person. Change these numbers to see how the score and insights react.</p>
        <form onSubmit={(e) => { e.preventDefault(); saveProfile(); }} noValidate>
          <div className="grid gap-x-3 sm:grid-cols-2">
            <Field label="Emergency savings" htmlFor="p-s" error={err.s}><MoneyInput id="p-s" value={savings} onChange={setSavings} invalid={!!err.s} /></Field>
            <Field label="Gross monthly income" htmlFor="p-g" error={err.g} hint="Before taxes; used for debt-to-income"><MoneyInput id="p-g" value={gross} onChange={setGross} invalid={!!err.g} describedBy="p-g-hint" /></Field>
          </div>
          <button type="submit" className="btn-primary">Save profile</button>
        </form>
      </Card>

      <Card className="mb-5">
        <h2 className="section-title mb-1">Demo data</h2>
        <p className="caption mb-4">All data is fictional and stays in this browser (local storage). Reset to start the demo fresh.</p>
        <button type="button" className="btn-secondary" onClick={() => setConfirm(true)}><RotateCcw size={18} aria-hidden /> Reset demo data</button>
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-3">
          <Logo size={40} />
          <div><h2 className="font-semibold">FinWise</h2><p className="caption">Your Money, Made Simple. · v0.1 MVP</p></div>
        </div>
        <p className="muted flex gap-2 text-[15px]"><ShieldCheck size={20} className="shrink-0 text-brand-800 dark:text-brand-400" aria-hidden /> No accounts, no bank connections, no tracking. FinWise never asks for real financial information.</p>
        <p className="caption mt-3">FinWise is an educational prototype built for a university course. It is not a bank, financial adviser or credit bureau, and nothing here is financial advice. The health score is not a credit score.</p>
      </Card>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?"
        footer={<><button type="button" className="btn-secondary flex-1" onClick={() => setConfirm(false)}>Cancel</button><button type="button" className="btn-primary flex-1" onClick={() => {
          resetDemo(); setConfirm(false); toast('Demo data restored');
        }}>Reset</button></>}>
        <p className="muted text-[15px]">This replaces your edits with the original fictional transactions, budgets, goals and debts.</p>
      </Sheet>
      <Disclaimer />
    </div>
  );
}

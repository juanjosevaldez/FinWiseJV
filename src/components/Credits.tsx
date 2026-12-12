import { ShieldCheck } from 'lucide-react';
import { href } from '../app/router';
import { Logo } from './Logo';

/** Creator credits shown in the footer and the About section. */
export const CREDITS = {
  creator: 'Juan Jose Valdez Lopez',
  school: 'Florida Atlantic University',
  program: "Master's in Business Analytics",
  course: 'Business Innovation with AI',
  copyright: '© 2026 FinWise',
} as const;

export const PROJECT_DESCRIPTION = `FinWise is an educational personal finance project developed for the ${CREDITS.course} course.`;

export function Footer() {
  return (
    <footer className="mt-10 border-t border-black/5 pt-5 text-center dark:border-white/10">
      <p className="caption">
        Created by <span className="font-semibold text-ink-900 dark:text-slate-100">{CREDITS.creator}</span>
      </p>
      <p className="caption">{CREDITS.school} — {CREDITS.program}</p>
      <p className="caption mt-1">
        {CREDITS.copyright} · <a href={href('/settings/about')} className="font-medium text-brand-800 underline-offset-2 hover:underline dark:text-brand-400">About</a>
      </p>
    </footer>
  );
}

export function AboutCard() {
  return (
    <section id="about" aria-labelledby="about-title" className="card scroll-mt-20 p-5">
      <div className="mb-3 flex items-center gap-3">
        <Logo size={40} />
        <div>
          <h2 id="about-title" className="font-semibold">About FinWise</h2>
          <p className="caption">Your Money, Made Simple. · v0.2</p>
        </div>
      </div>
      <p className="text-[15px]">{PROJECT_DESCRIPTION}</p>
      <dl className="mt-4 grid gap-3 text-[15px] sm:grid-cols-2">
        <div>
          <dt className="caption">Created by</dt>
          <dd className="font-semibold">{CREDITS.creator}</dd>
        </div>
        <div>
          <dt className="caption">Program</dt>
          <dd className="font-semibold">{CREDITS.school} — {CREDITS.program}</dd>
        </div>
      </dl>
      <p className="muted mt-4 flex gap-2 text-[15px]">
        <ShieldCheck size={20} className="shrink-0 text-brand-800 dark:text-brand-400" aria-hidden /> No accounts, no bank connections, no tracking. Everything stays in this browser.
      </p>
      <p className="caption mt-3">
        FinWise is not a bank, financial adviser or credit bureau, and nothing here is financial advice. The health score is not a credit score.
      </p>
      <p className="caption mt-3">{CREDITS.copyright}</p>
    </section>
  );
}

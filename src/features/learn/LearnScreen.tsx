import { ChevronRight, Clock, CheckCircle2 } from 'lucide-react';
import { href } from '../../app/router';
import { Card, Disclaimer, PageHeader } from '../../components/ui';
import { LESSONS, LESSONS_REVIEWED, lessonById } from '../../lib/education/lessons';

export default function LearnScreen({ path }: { path: string }) {
  const id = path.split('/')[2];
  const lesson = id ? lessonById(id) : undefined;
  if (lesson) {
    const idx = LESSONS.indexOf(lesson);
    const next = LESSONS[(idx + 1) % LESSONS.length]!;
    return (
      <article className="mx-auto max-w-2xl">
        <PageHeader back={{ label: 'Learn', to: '/learn' }} title={`${lesson.emoji} ${lesson.title}`} subtitle={<span className="inline-flex items-center gap-1.5"><Clock size={15} aria-hidden /> {lesson.minutes}-minute read</span>} />
        <p className="mb-6 text-[17px] leading-relaxed">{lesson.summary}</p>
        <div className="space-y-6">
          {lesson.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="mb-2 text-xl font-semibold tracking-tight">{s.heading}</h2>
              {s.body.map((p, i) => <p key={i} className="muted mb-3 text-[16px] leading-relaxed">{p}</p>)}
            </section>
          ))}
        </div>
        <Card className="mt-6 bg-brand-50 dark:bg-night-800">
          <h2 className="section-title mb-3">Key takeaways</h2>
          <ul className="space-y-2">
            {lesson.takeaways.map((t) => <li key={t} className="flex gap-2 text-[15px]"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand-800 dark:text-brand-400" aria-hidden /> {t}</li>)}
          </ul>
          {lesson.tool && <a href={href(lesson.tool.route)} className="btn-primary mt-4 w-full sm:w-auto">{lesson.tool.label}</a>}
        </Card>
        <section className="mt-6">
          <h2 className="caption mb-1 font-semibold uppercase tracking-wide">Sources</h2>
          <ul className="caption list-disc space-y-0.5 pl-5">{lesson.sources.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="caption mt-2">Last reviewed {LESSONS_REVIEWED}.</p>
        </section>
        <a href={href(`/learn/${next.id}`)} className="card mt-6 flex items-center gap-4 p-4 transition-shadow hover:shadow-lg">
          <span className="text-2xl" aria-hidden>{next.emoji}</span>
          <span className="flex-1"><span className="caption block">Next lesson</span><span className="font-semibold">{next.title}</span></span>
          <ChevronRight className="text-ink-500" aria-hidden />
        </a>
        <Disclaimer>General educational information, not individual financial, legal or tax advice.</Disclaimer>
      </article>
    );
  }
  return (
    <div>
      <PageHeader title="Learn" subtitle="Short, plain-language lessons on everyday money topics." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {LESSONS.map((l) => (
          <li key={l.id}>
            <a href={href(`/learn/${l.id}`)} className="card flex h-full items-start gap-4 p-4 transition-shadow hover:shadow-lg">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl dark:bg-night-800" aria-hidden>{l.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{l.title}</span>
                <span className="caption block">{l.summary}</span>
                <span className="caption mt-1 inline-flex items-center gap-1"><Clock size={13} aria-hidden /> {l.minutes} min</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <Disclaimer>General educational information, not individual financial, legal or tax advice.</Disclaimer>
    </div>
  );
}

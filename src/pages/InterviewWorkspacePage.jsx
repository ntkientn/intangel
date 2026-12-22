import { useLanguage } from '../context/LanguageContext';

export default function InterviewWorkspacePage() {
  const { t } = useLanguage();

  return (
    <section className="rounded-lg border border-royal-gold/60 bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-steel-blue">
        {t.placeholderBadge} · /workspace
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-midnight-navy">
        {t.pages.workspace.title}
      </h1>
      <p className="mt-2 text-sm text-midnight-navy/80">
        {t.pages.workspace.description}
      </p>
    </section>
  );
}

import { useLanguage } from '../context/LanguageContext';

export default function ProfileEditorPage() {
  const { t } = useLanguage();

  return (
    <section className="rounded-lg border border-steel-blue/30 bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-steel-blue">
        {t.placeholderBadge} · /profiles/edit
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-midnight-navy">
        {t.pages.editor.title}
      </h1>
      <p className="mt-2 text-sm text-midnight-navy/80">
        {t.pages.editor.description}
      </p>
    </section>
  );
}

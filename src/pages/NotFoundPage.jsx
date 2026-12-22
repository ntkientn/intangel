import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <section className="rounded-lg border border-steel-blue/30 bg-white p-6">
      <h1 className="text-2xl font-semibold text-midnight-navy">
        {t.pages.notFound.title}
      </h1>
      <p className="mt-2 text-sm text-midnight-navy/80">
        {t.pages.notFound.description}
      </p>
      <Link
        to="/profiles"
        className="mt-4 inline-block rounded-md bg-midnight-navy px-4 py-2 text-sm font-medium text-ivory hover:bg-midnight-navy/90"
      >
        {t.pages.notFound.backLink}
      </Link>
    </section>
  );
}

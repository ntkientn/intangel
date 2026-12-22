import { NavLink, Outlet } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function AppLayout() {
  const { language, setLanguage, t } = useLanguage();

  const navItems = [
    { to: '/login', label: t.nav.login },
    { to: '/profiles', label: t.nav.profiles },
    { to: '/profiles/edit', label: t.nav.editor },
    { to: '/workspace', label: t.nav.workspace },
  ];

  const getNavLinkClass = ({ isActive }) =>
    [
      'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
      isActive
        ? 'bg-royal-gold text-midnight-navy'
        : 'text-ivory/85 hover:bg-white/10 hover:text-ivory',
    ].join(' ');

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-midnight-navy">
      <header className="bg-midnight-navy text-ivory">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-lg font-semibold tracking-widest text-royal-gold">
                INTANGEL
              </span>
              <p className="hidden text-xs text-ivory/75 sm:block">
                {t.brandTagline}
              </p>
            </div>

            <div
              className="flex items-center gap-1 rounded-md border border-ivory/20 p-0.5"
              role="group"
              aria-label={t.languageLabel}
            >
              {['vi', 'en'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  aria-pressed={language === code}
                  className={[
                    'rounded px-2 py-1 text-xs font-semibold uppercase transition-colors',
                    language === code
                      ? 'bg-royal-gold text-midnight-navy'
                      : 'text-ivory/80 hover:text-ivory',
                  ].join(' ')}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <nav
            aria-label="Main navigation"
            className="flex flex-wrap gap-2"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/profiles'}
                className={getNavLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}

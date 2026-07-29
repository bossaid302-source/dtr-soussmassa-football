import Link from 'next/link';
import { defaultLocale } from '@/i18n';

async function getMessages(locale: string) {
  try {
    return (await import(`../../messages/${locale}.json`)).default;
  } catch {
    return (await import(`../../messages/${defaultLocale}.json`)).default;
  }
}

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const messages = await getMessages(locale);
  const t = (ns: string, key: string) => messages?.[ns]?.[key] ?? key;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-dark-800 via-dark-700 to-primary-900 football-pattern">
      {/* Decorative circles */}
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-lg px-6 text-center animate-fade-in">
        {/* Logo / Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-glow">
          <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5a17.92 17.92 0 01-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
          </svg>
        </div>

        <h1 className="mb-3 text-3xl font-extrabold text-white md:text-4xl">
          {t('app', 'title')}
        </h1>
        <p className="mb-10 text-lg text-primary-300/80">{t('app', 'subtitle')}</p>

        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href={`/${locale}/login`}
            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-4 text-lg font-bold text-white shadow-glow transition-all duration-300 hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:-translate-y-0.5"
          >
            <span className="relative z-10">{t('home', 'loginButton')}</span>
          </Link>
          <Link
            href={`/${locale}/public`}
            className="group rounded-xl border-2 border-white/20 px-8 py-4 text-lg font-bold text-white/90 backdrop-blur-sm transition-all duration-300 hover:border-accent/50 hover:bg-white/5 hover:text-accent-light hover:-translate-y-0.5"
          >
            {t('home', 'publicButton')}
          </Link>
        </div>

        <p className="mt-12 text-sm text-white/30">DTR Souss Massa &copy; 2025</p>
      </div>
    </main>
  );
}

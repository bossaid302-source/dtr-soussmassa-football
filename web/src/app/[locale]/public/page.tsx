'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

export default function PublicPage() {
  const params = useParams();
  const locale = params.locale as string;
  const tApp = useTranslations('app');
  const tHome = useTranslations('home');

  return (
    <main className="min-h-screen bg-surface">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-dark-800 via-dark-700 to-primary-900 football-pattern py-20">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center animate-fade-in">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-glow">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5a17.92 17.92 0 01-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
            </svg>
          </div>
          <h1 className="mb-3 text-3xl font-extrabold text-white md:text-5xl">{tApp('title')}</h1>
          <p className="mb-8 text-lg text-primary-300/80 md:text-xl">{tApp('subtitle')}</p>
          <Link
            href={`/${locale}/login`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 px-8 py-4 text-lg font-bold text-white shadow-glow transition-all duration-300 hover:from-primary-600 hover:to-primary-700 hover:shadow-xl hover:-translate-y-0.5"
          >
            {tHome('loginButton')}
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
          <Link
            href={`/${locale}/install`}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 px-6 py-3 text-sm font-bold text-white/80 backdrop-blur-sm transition-all duration-300 hover:border-accent/50 hover:bg-white/5 hover:text-accent-light hover:-translate-y-0.5"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3" />
            </svg>
            تثبيت التطبيق
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="mb-10 text-center text-2xl font-extrabold text-dark-700">الميزات الرئيسية</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: 'إدارة المنافسات', desc: 'متابعة شاملة للمسابقات والمجموعات والمباريات والنتائج', gradient: 'from-primary-500 to-primary-700', icon: 'M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-4.5A3.375 3.375 0 0019.875 10.875M16.5 18.75v-4.5m0 4.5v-1.5m-9-1.5v1.5m0-4.5v-4.5m0 4.5A3.375 3.375 0 007.875 10.875M4.125 14.25h9.75' },
            { title: 'قاعدة اللاعبين', desc: 'إدارة ملفات اللاعبين مع التقييمات والإحصائيات', gradient: 'from-blue-500 to-indigo-600', icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z' },
            { title: 'الانضمام للمنتخب', desc: 'متابعة لاعبي المنتخبات الوطنية والأحداث والبرامج', gradient: 'from-purple-500 to-purple-700', icon: 'M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z' },
          ].map((feature) => (
            <div key={feature.title} className="group rounded-2xl bg-white p-8 shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1">
              <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={feature.icon} />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-bold text-dark-700">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-dark-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200/60 bg-white py-8 text-center">
        <p className="text-sm text-dark-300">DTR Souss Massa &copy; {new Date().getFullYear()}</p>
      </footer>
    </main>
  );
}

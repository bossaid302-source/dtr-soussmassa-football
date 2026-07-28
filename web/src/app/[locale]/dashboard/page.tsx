'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';

interface DashboardStats {
  regions: number;
  clubs: number;
  competitions: number;
  activities: number;
  players: number;
  nationalTeams: number;
}

export default function DashboardPage() {
  const params = useParams();
  const locale = params.locale as string;
  const t = useTranslations('dashboard');
  const tNav = useTranslations('nav');
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    if (!token) return;
    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch(`${API}/regions`, { headers }).then((r) => r.json()),
      fetch(`${API}/clubs`, { headers }).then((r) => r.json()),
      fetch(`${API}/competitions`, { headers }).then((r) => r.json()),
      fetch(`${API}/activities`, { headers }).then((r) => r.json()),
      fetch(`${API}/players`, { headers }).then((r) => r.json()),
      fetch(`${API}/national-teams`, { headers }).then((r) => r.json()),
    ])
      .then(([regions, clubs, competitions, activities, players, nationalTeams]) => {
        setStats({
          regions: Array.isArray(regions) ? regions.length : 0,
          clubs: Array.isArray(clubs) ? clubs.length : 0,
          competitions: Array.isArray(competitions) ? competitions.length : 0,
          activities: Array.isArray(activities) ? activities.length : 0,
          players: Array.isArray(players) ? players.length : 0,
          nationalTeams: Array.isArray(nationalTeams) ? nationalTeams.length : 0,
        });
      })
      .catch(() => {});
  }, [token]);

  const cards = [
    { label: tNav('seasons'), value: stats?.competitions ?? '—', href: `/${locale}/dashboard/seasons`, gradient: 'from-emerald-500 to-emerald-700', icon: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5' },
    { label: tNav('competitions'), value: stats?.competitions ?? '—', href: `/${locale}/dashboard/competitions`, gradient: 'from-primary-500 to-primary-700', icon: 'M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-4.5A3.375 3.375 0 0019.875 10.875M16.5 18.75v-4.5m0 4.5v-1.5m-9-1.5v1.5m0-4.5v-4.5m0 4.5A3.375 3.375 0 007.875 10.875M4.125 14.25h9.75' },
    { label: tNav('activities'), value: stats?.activities ?? '—', href: `/${locale}/dashboard/activities`, gradient: 'from-amber-500 to-orange-600', icon: 'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z' },
    { label: tNav('players'), value: stats?.players ?? '—', href: `/${locale}/dashboard/players`, gradient: 'from-blue-500 to-indigo-600', icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z' },
    { label: tNav('nationalTeams'), value: stats?.nationalTeams ?? '—', href: `/${locale}/dashboard/national-teams`, gradient: 'from-purple-500 to-purple-700', icon: 'M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z' },
    { label: tNav('documents'), value: '—', href: `/${locale}/dashboard/documents`, gradient: 'from-rose-500 to-rose-700', icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z' },
  ];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-dark-700">{t('title')}</h1>
      <p className="mb-8 text-sm text-dark-300">{t('welcome')}</p>

      {/* Stat cards */}
      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 animate-slide-up"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-dark-400">{card.label}</p>
                <p className="mt-2 text-3xl font-extrabold text-dark-700">{card.value}</p>
              </div>
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={card.icon} />
                </svg>
              </div>
            </div>
            {/* Decorative gradient bar */}
            <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <h2 className="mb-4 text-lg font-bold text-dark-600">{t('quickLinks')}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: tNav('competitions'), href: `/${locale}/dashboard/competitions`, color: 'border-primary-200 hover:border-primary-400 hover:bg-primary-50/50' },
          { label: tNav('activities'), href: `/${locale}/dashboard/activities`, color: 'border-amber-200 hover:border-amber-400 hover:bg-amber-50/50' },
          { label: tNav('players'), href: `/${locale}/dashboard/players`, color: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50/50' },
          { label: tNav('calendar'), href: `/${locale}/dashboard/calendar`, color: 'border-purple-200 hover:border-purple-400 hover:bg-purple-50/50' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-xl border-2 bg-white p-4 text-sm font-medium text-dark-600 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${item.color}`}
          >
            {item.label} &rarr;
          </Link>
        ))}
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

export default function CalendarPage() {
  const t = useTranslations('nav');
  const { token } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    api
      .get<any[]>('/calendar', token)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">{t('calendar')}</h1>
      {loading ? (
        <p>...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-500">لا توجد أحداث مبرمجة قريبًا.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((ev) => (
            <li key={`${ev.source}-${ev.id}`} className="rounded-lg border bg-white p-4 shadow-sm">
              <p className="font-medium">{ev.title}</p>
              <p className="text-sm text-gray-500">
                {ev.source} — {new Date(ev.date).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

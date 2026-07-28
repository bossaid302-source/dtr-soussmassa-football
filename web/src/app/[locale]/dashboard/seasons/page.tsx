'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageCompetitions } from '@/lib/roles';

export default function SeasonsPage() {
  const tc = useTranslations('common');
  const { token, user } = useAuth();
  const canEdit = canManageCompetitions(user?.role);

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [form, setForm] = useState({ label: '', startDate: '', endDate: '' });

  const load = useCallback(async () => {
    if (!token) return;
    try { setItems(await api.seasons.list(token)); } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!token) return;
    const body = { ...form, startDate: new Date(form.startDate).toISOString(), endDate: new Date(form.endDate).toISOString() };
    if (modal?.data) await api.seasons.update(modal.data.id, body, token);
    else await api.seasons.create(body, token);
    setModal(null);
    setForm({ label: '', startDate: '', endDate: '' });
    await load();
  }

  async function remove(item: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.seasons.remove(item.id, token);
    await load();
  }

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">المواسم</h1>
        {canEdit && <button onClick={() => { setForm({ label: '', startDate: '', endDate: '' }); setModal({ type: 'season' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">إضافة موسم</button>}
      </div>

      <div className="space-y-2">
        {items.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : items.map((s) => (
          <div key={s.id} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{s.label}</p>
                <p className="text-sm text-gray-500">{new Date(s.startDate).toLocaleDateString()} → {new Date(s.endDate).toLocaleDateString()} — {s._count?.competitions ?? 0} منافسة</p>
              </div>
              {canEdit && <div className="flex gap-2"><button onClick={() => { setForm({ label: s.label, startDate: s.startDate?.split('T')[0] || '', endDate: s.endDate?.split('T')[0] || '' }); setModal({ type: 'season', data: s }); }} className="text-sm text-blue-600">{tc('edit')}</button><button onClick={() => remove(s)} className="text-sm text-red-600">{tc('delete')}</button></div>}
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal?.type === 'season'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : 'إضافة موسم'}>
        <FormField label="اسم الموسم" name="label" value={form.label} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required placeholder="مثال: 2025/2026" />
        <FormField label="تاريخ البداية" name="startDate" type="date" value={form.startDate} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label="تاريخ النهاية" name="endDate" type="date" value={form.endDate} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <button onClick={save} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

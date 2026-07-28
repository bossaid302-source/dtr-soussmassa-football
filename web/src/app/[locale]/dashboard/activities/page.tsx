'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageActivities } from '@/lib/roles';

export default function ActivitiesPage() {
  const t = useTranslations('activities');
  const tc = useTranslations('common');
  const { token, user } = useAuth();
  const canEdit = canManageActivities(user?.role);

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [form, setForm] = useState({ title: '', type: '', regionId: '' as any, startDate: '', endDate: '', description: '' });
  const [participantForm, setParticipantForm] = useState({ participantType: 'club', participantId: '' as any });

  const load = useCallback(async () => {
    if (!token) return;
    try { setItems(await api.activities.list({}, token)); } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!token) return;
    const body = { ...form, startDate: new Date(form.startDate).toISOString(), endDate: new Date(form.endDate).toISOString() };
    if (modal?.data) await api.activities.update(modal.data.id, body, token);
    else await api.activities.create(body, token);
    setModal(null);
    setForm({ title: '', type: '', regionId: '', startDate: '', endDate: '', description: '' });
    await load();
  }

  async function remove(item: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.activities.remove(item.id, token);
    await load();
  }

  async function addParticipant(activityId: number) {
    if (!token) return;
    await api.activities.addParticipant(activityId, { participantType: participantForm.participantType, participantId: Number(participantForm.participantId) }, token);
    setModal(null);
    const updated = await api.activities.get(activityId, token);
    setItems(prev => prev.map(i => i.id === activityId ? updated : i));
  }

  async function removeParticipant(activityId: number, pid: number) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.activities.removeParticipant(activityId, pid, token);
    const updated = await api.activities.get(activityId, token);
    setItems(prev => prev.map(i => i.id === activityId ? updated : i));
  }

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        {canEdit && <button onClick={() => { setForm({ title: '', type: '', regionId: '', startDate: '', endDate: '', description: '' }); setModal({ type: 'activity' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">{t('create')}</button>}
      </div>

      <div className="space-y-3">
        {items.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : items.map((a) => (
          <div key={a.id} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium">{a.title}</p>
                <p className="text-sm text-gray-500">{a.type} — {a.region?.name} — {new Date(a.startDate).toLocaleDateString()} إلى {new Date(a.endDate).toLocaleDateString()}</p>
                {a.description && <p className="mt-1 text-sm text-gray-600">{a.description}</p>}
              </div>
              {canEdit && <div className="flex gap-2"><button onClick={() => { setForm({ title: a.title, type: a.type, regionId: a.regionId || '', startDate: a.startDate?.split('T')[0] || '', endDate: a.endDate?.split('T')[0] || '', description: a.description || '' }); setModal({ type: 'activity', data: a }); }} className="text-sm text-blue-600">{tc('edit')}</button><button onClick={() => remove(a)} className="text-sm text-red-600">{tc('delete')}</button></div>}
            </div>
            {a.participants?.length > 0 && (
              <div className="mt-3 border-t pt-2">
                <p className="mb-1 text-xs font-medium text-gray-500">{t('participants')}:</p>
                <div className="flex flex-wrap gap-1">
                  {a.participants.map((p: any) => (
                    <span key={p.id} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs">
                      {p.participantType}#{p.participantId}
                      {canEdit && <button onClick={() => removeParticipant(a.id, p.id)} className="text-red-500">&times;</button>}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {canEdit && <button onClick={() => { setParticipantForm({ participantType: 'club', participantId: '' }); setModal({ type: 'participant', data: a }); }} className="mt-2 text-xs text-primary hover:underline">{t('addParticipant')}</button>}
          </div>
        ))}
      </div>

      <Modal open={modal?.type === 'activity'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('create')}>
        <FormField label={t('activityTitle')} name="title" value={form.title} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('type')} name="type" value={form.type} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required placeholder="مثال: أطباق كروية" />
        <FormField label={t('startDate')} name="startDate" type="date" value={form.startDate} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('endDate')} name="endDate" type="date" value={form.endDate} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('description')} name="description" type="textarea" value={form.description} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} />
        <button onClick={save} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      <Modal open={modal?.type === 'participant'} onClose={() => setModal(null)} title={t('addParticipant')}>
        <FormField label={t('participantType')} name="participantType" type="select" value={participantForm.participantType} onChange={(n, v) => setParticipantForm(p => ({ ...p, [n]: v }))} options={[{ value: 'club', label: t('club') }, { value: 'player', label: t('player') }, { value: 'coach', label: t('coach') }]} />
        <FormField label={t('participantId')} name="participantId" type="number" value={participantForm.participantId} onChange={(n, v) => setParticipantForm(p => ({ ...p, [n]: v }))} required />
        <button onClick={() => addParticipant(modal?.data?.id)} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

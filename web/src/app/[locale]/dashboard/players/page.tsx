'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManagePlayers, canDeletePlayers } from '@/lib/roles';

export default function PlayersPage() {
  const t = useTranslations('players');
  const tc = useTranslations('common');
  const { token, user } = useAuth();
  const canEdit = canManagePlayers(user?.role ?? null);
  const canDelete = canDeletePlayers(user?.role ?? null);

  const [items, setItems] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any | null>(null);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', birthdate: '', gender: 'M', clubId: '' as any, regionId: '' as any, position: '', guardianContact: '', notes: '' });
  const [evalForm, setEvalForm] = useState({ technicalScore: 0, physicalScore: 0, mentalScore: 0, overallRating: 0, comments: '' });
  const [filters, setFilters] = useState({ gender: '', ageCategory: '', status: '' });

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [players, regs, cls] = await Promise.all([
        api.players.list(filters, token),
        api.regions.list(),
        api.clubs.list(),
      ]);
      setItems(players);
      setRegions(regs);
      setClubs(cls);
    } finally { setLoading(false); }
  }, [token, filters]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!token) return;
    const body = { ...form, birthdate: new Date(form.birthdate).toISOString(), clubId: form.clubId ? Number(form.clubId) : undefined, regionId: form.regionId ? Number(form.regionId) : undefined };
    if (modal?.data) await api.players.update(modal.data.id, body, token);
    else await api.players.create(body, token);
    setModal(null);
    setForm({ firstName: '', lastName: '', birthdate: '', gender: 'M', clubId: '', regionId: '', position: '', guardianContact: '', notes: '' });
    await load();
  }

  async function remove(item: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.players.remove(item.id, token);
    if (detail?.id === item.id) setDetail(null);
    await load();
  }

  async function addEvaluation() {
    if (!token || !detail) return;
    await api.players.addEvaluation(detail.id, { ...evalForm, evaluatorId: user?.id }, token);
    setModal(null);
    const updated = await api.players.get(detail.id, token);
    setDetail(updated);
  }

  async function removeEvaluation(eid: number) {
    if (!token || !detail || !confirm(tc('confirmDelete'))) return;
    await api.players.removeEvaluation(detail.id, eid, token);
    const updated = await api.players.get(detail.id, token);
    setDetail(updated);
  }

  const statusColor: Record<string, string> = { 'en observation': 'text-yellow-600', retenu: 'text-green-600', rejeté: 'text-red-600' };

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  if (detail) {
    return (
      <div>
        <button onClick={() => setDetail(null)} className="mb-4 text-sm text-primary hover:underline">{tc('back')}</button>
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">{detail.firstName} {detail.lastName}</h2>
              <p className="text-sm text-gray-500">{detail.position} — <span className={statusColor[detail.status]}>{t(detail.status as any)}</span></p>
              <p className="text-sm text-gray-500">{detail.club?.name} — {detail.region?.name} — {t(detail.gender === 'M' ? 'male' : 'female')} — {detail.ageCategory}</p>
              {detail.guardianContact && <p className="text-sm text-gray-500">اتصال ولي الأمر: {detail.guardianContact}</p>}
            </div>
            {canEdit && <button onClick={() => { setForm({ firstName: detail.firstName, lastName: detail.lastName, birthdate: detail.birthdate?.split('T')[0] || '', gender: detail.gender, clubId: detail.clubId || '', regionId: detail.regionId || '', position: detail.position || '', guardianContact: detail.guardianContact || '', notes: detail.notes || '' }); setModal({ type: 'player', data: detail }); }} className="text-sm text-blue-600">{tc('edit')}</button>}
          </div>

          {detail.evaluations?.length > 0 && (
            <div className="mb-4">
              <h3 className="mb-2 font-medium">{t('evaluations')}</h3>
              <div className="space-y-2">
                {detail.evaluations.map((ev: any) => (
                  <div key={ev.id} className="rounded-lg border p-3 text-sm">
                    <p className="mb-1 text-gray-500">{new Date(ev.evalDate).toLocaleDateString()} — {ev.evaluator?.fullName}</p>
                    <div className="flex gap-4">
                      <span>تقني: {ev.technicalScore}</span><span>بدني: {ev.physicalScore}</span><span>ذهني: {ev.mentalScore}</span>
                      <span className="font-bold">عام: {ev.overallRating}</span>
                    </div>
                    {ev.comments && <p className="mt-1 text-gray-600">{ev.comments}</p>}
                    {canDelete && <button onClick={() => removeEvaluation(ev.id)} className="mt-1 text-xs text-red-600">{tc('delete')}</button>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {canEdit && <button onClick={() => { setEvalForm({ technicalScore: 0, physicalScore: 0, mentalScore: 0, overallRating: 0, comments: '' }); setModal({ type: 'evaluation' }); }} className="text-sm text-primary hover:underline">{t('addEvaluation')}</button>}
        </div>

        <Modal open={modal?.type === 'evaluation'} onClose={() => setModal(null)} title={t('addEvaluation')}>
          <FormField label={t('technicalScore')} name="technicalScore" type="number" value={evalForm.technicalScore} onChange={(n, v) => setEvalForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('physicalScore')} name="physicalScore" type="number" value={evalForm.physicalScore} onChange={(n, v) => setEvalForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('mentalScore')} name="mentalScore" type="number" value={evalForm.mentalScore} onChange={(n, v) => setEvalForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('overallRating')} name="overallRating" type="number" value={evalForm.overallRating} onChange={(n, v) => setEvalForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('comments')} name="comments" type="textarea" value={evalForm.comments} onChange={(n, v) => setEvalForm(p => ({ ...p, [n]: v }))} />
          <button onClick={addEvaluation} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
        </Modal>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        {canEdit && <button onClick={() => { setForm({ firstName: '', lastName: '', birthdate: '', gender: 'M', clubId: '', regionId: '', position: '', guardianContact: '', notes: '' }); setModal({ type: 'player' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">{t('create')}</button>}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        <select value={filters.gender} onChange={(e) => setFilters(p => ({ ...p, gender: e.target.value }))} className="rounded-lg border px-3 py-1.5 text-sm"><option value="">{tc('all')}</option><option value="M">{tc('male')}</option><option value="F">{tc('female')}</option></select>
        <select value={filters.ageCategory} onChange={(e) => setFilters(p => ({ ...p, ageCategory: e.target.value }))} className="rounded-lg border px-3 py-1.5 text-sm"><option value="">{tc('all')}</option><option value="U13">U13</option><option value="U15">U15</option><option value="U17">U17</option><option value="U19">U19</option><option value="SENIOR">Senior</option></select>
        <select value={filters.status} onChange={(e) => setFilters(p => ({ ...p, status: e.target.value }))} className="rounded-lg border px-3 py-1.5 text-sm"><option value="">{tc('all')}</option><option value="en observation">{t('en observation')}</option><option value="retenu">{t('retenu')}</option><option value="rejeté">{t('rejeté')}</option></select>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : items.map((p) => (
          <div key={p.id} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <button onClick={() => api.players.get(p.id, token ?? undefined).then(setDetail)} className="text-start">
                <p className="font-medium">{p.firstName} {p.lastName}</p>
                <p className="text-sm text-gray-500">{p.position} — <span className={statusColor[p.status]}>{t(p.status as any)}</span> — {p.club?.name}</p>
                <p className="text-xs text-gray-400">{p.ageCategory} — {t(p.gender === 'M' ? 'male' : 'female')}</p>
              </button>
              <div className="flex gap-2">
                {canEdit && <button onClick={() => { setForm({ firstName: p.firstName, lastName: p.lastName, birthdate: p.birthdate?.split('T')[0] || '', gender: p.gender, clubId: p.clubId || '', regionId: p.regionId || '', position: p.position || '', guardianContact: p.guardianContact || '', notes: p.notes || '' }); setModal({ type: 'player', data: p }); }} className="text-sm text-blue-600">{tc('edit')}</button>}
                {canDelete && <button onClick={() => remove(p)} className="text-sm text-red-600">{tc('delete')}</button>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal?.type === 'player'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('create')}>
        <FormField label={t('firstName')} name="firstName" value={form.firstName} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('lastName')} name="lastName" value={form.lastName} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('birthdate')} name="birthdate" type="date" value={form.birthdate} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={tc('gender')} name="gender" type="select" value={form.gender} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: 'M', label: tc('male') }, { value: 'F', label: tc('female') }]} />
        <FormField label={t('position')} name="position" value={form.position} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} />
        <FormField label={tc('club')} name="clubId" type="select" value={form.clubId} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: '', label: '--' }, ...clubs.map((c: any) => ({ value: c.id, label: c.name }))]} />
        <FormField label={tc('region')} name="regionId" type="select" value={form.regionId} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: '', label: '--' }, ...regions.map((r: any) => ({ value: r.id, label: r.name }))]} />
        <FormField label={t('guardianContact')} name="guardianContact" value={form.guardianContact} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} />
        <FormField label={t('notes')} name="notes" type="textarea" value={form.notes} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} />
        <button onClick={save} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

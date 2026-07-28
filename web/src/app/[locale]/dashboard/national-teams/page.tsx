'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageNationalTeamAdmin, canManageNationalTeamContent } from '@/lib/roles';

export default function NationalTeamsPage() {
  const t = useTranslations('nationalTeams');
  const tc = useTranslations('common');
  const { token } = useAuth();
  const { user } = useAuth();
  const canAdmin = canManageNationalTeamAdmin(user?.role ?? null);
  const canContent = canManageNationalTeamContent(user?.role ?? null);

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<any | null>(null);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [form, setForm] = useState({ name: '', gender: 'M', ageCategory: 'U15' });
  const [playerForm, setPlayerForm] = useState({ playerId: '' as any });
  const [staffForm, setStaffForm] = useState({ userId: '' as any, roleInTeam: 'coach' });
  const [eventForm, setEventForm] = useState({ type: 'entrainement', startAt: '', endAt: '', location: '', opponent: '', description: '' });
  const [progForm, setProgForm] = useState({ title: '', objectives: '', periodStart: '', periodEnd: '' });
  const [attendanceForm, setAttendanceForm] = useState({ personType: 'player', personId: '' as any, present: true });

  const load = useCallback(async () => {
    if (!token) return;
    try { setItems(await api.nationalTeams.list({}, token)); } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function saveTeam() {
    if (!token) return;
    if (modal?.data) await api.nationalTeams.update(modal.data.id, form, token);
    else await api.nationalTeams.create(form, token);
    setModal(null);
    setForm({ name: '', gender: 'M', ageCategory: 'U15' });
    await load();
  }

  async function removeTeam(team: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.nationalTeams.remove(team.id, token);
    if (detail?.id === team.id) setDetail(null);
    await load();
  }

  async function loadDetail(team: any) {
    if (!token) return;
    const d = await api.nationalTeams.get(team.id, token);
    setDetail(d);
  }

  async function addPlayer() {
    if (!token || !detail) return;
    await api.nationalTeams.addPlayer(detail.id, Number(playerForm.playerId), token);
    setModal(null);
    setPlayerForm({ playerId: '' });
    await loadDetail(detail);
  }

  async function removePlayer(pid: number) {
    if (!token || !detail || !confirm(tc('confirmDelete'))) return;
    await api.nationalTeams.removePlayer(detail.id, pid, token);
    await loadDetail(detail);
  }

  async function addStaffMember() {
    if (!token || !detail) return;
    await api.nationalTeams.addStaff(detail.id, { userId: Number(staffForm.userId), roleInTeam: staffForm.roleInTeam }, token);
    setModal(null);
    setStaffForm({ userId: '', roleInTeam: 'coach' });
    await loadDetail(detail);
  }

  async function removeStaff(sid: number) {
    if (!token || !detail || !confirm(tc('confirmDelete'))) return;
    await api.nationalTeams.removeStaff(detail.id, sid, token);
    await loadDetail(detail);
  }

  async function addEvent() {
    if (!token || !detail) return;
    await api.nationalTeams.addEvent(detail.id, { ...eventForm, startAt: new Date(eventForm.startAt).toISOString(), endAt: eventForm.endAt ? new Date(eventForm.endAt).toISOString() : undefined }, token);
    setModal(null);
    setEventForm({ type: 'entrainement', startAt: '', endAt: '', location: '', opponent: '', description: '' });
    await loadDetail(detail);
  }

  async function removeEvent(eid: number) {
    if (!token || !detail || !confirm(tc('confirmDelete'))) return;
    await api.nationalTeams.removeEvent(eid, token);
    await loadDetail(detail);
  }

  async function addProgram() {
    if (!token || !detail) return;
    await api.nationalTeams.addProgram(detail.id, { ...progForm, periodStart: new Date(progForm.periodStart).toISOString(), periodEnd: new Date(progForm.periodEnd).toISOString() }, token);
    setModal(null);
    setProgForm({ title: '', objectives: '', periodStart: '', periodEnd: '' });
    await loadDetail(detail);
  }

  async function removeProgram(pid: number) {
    if (!token || !detail || !confirm(tc('confirmDelete'))) return;
    await api.nationalTeams.removeProgram(pid, token);
    await loadDetail(detail);
  }

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  if (detail) {
    return (
      <div>
        <button onClick={() => setDetail(null)} className="mb-4 text-sm text-primary hover:underline">{tc('back')}</button>
        <div className="rounded-lg border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold">{detail.name}</h2>
              <p className="text-sm text-gray-500">{detail.gender === 'M' ? 'ذكور' : 'إناث'} — {detail.ageCategory}</p>
            </div>
            {canAdmin && <div className="flex gap-2"><button onClick={() => { setForm({ name: detail.name, gender: detail.gender, ageCategory: detail.ageCategory }); setModal({ type: 'team', data: detail }); }} className="text-sm text-blue-600">{tc('edit')}</button><button onClick={() => removeTeam(detail)} className="text-sm text-red-600">{tc('delete')}</button></div>}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between"><h3 className="font-medium">{t('roster')}</h3>{canContent && <button onClick={() => { setPlayerForm({ playerId: '' }); setModal({ type: 'player' }); }} className="text-xs text-primary hover:underline">{t('addPlayer')}</button>}</div>
              {detail.players?.length === 0 ? <p className="text-sm text-gray-500">لا يوجد لاعبون.</p> : (
                <ul className="space-y-1">
                  {detail.players.map((p: any) => (
                    <li key={p.id} className="flex items-center justify-between rounded border p-2 text-sm">
                      <span>{p.player?.firstName} {p.player?.lastName} ({p.status})</span>
                      {canContent && <button onClick={() => removePlayer(p.playerId)} className="text-xs text-red-600">&times;</button>}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between"><h3 className="font-medium">{t('staff')}</h3>{canAdmin && <button onClick={() => { setStaffForm({ userId: '', roleInTeam: 'coach' }); setModal({ type: 'staff' }); }} className="text-xs text-primary hover:underline">{t('addStaff')}</button>}</div>
              {detail.staff?.length === 0 ? <p className="text-sm text-gray-500">لا يوجد طاقم.</p> : (
                <ul className="space-y-1">
                  {detail.staff.map((s: any) => (
                    <li key={s.id} className="flex items-center justify-between rounded border p-2 text-sm">
                      <span>{s.user?.fullName} — {t(s.roleInTeam as any)}</span>
                      {canAdmin && <button onClick={() => removeStaff(s.id)} className="text-xs text-red-600">&times;</button>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between"><h3 className="font-medium">{t('events')}</h3>{canContent && <button onClick={() => { setEventForm({ type: 'entrainement', startAt: '', endAt: '', location: '', opponent: '', description: '' }); setModal({ type: 'event' }); }} className="text-xs text-primary hover:underline">{t('addEvent')}</button>}</div>
            {detail.events?.length === 0 ? <p className="text-sm text-gray-500">لا توجد أحداث.</p> : (
              <ul className="space-y-1">
                {detail.events.map((e: any) => (
                  <li key={e.id} className="flex items-center justify-between rounded border p-2 text-sm">
                    <span>{t(e.type as any)} — {new Date(e.startAt).toLocaleDateString()} {e.location && `— ${e.location}`} {e.opponent && `ضد ${e.opponent}`}</span>
                    {canContent && <button onClick={() => removeEvent(e.id)} className="text-xs text-red-600">{tc('delete')}</button>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between"><h3 className="font-medium">{t('programs')}</h3>{canContent && <button onClick={() => { setProgForm({ title: '', objectives: '', periodStart: '', periodEnd: '' }); setModal({ type: 'program' }); }} className="text-xs text-primary hover:underline">{t('addProgram')}</button>}</div>
            {detail.programs?.length === 0 ? <p className="text-sm text-gray-500">لا توجد برامج.</p> : (
              <ul className="space-y-1">
                {detail.programs.map((p: any) => (
                  <li key={p.id} className="flex items-center justify-between rounded border p-2 text-sm">
                    <span>{p.title} — {new Date(p.periodStart).toLocaleDateString()} إلى {new Date(p.periodEnd).toLocaleDateString()}</span>
                    {canAdmin && <button onClick={() => removeProgram(p.id)} className="text-xs text-red-600">{tc('delete')}</button>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Sub modals */}
        <Modal open={modal?.type === 'player'} onClose={() => setModal(null)} title={t('addPlayer')}>
          <FormField label={t('playerId')} name="playerId" type="number" value={playerForm.playerId} onChange={(n, v) => setPlayerForm(p => ({ ...p, [n]: v }))} required />
          <button onClick={addPlayer} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
        </Modal>

        <Modal open={modal?.type === 'staff'} onClose={() => setModal(null)} title={t('addStaff')}>
          <FormField label={t('userId')} name="userId" type="number" value={staffForm.userId} onChange={(n, v) => setStaffForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('roleInTeam')} name="roleInTeam" type="select" value={staffForm.roleInTeam} onChange={(n, v) => setStaffForm(p => ({ ...p, [n]: v }))} options={[{ value: 'coach', label: t('coach') }, { value: 'assistant', label: t('assistant') }, { value: 'medic', label: t('medic') }]} />
          <button onClick={addStaffMember} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
        </Modal>

        <Modal open={modal?.type === 'event'} onClose={() => setModal(null)} title={t('addEvent')}>
          <FormField label={t('eventType')} name="type" type="select" value={eventForm.type} onChange={(n, v) => setEventForm(p => ({ ...p, [n]: v }))} options={[{ value: 'match', label: t('match') }, { value: 'entrainement', label: t('entrainement') }, { value: 'stage', label: t('stage') }, { value: 'rassemblement', label: t('rassemblement') }]} />
          <FormField label={t('startAt')} name="startAt" type="datetime-local" value={eventForm.startAt} onChange={(n, v) => setEventForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('endAt')} name="endAt" type="datetime-local" value={eventForm.endAt} onChange={(n, v) => setEventForm(p => ({ ...p, [n]: v }))} />
          <FormField label={t('location')} name="location" value={eventForm.location} onChange={(n, v) => setEventForm(p => ({ ...p, [n]: v }))} />
          <FormField label={t('opponent')} name="opponent" value={eventForm.opponent} onChange={(n, v) => setEventForm(p => ({ ...p, [n]: v }))} />
          <FormField label={tc('description')} name="description" type="textarea" value={eventForm.description} onChange={(n, v) => setEventForm(p => ({ ...p, [n]: v }))} />
          <button onClick={addEvent} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
        </Modal>

        <Modal open={modal?.type === 'program'} onClose={() => setModal(null)} title={t('addProgram')}>
          <FormField label={tc('name')} name="title" value={progForm.title} onChange={(n, v) => setProgForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('objectives')} name="objectives" type="textarea" value={progForm.objectives} onChange={(n, v) => setProgForm(p => ({ ...p, [n]: v }))} />
          <FormField label={t('periodStart')} name="periodStart" type="date" value={progForm.periodStart} onChange={(n, v) => setProgForm(p => ({ ...p, [n]: v }))} required />
          <FormField label={t('periodEnd')} name="periodEnd" type="date" value={progForm.periodEnd} onChange={(n, v) => setProgForm(p => ({ ...p, [n]: v }))} required />
          <button onClick={addProgram} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
        </Modal>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        {canAdmin && <button onClick={() => { setForm({ name: '', gender: 'M', ageCategory: 'U15' }); setModal({ type: 'team' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">{t('create')}</button>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : items.map((team) => (
          <button key={team.id} onClick={() => loadDetail(team)} className="rounded-lg border bg-white p-4 text-start shadow-sm hover:border-primary">
            <p className="font-medium">{team.name}</p>
            <p className="text-sm text-gray-500">{team.gender === 'M' ? 'ذكور' : 'إناث'} — {team.ageCategory}</p>
          </button>
        ))}
      </div>

      <Modal open={modal?.type === 'team'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('create')}>
        <FormField label={t('name')} name="name" value={form.name} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={tc('gender')} name="gender" type="select" value={form.gender} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: 'M', label: tc('male') }, { value: 'F', label: tc('female') }]} />
        <FormField label={t('ageCategory')} name="ageCategory" type="select" value={form.ageCategory} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: 'U13', label: 'U13' }, { value: 'U15', label: 'U15' }, { value: 'U17', label: 'U17' }, { value: 'U19', label: 'U19' }, { value: 'SENIOR', label: 'Senior' }]} />
        <button onClick={saveTeam} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

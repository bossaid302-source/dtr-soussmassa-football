'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageCompetitions } from '@/lib/roles';

export default function CompetitionsPage() {
  const t = useTranslations('competitions');
  const tc = useTranslations('common');
  const { token, user } = useAuth();

  const [comps, setComps] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selComp, setSelComp] = useState<any | null>(null);
  const [groups, setGroups] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [standings, setStandings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'groups' | 'matches' | 'standings'>('groups');

  const canEdit = canManageCompetitions(user?.role);

  // Generate matches modal state
  const [genForm, setGenForm] = useState({ startDate: '', intervalDays: 7 });
  const [genModal, setGenModal] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Modal states
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);

  // Comp form
  const [compForm, setCompForm] = useState({ name: '', category: '', type: 'LIGUE', seasonId: 1 });
  const [groupForm, setGroupForm] = useState({ name: '' });
  const [teamForm, setTeamForm] = useState({ clubId: 0 });
  const [matchForm, setMatchForm] = useState({ homeTeamId: 0, awayTeamId: 0, matchday: 1, scheduledAt: '', venue: '' });
  const [resultForm, setResultForm] = useState({ homeScore: 0, awayScore: 0, referee: '', notes: '' });

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [c, cl] = await Promise.all([
        api.competitions.list(token),
        api.clubs.list(),
      ]);
      setComps(c);
      setClubs(cl);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadGroupData = useCallback(async (comp: any) => {
    if (!token || !comp) return;
    setSelComp(comp);
    const gs = comp.groups || [];
    setGroups(gs);
    if (gs.length > 0) {
      const allMatches: any[] = [];
      const allStandings: any[] = [];
      for (const g of gs) {
        const [m, s] = await Promise.all([
          api.groups.matches(g.id, token),
          api.groups.standings(g.id, token),
        ]);
        allMatches.push(...m);
        allStandings.push(...s);
      }
      setMatches(allMatches);
      setStandings(allStandings);
    } else {
      setMatches([]);
      setStandings([]);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function saveComp() {
    if (!token) return;
    if (modal?.data) {
      await api.competitions.update(modal.data.id, compForm, token);
    } else {
      await api.competitions.create(compForm as any, token);
    }
    setModal(null);
    setCompForm({ name: '', category: '', type: 'LIGUE', seasonId: 1 });
    await load();
  }

  async function deleteComp(comp: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.competitions.remove(comp.id, token);
    if (selComp?.id === comp.id) setSelComp(null);
    await load();
  }

  function editComp(comp: any) {
    setCompForm({ name: comp.name, category: comp.category, type: comp.type, seasonId: comp.seasonId });
    setModal({ type: 'comp', data: comp });
  }

  async function saveGroup() {
    if (!token || !selComp) return;
    if (modal?.data) {
      await api.groups.update(modal.data.id, groupForm.name, token);
    } else {
      await api.competitions.addGroup(selComp.id, groupForm.name, token);
    }
    setModal(null);
    setGroupForm({ name: '' });
    const comp = await api.competitions.get(selComp.id, token);
    await loadGroupData(comp);
  }

  async function deleteGroup(g: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.groups.remove(g.id, token);
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  async function saveTeam() {
    if (!token || !modal?.data) return;
    await api.groups.addTeam(modal.data.id, teamForm.clubId, token);
    setModal(null);
    setTeamForm({ clubId: 0 });
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  async function removeTeam(teamId: number) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.teams.remove(teamId, token);
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  async function saveMatch() {
    if (!token) return;
    await api.matches.create({ ...matchForm, groupId: modal?.data?.groupId, scheduledAt: new Date(matchForm.scheduledAt).toISOString() }, token);
    setModal(null);
    setMatchForm({ homeTeamId: 0, awayTeamId: 0, matchday: 1, scheduledAt: '', venue: '' });
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  async function deleteMatch(m: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.matches.remove(m.id, token);
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  async function saveResult() {
    if (!token || !modal?.data) return;
    await api.matches.setResult(modal.data.id, resultForm, token);
    setModal(null);
    setResultForm({ homeScore: 0, awayScore: 0, referee: '', notes: '' });
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  async function deleteResult(m: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.matches.removeResult(m.id, token);
    const comp = await api.competitions.get(selComp!.id, token);
    await loadGroupData(comp);
  }

  const statusColor: Record<string, string> = { PROGRAMMEE: 'text-blue-600', JOUEE: 'text-green-600', REPORTEE: 'text-yellow-600', ANNULEE: 'text-red-600' };

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        {canEdit && (
          <button onClick={() => { setCompForm({ name: '', category: '', type: 'LIGUE', seasonId: 1 }); setModal({ type: 'comp' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">
            {t('create')}
          </button>
        )}
      </div>

      {/* Competition list */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {comps.map((c) => (
          <button key={c.id} onClick={() => loadGroupData(c)} className={`rounded-lg border bg-white p-4 text-start shadow-sm hover:border-primary ${selComp?.id === c.id ? 'border-primary ring-1 ring-primary' : ''}`}>
            <p className="font-medium">{c.name}</p>
            <p className="text-sm text-gray-500">{c.category} — {t(c.type as any)}</p>
            {canEdit && (
              <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => editComp(c)} className="text-xs text-blue-600 hover:underline">{tc('edit')}</button>
                <button onClick={() => deleteComp(c)} className="text-xs text-red-600 hover:underline">{tc('delete')}</button>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Selected competition detail */}
      {selComp && (
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">{selComp.name}</h2>
            <div className="flex gap-2">
              {['groups', 'matches', 'standings'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab as any)} className={`rounded-md px-3 py-1.5 text-sm ${activeTab === tab ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {t(tab as any)}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'groups' && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-medium">{t('groups')}</h3>
                <div className="flex gap-2">
                  {canEdit && <button onClick={() => { setGroupForm({ name: '' }); setModal({ type: 'group' }); }} className="text-sm text-primary hover:underline">{t('addGroup')}</button>}
                  {canEdit && groups.length > 0 && <button onClick={() => { setGenForm({ startDate: '', intervalDays: 7 }); setGenModal(true); }} className="text-sm text-green-600 hover:underline">توليد المباريات</button>}
                </div>
              </div>
              {groups.length === 0 ? <p className="text-gray-500">{t('noGroups')}</p> : (
                <div className="space-y-4">
                  {groups.map((g) => (
                    <div key={g.id} className="rounded-lg border p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-medium">{g.name}</span>
                        {canEdit && <div className="flex gap-2"><button onClick={() => { setGroupForm({ name: g.name }); setModal({ type: 'group', data: g }); }} className="text-xs text-blue-600">{tc('edit')}</button><button onClick={() => deleteGroup(g)} className="text-xs text-red-600">{tc('delete')}</button></div>}
                      </div>
                      <div className="mb-2 flex flex-wrap gap-1">
                        {g.teams?.map((t: any) => (
                          <span key={t.id} className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs">
                            {t.club?.name}
                            {canEdit && <button onClick={() => removeTeam(t.id)} className="text-red-500">&times;</button>}
                          </span>
                        ))}
                      </div>
                      {canEdit && <button onClick={() => { setTeamForm({ clubId: 0 }); setModal({ type: 'team', data: g }); }} className="text-xs text-primary hover:underline">{t('addTeam')}</button>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'matches' && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-medium">{t('matches')}</h3>
                {canEdit && <button onClick={() => { setMatchForm({ homeTeamId: 0, awayTeamId: 0, matchday: 1, scheduledAt: '', venue: '' }); setModal({ type: 'match', data: { groupId: groups[0]?.id } }); }} className="text-sm text-primary hover:underline">{t('addMatch')}</button>}
              </div>
              {matches.length === 0 ? <p className="text-gray-500">{t('noMatches')}</p> : (
                <ul className="space-y-2">
                  {matches.map((m) => (
                    <li key={m.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="font-medium">{m.homeTeam?.club?.name} {m.result ? `${m.result.homeScore} - ${m.result.awayScore}` : 'vs'} {m.awayTeam?.club?.name}</p>
                        <p className="text-xs text-gray-500">{t('matchday')} {m.matchday} — {new Date(m.scheduledAt).toLocaleString()} {m.venue && `— ${m.venue}`}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-medium ${statusColor[m.status] || ''}`}>{t(m.status)}</span>
                        {canEdit && !m.result && <button onClick={() => { setResultForm({ homeScore: 0, awayScore: 0, referee: '', notes: '' }); setModal({ type: 'result', data: m }); }} className="text-xs text-green-600 hover:underline">{t('enterResult')}</button>}
                        {canEdit && m.result && <button onClick={() => deleteResult(m)} className="text-xs text-red-600 hover:underline">{t('removeResult')}</button>}
                        {canEdit && <button onClick={() => deleteMatch(m)} className="text-xs text-red-600 hover:underline">{tc('delete')}</button>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === 'standings' && (
            <div>
              <h3 className="mb-3 font-medium">{t('standings')}</h3>
              {standings.length === 0 ? <p className="text-gray-500">{t('noStandings')}</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b bg-gray-50 text-gray-600">
                      <th className="p-2 text-start">{t('rank')}</th><th className="p-2 text-start">{t('name')}</th><th className="p-2 text-center">{t('played')}</th><th className="p-2 text-center">{t('won')}</th><th className="p-2 text-center">{t('draw')}</th><th className="p-2 text-center">{t('lost')}</th><th className="p-2 text-center">{t('gf')}</th><th className="p-2 text-center">{t('ga')}</th><th className="p-2 text-center">{t('gd')}</th><th className="p-2 text-center">{t('points')}</th>
                    </tr></thead>
                    <tbody>{standings.map((s) => (
                      <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="p-2">{s.rank}</td><td className="p-2 font-medium">{s.team?.club?.name}</td>
                        <td className="p-2 text-center">{s.played}</td><td className="p-2 text-center">{s.won}</td><td className="p-2 text-center">{s.draw}</td><td className="p-2 text-center">{s.lost}</td>
                        <td className="p-2 text-center">{s.goalsFor}</td><td className="p-2 text-center">{s.goalsAgainst}</td><td className="p-2 text-center">{s.goalsFor - s.goalsAgainst}</td>
                        <td className="p-2 text-center font-bold">{s.points}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <Modal open={modal?.type === 'comp'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('create')}>
        <FormField label={t('name')} name="name" value={compForm.name} onChange={(n, v) => setCompForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('category')} name="category" value={compForm.category} onChange={(n, v) => setCompForm(p => ({ ...p, [n]: v }))} required placeholder="مثال: U15 Garçons" />
        <FormField label={t('type')} name="type" type="select" value={compForm.type} onChange={(n, v) => setCompForm(p => ({ ...p, [n]: v }))} options={[{ value: 'LIGUE', label: t('LIGUE') }, { value: 'COUPE', label: t('COUPE') }, { value: 'TOURNOI', label: t('TOURNOI') }]} />
        <FormField label={t('season')} name="seasonId" type="number" value={compForm.seasonId} onChange={(n, v) => setCompForm(p => ({ ...p, [n]: v }))} required />
        <button onClick={saveComp} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      <Modal open={modal?.type === 'group'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('addGroup')}>
        <FormField label={t('groupName')} name="name" value={groupForm.name} onChange={(n, v) => setGroupForm(p => ({ ...p, [n]: v }))} required />
        <button onClick={saveGroup} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      <Modal open={modal?.type === 'team'} onClose={() => setModal(null)} title={t('addTeam')}>
        <FormField label={t('selectClub')} name="clubId" type="select" value={teamForm.clubId} onChange={(n, v) => setTeamForm(p => ({ ...p, [n]: Number(v) }))} options={clubs.map((c: any) => ({ value: c.id, label: c.name }))} />
        <button onClick={saveTeam} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      <Modal open={modal?.type === 'match'} onClose={() => setModal(null)} title={t('addMatch')}>
        <FormField label={t('matchday')} name="matchday" type="number" value={matchForm.matchday} onChange={(n, v) => setMatchForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('scheduledAt')} name="scheduledAt" type="datetime-local" value={matchForm.scheduledAt} onChange={(n, v) => setMatchForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('venue')} name="venue" value={matchForm.venue} onChange={(n, v) => setMatchForm(p => ({ ...p, [n]: v }))} />
        {groups.map(g => (
          <div key={g.id} className="mb-2 rounded border p-2">
            <p className="mb-1 text-xs font-bold text-gray-500">{g.name}</p>
            {g.teams?.map((t: any) => (
              <label key={t.id} className="flex items-center gap-2 text-sm">
                <input type="radio" name="homeTeam" checked={matchForm.homeTeamId === t.id} onChange={() => setMatchForm(p => ({ ...p, homeTeamId: t.id }))} />
                {t.club?.name} (مضيف)
              </label>
            ))}
            {g.teams?.map((t: any) => (
              <label key={t.id} className="flex items-center gap-2 text-sm">
                <input type="radio" name="awayTeam" checked={matchForm.awayTeamId === t.id} onChange={() => setMatchForm(p => ({ ...p, awayTeamId: t.id }))} />
                {t.club?.name} (ضيف)
              </label>
            ))}
          </div>
        ))}
        <button onClick={saveMatch} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      <Modal open={modal?.type === 'result'} onClose={() => setModal(null)} title={t('enterResult')}>
        <FormField label={t('homeScore')} name="homeScore" type="number" value={resultForm.homeScore} onChange={(n, v) => setResultForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('awayScore')} name="awayScore" type="number" value={resultForm.awayScore} onChange={(n, v) => setResultForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('referee')} name="referee" value={resultForm.referee} onChange={(n, v) => setResultForm(p => ({ ...p, [n]: v }))} />
        <FormField label={t('notes')} name="notes" type="textarea" value={resultForm.notes} onChange={(n, v) => setResultForm(p => ({ ...p, [n]: v }))} />
        <button onClick={saveResult} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      {/* Generate matches modal */}
      <Modal open={genModal} onClose={() => setGenModal(false)} title="توليد جدول المباريات">
        <p className="mb-3 text-sm text-gray-600">سيتم توليد مباريات ذهاب وإياب لجميع المجموعات. المباريات الحالية سيتم حذفها.</p>
        {groups.map((g) => (
          <p key={g.id} className="mb-1 text-xs text-gray-500">• {g.name}: {g.teams?.length} فريق{g.teams?.length > 0 ? ` — ${g.teams.map((t: any) => t.club?.name).join('، ')}` : ''}</p>
        ))}
        <FormField label="تاريخ أول مباراة" name="startDate" type="date" value={genForm.startDate} onChange={(n, v) => setGenForm(p => ({ ...p, [n]: v }))} required />
        <FormField label="الفاصل بين الجولات (أيام)" name="intervalDays" type="number" value={genForm.intervalDays} onChange={(n, v) => setGenForm(p => ({ ...p, [n]: v }))} required />
        <button onClick={async () => {
          if (!token) return;
          setGenerating(true);
          try {
            for (const g of groups) {
              await api.post(`/groups/${g.id}/generate-matches`, { startDate: genForm.startDate, intervalDays: genForm.intervalDays }, token);
            }
            const comp = await api.competitions.get(selComp!.id, token);
            await loadGroupData(comp);
            setGenModal(false);
          } finally {
            setGenerating(false);
          }
        }} disabled={generating} className="w-full rounded-md bg-green-600 py-2 text-white hover:opacity-90">
          {generating ? 'جارٍ التوليد...' : 'توليد المباريات'}
        </button>
      </Modal>
    </div>
  );
}

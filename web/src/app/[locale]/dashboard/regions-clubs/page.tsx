'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageRegionsClubs } from '@/lib/roles';

export default function RegionsClubsPage() {
  const t = useTranslations('regionsClubs');
  const tc = useTranslations('common');
  const { token, user } = useAuth();
  const canEdit = canManageRegionsClubs(user?.role);

  const [regions, setRegions] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [regionForm, setRegionForm] = useState({ name: '' });
  const [clubForm, setClubForm] = useState({ name: '', regionId: '' as any, logoUrl: '', contact: '' });
  const [filterRegion, setFilterRegion] = useState('');

  const load = useCallback(async () => {
    const [r, c] = await Promise.all([api.regions.list(), api.clubs.list()]);
    setRegions(r);
    setClubs(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function saveRegion() {
    if (!token) return;
    if (modal?.data) await api.regions.update(modal.data.id, regionForm.name, token);
    else await api.regions.create(regionForm.name, token);
    setModal(null);
    setRegionForm({ name: '' });
    await load();
  }

  async function deleteRegion(r: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.regions.remove(r.id, token);
    await load();
  }

  async function saveClub() {
    if (!token) return;
    const body = { name: clubForm.name, regionId: Number(clubForm.regionId), logoUrl: clubForm.logoUrl || undefined, contact: clubForm.contact || undefined };
    if (modal?.data) await api.clubs.update(modal.data.id, body, token);
    else await api.clubs.create(body, token);
    setModal(null);
    setClubForm({ name: '', regionId: '', logoUrl: '', contact: '' });
    await load();
  }

  async function deleteClub(c: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.clubs.remove(c.id, token);
    await load();
  }

  const filteredClubs = filterRegion ? clubs.filter((c: any) => c.regionId === Number(filterRegion)) : clubs;

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">{t('title')}</h1>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Regions */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t('regions')}</h2>
            {canEdit && <button onClick={() => { setRegionForm({ name: '' }); setModal({ type: 'region' }); }} className="text-sm text-primary hover:underline">{t('addRegion')}</button>}
          </div>
          <div className="space-y-2">
            {regions.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : regions.map((r) => (
              <div key={r.id} className="rounded-lg border bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{r.name}</span>
                  {canEdit && <div className="flex gap-2"><button onClick={() => { setRegionForm({ name: r.name }); setModal({ type: 'region', data: r }); }} className="text-xs text-blue-600">{tc('edit')}</button><button onClick={() => deleteRegion(r)} className="text-xs text-red-600">{tc('delete')}</button></div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clubs */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t('clubs')}</h2>
            {canEdit && <button onClick={() => { setClubForm({ name: '', regionId: '', logoUrl: '', contact: '' }); setModal({ type: 'club' }); }} className="text-sm text-primary hover:underline">{t('addClub')}</button>}
          </div>
          <div className="mb-3">
            <select value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)} className="rounded-lg border px-3 py-1.5 text-sm">
              <option value="">{tc('all')}</option>
              {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            {filteredClubs.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : filteredClubs.map((c: any) => (
              <div key={c.id} className="rounded-lg border bg-white p-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium">{c.name}</span>
                    <span className="mr-2 text-xs text-gray-400">{c.region?.name}</span>
                    {c.contact && <p className="text-xs text-gray-400">{c.contact}</p>}
                  </div>
                  {canEdit && <div className="flex gap-2"><button onClick={() => { setClubForm({ name: c.name, regionId: c.regionId, logoUrl: c.logoUrl || '', contact: c.contact || '' }); setModal({ type: 'club', data: c }); }} className="text-xs text-blue-600">{tc('edit')}</button><button onClick={() => deleteClub(c)} className="text-xs text-red-600">{tc('delete')}</button></div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal open={modal?.type === 'region'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('addRegion')}>
        <FormField label={t('regionName')} name="name" value={regionForm.name} onChange={(n, v) => setRegionForm(p => ({ ...p, [n]: v }))} required />
        <button onClick={saveRegion} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>

      <Modal open={modal?.type === 'club'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('addClub')}>
        <FormField label={t('clubName')} name="name" value={clubForm.name} onChange={(n, v) => setClubForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={tc('region')} name="regionId" type="select" value={clubForm.regionId} onChange={(n, v) => setClubForm(p => ({ ...p, [n]: v }))} options={regions.map((r: any) => ({ value: r.id, label: r.name }))} />
        <FormField label={t('logoUrl')} name="logoUrl" value={clubForm.logoUrl} onChange={(n, v) => setClubForm(p => ({ ...p, [n]: v }))} />
        <FormField label={t('contact')} name="contact" value={clubForm.contact} onChange={(n, v) => setClubForm(p => ({ ...p, [n]: v }))} />
        <button onClick={saveClub} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageUsers } from '@/lib/roles';
import { Badge } from '@/components/Badge';

export default function UsersPage() {
  const t = useTranslations('users');
  const tc = useTranslations('common');
  const { token, user } = useAuth();
  const canEdit = canManageUsers(user?.role);

  const [items, setItems] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', roleId: '' as any, regionId: '' as any, clubId: '' as any, preferredLanguage: 'ar' });

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [u, r, regs, cls] = await Promise.all([
        api.users.list(token),
        api.get<any[]>('/roles'),
        api.regions.list(),
        api.clubs.list(),
      ]);
      setItems(u);
      setRoles(r);
      setRegions(regs);
      setClubs(cls);
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!token) return;
    const body = { ...form, roleId: Number(form.roleId), regionId: form.regionId ? Number(form.regionId) : undefined, clubId: form.clubId ? Number(form.clubId) : undefined };
    if (modal?.data) {
      const { password, ...rest } = body;
      await api.users.update(modal.data.id, password ? body : rest, token);
    } else {
      await api.users.create(body, token);
    }
    setModal(null);
    setForm({ fullName: '', email: '', phone: '', password: '', roleId: '', regionId: '', clubId: '', preferredLanguage: 'ar' });
    await load();
  }

  async function remove(u: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.users.remove(u.id, token);
    await load();
  }

  const roleLabel: Record<string, string> = {
    PRESIDENT_TECHNIQUE: tc('roleAdmin'),
    CONSEILLER_TECHNIQUE: tc('roleConseiller'),
    COORDINATEUR_REGIONAL: tc('roleCoordinateur'),
    ENTRAINEUR: tc('roleCoach'),
    CLUB_VIEWER: 'مشاهد',
  };
  const roleColor: Record<string, any> = {
    PRESIDENT_TECHNIQUE: 'purple',
    CONSEILLER_TECHNIQUE: 'blue',
    COORDINATEUR_REGIONAL: 'yellow',
    ENTRAINEUR: 'green',
    CLUB_VIEWER: 'gray',
  };

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        {canEdit && <button onClick={() => { setForm({ fullName: '', email: '', phone: '', password: '', roleId: '', regionId: '', clubId: '', preferredLanguage: 'ar' }); setModal({ type: 'user' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">{t('create')}</button>}
      </div>

      <div className="space-y-2">
        {items.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : items.map((u) => (
          <div key={u.id} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{u.fullName}</p>
                <p className="text-sm text-gray-500">{u.email} {u.phone && `— ${u.phone}`}</p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge color={roleColor[u.role?.name] || 'gray'}>{roleLabel[u.role?.name] || u.role?.name}</Badge>
                  {u.region && <span className="text-xs text-gray-400">{u.region.name}</span>}
                  {u.club && <span className="text-xs text-gray-400">{u.club.name}</span>}
                  {!u.isActive && <span className="text-xs text-red-500">{t('inactive')}</span>}
                </div>
              </div>
              {canEdit && <div className="flex gap-2">
                <button onClick={() => { setForm({ fullName: u.fullName, email: u.email, phone: u.phone || '', password: '', roleId: u.roleId, regionId: u.regionId || '', clubId: u.clubId || '', preferredLanguage: u.preferredLanguage }); setModal({ type: 'user', data: u }); }} className="text-sm text-blue-600">{tc('edit')}</button>
                <button onClick={() => remove(u)} className="text-sm text-red-600">{tc('delete')}</button>
              </div>}
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal?.type === 'user'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('create')}>
        <FormField label={t('fullName')} name="fullName" value={form.fullName} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('email')} name="email" type="email" value={form.email} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('phone')} name="phone" value={form.phone} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} />
        <FormField label={t('password')} name="password" type="text" value={form.password} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} placeholder={modal?.data ? 'اتركه فارغًا إذا لم ترد التغيير' : ''} />
        <FormField label={t('role')} name="roleId" type="select" value={form.roleId} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={roles.map((r: any) => ({ value: r.id, label: roleLabel[r.name] || r.name }))} />
        <FormField label={t('region')} name="regionId" type="select" value={form.regionId} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: '', label: '--' }, ...regions.map((r: any) => ({ value: r.id, label: r.name }))]} />
        <FormField label={t('club')} name="clubId" type="select" value={form.clubId} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: '', label: '--' }, ...clubs.map((c: any) => ({ value: c.id, label: c.name }))]} />
        <button onClick={save} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

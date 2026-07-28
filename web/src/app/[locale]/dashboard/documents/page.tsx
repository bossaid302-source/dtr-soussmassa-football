'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';
import { canManageDocuments } from '@/lib/roles';

export default function DocumentsPage() {
  const t = useTranslations('documents');
  const tc = useTranslations('common');
  const { token, user } = useAuth();
  const canEdit = canManageDocuments(user?.role);

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null);
  const [form, setForm] = useState({ title: '', docType: 'courrier_entrant', referenceNumber: '', docDate: '', sender: '', recipient: '', confidentiality: 'interne', relatedEntityType: '', relatedEntityId: '' as any });

  const load = useCallback(async () => {
    if (!token) return;
    try { setItems(await api.documents.list({}, token)); } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!token) return;
    const body = { ...form, docDate: new Date(form.docDate).toISOString(), uploadedById: user?.id, relatedEntityId: form.relatedEntityId ? Number(form.relatedEntityId) : undefined };
    if (modal?.data) await api.documents.update(modal.data.id, body, token);
    else await api.documents.create(body, token);
    setModal(null);
    setForm({ title: '', docType: 'courrier_entrant', referenceNumber: '', docDate: '', sender: '', recipient: '', confidentiality: 'interne', relatedEntityType: '', relatedEntityId: '' });
    await load();
  }

  async function remove(doc: any) {
    if (!token || !confirm(tc('confirmDelete'))) return;
    await api.documents.remove(doc.id, token);
    await load();
  }

  const docTypeLabels: Record<string, string> = { courrier_entrant: t('courrier_entrant'), courrier_sortant: t('courrier_sortant'), rapport: t('rapport'), decision: t('decision') };

  if (loading) return <p className="text-gray-500">{tc('loading')}</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        {canEdit && <button onClick={() => { setForm({ title: '', docType: 'courrier_entrant', referenceNumber: '', docDate: '', sender: '', recipient: '', confidentiality: 'interne', relatedEntityType: '', relatedEntityId: '' }); setModal({ type: 'doc' }); }} className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:opacity-90">{t('create')}</button>}
      </div>

      <div className="space-y-2">
        {items.length === 0 ? <p className="text-gray-500">{tc('noData')}</p> : items.map((doc) => (
          <div key={doc.id} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium">{doc.title}</p>
                <p className="text-sm text-gray-500">{docTypeLabels[doc.docType] || doc.docType} — {new Date(doc.docDate).toLocaleDateString()} {doc.referenceNumber && `— مرجع: ${doc.referenceNumber}`}</p>
                <p className="text-xs text-gray-400">{doc.sender && `من: ${doc.sender}`} {doc.recipient && `إلى: ${doc.recipient}`} — {t(doc.confidentiality as any)}</p>
              </div>
              {canEdit && <div className="flex gap-2"><button onClick={() => { setForm({ title: doc.title, docType: doc.docType, referenceNumber: doc.referenceNumber || '', docDate: doc.docDate?.split('T')[0] || '', sender: doc.sender || '', recipient: doc.recipient || '', confidentiality: doc.confidentiality, relatedEntityType: doc.relatedEntityType || '', relatedEntityId: doc.relatedEntityId || '' }); setModal({ type: 'doc', data: doc }); }} className="text-sm text-blue-600">{tc('edit')}</button><button onClick={() => remove(doc)} className="text-sm text-red-600">{tc('delete')}</button></div>}
            </div>
          </div>
        ))}
      </div>

      <Modal open={modal?.type === 'doc'} onClose={() => setModal(null)} title={modal?.data ? tc('edit') : t('create')}>
        <FormField label={t('docTitle')} name="title" value={form.title} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={t('docType')} name="docType" type="select" value={form.docType} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: 'courrier_entrant', label: t('courrier_entrant') }, { value: 'courrier_sortant', label: t('courrier_sortant') }, { value: 'rapport', label: t('rapport') }, { value: 'decision', label: t('decision') }]} />
        <FormField label={t('referenceNumber')} name="referenceNumber" value={form.referenceNumber} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} />
        <FormField label={t('docDate')} name="docDate" type="date" value={form.docDate} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} required />
        <FormField label={tc('name')} name="sender" value={form.sender} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} placeholder="المرسل" />
        <FormField label={tc('name')} name="recipient" value={form.recipient} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} placeholder="المرسل إليه" />
        <FormField label={t('confidentiality')} name="confidentiality" type="select" value={form.confidentiality} onChange={(n, v) => setForm(p => ({ ...p, [n]: v }))} options={[{ value: 'public', label: t('public') }, { value: 'interne', label: t('interne') }]} />
        <button onClick={save} className="w-full rounded-md bg-primary py-2 text-white hover:opacity-90">{tc('save')}</button>
      </Modal>
    </div>
  );
}

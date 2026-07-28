'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

type EntityType = 'players' | 'matches' | 'competitions' | 'activities';

const TEMPLATES: Record<EntityType, string> = {
  players: `[
  { "firstName": "أحمد", "lastName": "العلوي", "birthdate": "2010-05-15", "gender": "M", "position": "مهاجم", "regionId": 1, "clubId": 1 }
]`,
  matches: `[
  { "groupId": 1, "homeTeamId": 1, "awayTeamId": 2, "matchday": 1, "scheduledAt": "2025-09-15T16:00:00.000Z", "venue": "ملعب إنزكان" }
]`,
  competitions: `[
  { "name": "دوري الشباب", "category": "U17 Garçons", "type": "LIGUE", "seasonId": 1, "groups": [{ "name": "المجموعة أ", "clubIds": [1, 2] }] }
]`,
  activities: `[
  { "title": "مهرجان كروي", "type": "مهرجانات", "startDate": "2025-10-01", "endDate": "2025-10-03", "regionId": 1, "description": "وصف النشاط" }
]`,
};

export default function ImportPage() {
  const t = useTranslations('common');
  const { token } = useAuth();
  const [entity, setEntity] = useState<EntityType>('players');
  const [jsonText, setJsonText] = useState(TEMPLATES.players);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleImport() {
    if (!token) return;
    setLoading(true);
    setResult(null);
    try {
      const data = JSON.parse(jsonText);
      const res: any = await api.post(`/import/${entity}`, { [entity]: Array.isArray(data) ? data : [data] }, token);
      setResult(`✅ تم استيراد ${res.imported} بنجاح`);
    } catch (e: any) {
      setResult(`❌ خطأ: ${e?.message || 'فشل الاستيراد'}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">استيراد البيانات</h1>

      <div className="mb-4 flex gap-2">
        {(['players', 'matches', 'competitions', 'activities'] as EntityType[]).map((e) => (
          <button
            key={e}
            onClick={() => { setEntity(e); setJsonText(TEMPLATES[e]); setResult(null); }}
            className={`rounded-md px-4 py-2 text-sm ${entity === e ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {e === 'players' ? 'لاعبون' : e === 'matches' ? 'مباريات' : e === 'competitions' ? 'منافسات' : 'أنشطة'}
          </button>
        ))}
      </div>

      <div className="mb-4 rounded-lg border bg-white p-4 shadow-sm">
        <p className="mb-2 text-sm text-gray-500">أدخل بيانات JSON للاستيراد (انقر على زر النموذج أعلاه لعرض مثال):</p>
        <textarea
          className="min-h-[200px] w-full rounded-md border p-3 font-mono text-sm"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          dir="ltr"
        />
      </div>

      <button onClick={handleImport} disabled={loading} className="rounded-md bg-primary px-6 py-2 text-white hover:opacity-90 disabled:opacity-50">
        {loading ? 'جارٍ الاستيراد...' : 'بدء الاستيراد'}
      </button>

      {result && (
        <div className={`mt-4 rounded-md p-3 text-sm ${result.startsWith('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {result}
        </div>
      )}
    </div>
  );
}

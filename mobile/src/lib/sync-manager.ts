import NetInfo from '@react-native-community/netinfo';
import { api } from './api';
import {
  saveMatchesLocally,
  getPendingSyncOperations,
  markSyncOperationsApplied,
} from './database';

/**
 * مدير المزامنة: يُنفَّذ عند توفر الاتصال (بعد انقطاع في الأقاليم النائية).
 * - يسحب (pull) آخر تحديثات المباريات من الخادم ويخزّنها محليًا.
 * - يدفع (push) العمليات المعلّقة (نتائج أُدخلت دون اتصال) دفعة واحدة.
 * العمليات المعلّقة idempotent بفضل clientUuid فريد، فلا خطر من إعادة الإرسال.
 */
export async function runSync(): Promise<{ ok: boolean; error?: string }> {
  const netState = await NetInfo.fetch();
  if (!netState.isConnected) {
    return { ok: false, error: 'لا يوجد اتصال بالإنترنت حاليًا. سيُعاد المحاولة تلقائيًا لاحقًا.' };
  }

  try {
    const pending = await getPendingSyncOperations();
    if (pending.length > 0) {
      const { applied } = await api.push(pending);
      await markSyncOperationsApplied(applied);
    }

    const remote = await api.pull();
    if (remote.matches) {
      await saveMatchesLocally(remote.matches);
    }

    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'فشلت عملية المزامنة' };
  }
}

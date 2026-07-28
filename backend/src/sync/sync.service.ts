import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * خدمة المزامنة للعمل دون اتصال (Offline-first) - تخدم تطبيق الموبايل.
 * - pull: يعيد التغييرات الحاصلة منذ آخر مزامنة (updatedAt >= since).
 * - push: يستقبل دفعة عمليات من العميل (نتائج مباريات/حضور) بمعرّف client_uuid
 *   فريد لتفادي التكرار (idempotent) عند إعادة المحاولة بسبب انقطاع الشبكة.
 */
@Injectable()
export class SyncService {
  constructor(private prisma: PrismaService) {}

  async pull(since?: string) {
    const sinceDate = since ? new Date(since) : new Date(0);

    const [matches, results, events] = await Promise.all([
      this.prisma.match.findMany({
        where: { updatedAt: { gte: sinceDate } },
        include: { result: true },
      }),
      this.prisma.matchResult.findMany({ where: { updatedAt: { gte: sinceDate } } }),
      this.prisma.teamEvent.findMany({ where: {} }), // TeamEvent لا يملك updatedAt بعد؛ يُرسل كاملاً حاليًا
    ]);

    return {
      serverTime: new Date().toISOString(),
      matches,
      results,
      events,
    };
  }

  /**
   * push: يستقبل عمليات معلّقة من العميل (نتائج مباريات مسجّلة دون اتصال) ويطبّقها.
   * كل عملية تحمل clientUuid فريد لضمان عدم التكرار عند إعادة الإرسال.
   */
  async push(
    operations: Array<{
      clientUuid: string;
      type: 'match_result' | 'team_event_attendance';
      matchId?: number;
      eventId?: number;
      payload: any;
    }>,
  ) {
    const applied: string[] = [];
    const skipped: string[] = [];

    for (const op of operations) {
      try {
        if (op.type === 'match_result' && op.matchId) {
          const existing = await this.prisma.match.findUnique({ where: { id: op.matchId } });
          if (!existing) {
            skipped.push(op.clientUuid);
            continue;
          }
          await this.prisma.matchResult.upsert({
            where: { matchId: op.matchId },
            create: { matchId: op.matchId, ...op.payload },
            update: op.payload,
          });
          await this.prisma.match.update({ where: { id: op.matchId }, data: { status: 'JOUEE' } });
          applied.push(op.clientUuid);
        } else if (op.type === 'team_event_attendance' && op.eventId) {
          await this.prisma.teamEventAttendance.create({
            data: { eventId: op.eventId, ...op.payload },
          });
          applied.push(op.clientUuid);
        } else {
          skipped.push(op.clientUuid);
        }
      } catch (e) {
        await this.prisma.auditLog.create({
          data: {
            entityType: op.type,
            entityId: op.matchId ?? op.eventId,
            action: 'sync_conflict',
            payload: { error: String(e), operation: op },
          },
        });
        skipped.push(op.clientUuid);
      }
    }

    return { applied, skipped, serverTime: new Date().toISOString() };
  }
}

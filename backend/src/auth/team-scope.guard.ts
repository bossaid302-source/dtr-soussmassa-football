import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TEAM_SCOPE_KEY, TeamScopedEntity } from './team-scoped.decorator';

const UNRESTRICTED_ROLES: string[] = [
  RoleName.PRESIDENT_TECHNIQUE,
  RoleName.CONSEILLER_TECHNIQUE,
  RoleName.COORDINATEUR_REGIONAL,
];

/**
 * يقيّد المدرب (ENTRAINEUR) بفريقه (النادي) أو منتخبه الجهوي فقط.
 * رئيس اللجنة/المستشارون/المنسقون الإقليميون لديهم صلاحية كاملة على المسارات المُعلَّمة.
 * يُفعَّل فقط على المسارات المُعلَّمة بـ @TeamScoped(...).
 */
@Injectable()
export class TeamScopeGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const entity = this.reflector.getAllAndOverride<TeamScopedEntity>(TEAM_SCOPE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!entity) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) return false;

    if (UNRESTRICTED_ROLES.includes(user.role)) return true;

    if (user.role !== RoleName.ENTRAINEUR) {
      return false;
    }

    if (entity === 'club') {
      if (!user.clubId) throw new ForbiddenException('لا يوجد نادٍ مرتبط بحساب المدرب');
      const targetClubId = await this.resolveTargetClubId(request);
      if (targetClubId === undefined) return false;
      if (targetClubId !== user.clubId) {
        throw new ForbiddenException('غير مسموح: هذا خارج نطاق الفريق المخصص لك');
      }
      return true;
    }

    // entity === 'nationalTeam' | 'nationalTeamEvent'
    const targetTeamId = await this.resolveTargetTeamId(entity, request);
    if (targetTeamId === undefined) return false;

    const staffLink = await this.prisma.nationalTeamStaff.findFirst({
      where: { teamId: targetTeamId, userId: user.userId },
    });
    if (!staffLink) {
      throw new ForbiddenException('غير مسموح: لست عضو طاقم في هذا المنتخب');
    }
    return true;
  }

  private async resolveTargetClubId(request: any): Promise<number | undefined> {
    if (request.body?.clubId) return Number(request.body.clubId);
    if (request.params?.id) {
      const player = await this.prisma.player.findUnique({ where: { id: Number(request.params.id) } });
      if (!player) throw new NotFoundException('اللاعب غير موجود');
      return player.clubId ?? undefined;
    }
    return undefined;
  }

  private async resolveTargetTeamId(
    entity: TeamScopedEntity,
    request: any,
  ): Promise<number | undefined> {
    if (entity === 'nationalTeam') {
      if (request.params?.id) return Number(request.params.id);
      if (request.body?.teamId) return Number(request.body.teamId);
      return undefined;
    }
    // nationalTeamEvent
    if (request.params?.eventId) {
      const event = await this.prisma.teamEvent.findUnique({
        where: { id: Number(request.params.eventId) },
      });
      if (!event) throw new NotFoundException('الحدث غير موجود');
      return event.teamId;
    }
    return undefined;
  }
}

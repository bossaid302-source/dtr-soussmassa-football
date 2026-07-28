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
import { REGION_SCOPE_KEY, RegionScopedEntity } from './region-scoped.decorator';

const UNRESTRICTED_ROLES: string[] = [RoleName.PRESIDENT_TECHNIQUE, RoleName.CONSEILLER_TECHNIQUE];

/**
 * يقيّد المنسق الإقليمي (COORDINATEUR_REGIONAL) بإقليمه فقط عند إنشاء/تعديل/حذف
 * الأقاليم أو الأندية. رئيس اللجنة التقنية والمستشارون التقنيون لديهم صلاحية كاملة.
 * يُفعَّل فقط على المسارات المُعلَّمة بـ @RegionScoped('region' | 'club').
 */
@Injectable()
export class RegionScopeGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const entity = this.reflector.getAllAndOverride<RegionScopedEntity>(REGION_SCOPE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!entity) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) return false;

    if (UNRESTRICTED_ROLES.includes(user.role)) return true;

    if (user.role !== RoleName.COORDINATEUR_REGIONAL) {
      return false;
    }

    if (!user.regionId) {
      throw new ForbiddenException('لا يوجد إقليم مرتبط بحساب المنسق');
    }

    const targetRegionId = await this.resolveTargetRegionId(entity, request);

    if (targetRegionId === undefined) {
      return false;
    }

    if (targetRegionId !== user.regionId) {
      throw new ForbiddenException('غير مسموح: هذا خارج نطاق الإقليم المخصص لك');
    }

    return true;
  }

  private async resolveTargetRegionId(
    entity: RegionScopedEntity,
    request: any,
  ): Promise<number | undefined> {
    if (entity === 'region') {
      if (request.params?.id) return Number(request.params.id);
      if (request.body?.regionId) return Number(request.body.regionId);
      return undefined;
    }

    // entity === 'club'
    if (request.body?.regionId) return Number(request.body.regionId);
    if (request.params?.id) {
      const club = await this.prisma.club.findUnique({ where: { id: Number(request.params.id) } });
      if (!club) throw new NotFoundException('النادي غير موجود');
      return club.regionId;
    }
    if (request.query?.regionId) return Number(request.query.regionId);
    return undefined;
  }
}

import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import { RegionScopeGuard } from './region-scope.guard';
import { REGION_SCOPE_KEY } from './region-scoped.decorator';

describe('RegionScopeGuard', () => {
  let reflector: { getAllAndOverride: jest.Mock };
  let prisma: { club: { findUnique: jest.Mock } };
  let guard: RegionScopeGuard;

  const makeContext = (user: any, params: any = {}, body: any = {}, query: any = {}) => ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user, params, body, query }),
    }),
  });

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    prisma = { club: { findUnique: jest.fn() } };
    guard = new RegionScopeGuard(reflector as unknown as Reflector, prisma as any);
  });

  it('يسمح بالمرور عندما لا يوجد @RegionScoped على الـ route', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    const context = makeContext({ role: RoleName.COORDINATEUR_REGIONAL, regionId: 1 });
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
  });

  it('يسمح لرئيس اللجنة التقنية بالمرور بلا قيود', async () => {
    reflector.getAllAndOverride.mockReturnValue('region');
    const context = makeContext(
      { role: RoleName.PRESIDENT_TECHNIQUE, regionId: null },
      { id: '2' },
    );
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
  });

  it('يمنع المنسق الإقليمي من تعديل إقليم آخر غير إقليمه', async () => {
    reflector.getAllAndOverride.mockReturnValue('region');
    const context = makeContext(
      { role: RoleName.COORDINATEUR_REGIONAL, regionId: 1 },
      { id: '2' },
    );
    await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
  });

  it('يسمح للمنسق الإقليمي بتعديل إقليمه فقط', async () => {
    reflector.getAllAndOverride.mockReturnValue('region');
    const context = makeContext(
      { role: RoleName.COORDINATEUR_REGIONAL, regionId: 1 },
      { id: '1' },
    );
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
  });

  it('يمنع مدرّب (ENTRAINEUR) من أي عملية region-scoped', async () => {
    reflector.getAllAndOverride.mockReturnValue('region');
    const context = makeContext({ role: RoleName.ENTRAINEUR, regionId: 1 }, { id: '1' });
    await expect(guard.canActivate(context as any)).resolves.toBe(false);
  });

  it('يستخرج regionId من النادي عبر Prisma عند تعديل club بدون regionId في body', async () => {
    reflector.getAllAndOverride.mockReturnValue('club');
    prisma.club.findUnique.mockResolvedValue({ id: 5, regionId: 2 });
    const context = makeContext(
      { role: RoleName.COORDINATEUR_REGIONAL, regionId: 2 },
      { id: '5' },
    );
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
    expect(prisma.club.findUnique).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('يمنع المنسق من تعديل نادٍ تابع لإقليم آخر', async () => {
    reflector.getAllAndOverride.mockReturnValue('club');
    prisma.club.findUnique.mockResolvedValue({ id: 5, regionId: 2 });
    const context = makeContext(
      { role: RoleName.COORDINATEUR_REGIONAL, regionId: 1 },
      { id: '5' },
    );
    await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
  });

  it('يمنع الوصول عندما لا يوجد regionId مرتبط بحساب المنسق', async () => {
    reflector.getAllAndOverride.mockReturnValue('region');
    const context = makeContext({ role: RoleName.COORDINATEUR_REGIONAL, regionId: null }, { id: '1' });
    await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
  });
});

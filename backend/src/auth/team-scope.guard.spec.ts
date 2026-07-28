import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import { TeamScopeGuard } from './team-scope.guard';
import { TEAM_SCOPE_KEY } from './team-scoped.decorator';

describe('TeamScopeGuard', () => {
  let reflector: { getAllAndOverride: jest.Mock };
  let prisma: {
    player: { findUnique: jest.Mock };
    nationalTeamStaff: { findFirst: jest.Mock };
    teamEvent: { findUnique: jest.Mock };
  };
  let guard: TeamScopeGuard;

  const makeContext = (user: any, params: any = {}, body: any = {}) => ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user, params, body }),
    }),
  });

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    prisma = {
      player: { findUnique: jest.fn() },
      nationalTeamStaff: { findFirst: jest.fn() },
      teamEvent: { findUnique: jest.fn() },
    };
    guard = new TeamScopeGuard(reflector as unknown as Reflector, prisma as any);
  });

  it('يسمح بالمرور عندما لا يوجد @TeamScoped على الـ route', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: 1 });
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
  });

  it('يسمح لرئيس اللجنة التقنية بالمرور بلا قيود', async () => {
    reflector.getAllAndOverride.mockReturnValue('club');
    const context = makeContext({ role: RoleName.PRESIDENT_TECHNIQUE, clubId: null });
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
  });

  it('يسمح للمنسق الإقليمي بالمرور بلا قيود (TeamScope خاص بالمدربين فقط)', async () => {
    reflector.getAllAndOverride.mockReturnValue('club');
    const context = makeContext({ role: RoleName.COORDINATEUR_REGIONAL, clubId: null });
    await expect(guard.canActivate(context as any)).resolves.toBe(true);
  });

  it('يمنع أي دور آخر غير ENTRAINEUR وغير الأدوار غير المقيدة', async () => {
    reflector.getAllAndOverride.mockReturnValue('club');
    const context = makeContext({ role: RoleName.CLUB_VIEWER, clubId: null });
    await expect(guard.canActivate(context as any)).resolves.toBe(false);
  });

  describe('entity=club', () => {
    it('يرمي ForbiddenException إذا لم يكن للمدرب clubId', async () => {
      reflector.getAllAndOverride.mockReturnValue('club');
      const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: null }, { id: '1' });
      await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
    });

    it('يسمح للمدرب بإنشاء لاعب فيناديه (body.clubId)', async () => {
      reflector.getAllAndOverride.mockReturnValue('club');
      const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: 5 }, {}, { clubId: 5 });
      await expect(guard.canActivate(context as any)).resolves.toBe(true);
    });

    it('يمنع المدرب من إنشاء لاعب في نادٍ آخر (body.clubId مختلف)', async () => {
      reflector.getAllAndOverride.mockReturnValue('club');
      const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: 5 }, {}, { clubId: 9 });
      await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
    });

    it('يستخرج clubId من اللاعب عبر Prisma عند التعديل بدون clubId في body', async () => {
      reflector.getAllAndOverride.mockReturnValue('club');
      prisma.player.findUnique.mockResolvedValue({ id: 3, clubId: 5 });
      const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: 5 }, { id: '3' });
      await expect(guard.canActivate(context as any)).resolves.toBe(true);
      expect(prisma.player.findUnique).toHaveBeenCalledWith({ where: { id: 3 } });
    });

    it('يمنع المدرب من تعديل لاعب تابع لنادٍ آخر', async () => {
      reflector.getAllAndOverride.mockReturnValue('club');
      prisma.player.findUnique.mockResolvedValue({ id: 3, clubId: 9 });
      const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: 5 }, { id: '3' });
      await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
    });

    it('يرمي NotFoundException إذا كان اللاعب غير موجود', async () => {
      reflector.getAllAndOverride.mockReturnValue('club');
      prisma.player.findUnique.mockResolvedValue(null);
      const context = makeContext({ role: RoleName.ENTRAINEUR, clubId: 5 }, { id: '999' });
      await expect(guard.canActivate(context as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('entity=nationalTeam', () => {
    it('يسمح للمدرب العضو في طاقم المنتخب بالوصول', async () => {
      reflector.getAllAndOverride.mockReturnValue('nationalTeam');
      prisma.nationalTeamStaff.findFirst.mockResolvedValue({ id: 1, teamId: 2, userId: 10 });
      const context = makeContext({ role: RoleName.ENTRAINEUR, userId: 10 }, { id: '2' });
      await expect(guard.canActivate(context as any)).resolves.toBe(true);
      expect(prisma.nationalTeamStaff.findFirst).toHaveBeenCalledWith({
        where: { teamId: 2, userId: 10 },
      });
    });

    it('يمنع المدرب غير العضو في طاقم المنتخب', async () => {
      reflector.getAllAndOverride.mockReturnValue('nationalTeam');
      prisma.nationalTeamStaff.findFirst.mockResolvedValue(null);
      const context = makeContext({ role: RoleName.ENTRAINEUR, userId: 10 }, { id: '2' });
      await expect(guard.canActivate(context as any)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('entity=nationalTeamEvent', () => {
    it('يستخرج teamId من الحدث ثم يتحقق من عضوية الطاقم', async () => {
      reflector.getAllAndOverride.mockReturnValue('nationalTeamEvent');
      prisma.teamEvent.findUnique.mockResolvedValue({ id: 7, teamId: 2 });
      prisma.nationalTeamStaff.findFirst.mockResolvedValue({ id: 1, teamId: 2, userId: 10 });
      const context = makeContext({ role: RoleName.ENTRAINEUR, userId: 10 }, { eventId: '7' });
      await expect(guard.canActivate(context as any)).resolves.toBe(true);
    });

    it('يرمي NotFoundException إذا كان الحدث غير موجود', async () => {
      reflector.getAllAndOverride.mockReturnValue('nationalTeamEvent');
      prisma.teamEvent.findUnique.mockResolvedValue(null);
      const context = makeContext({ role: RoleName.ENTRAINEUR, userId: 10 }, { eventId: '999' });
      await expect(guard.canActivate(context as any)).rejects.toThrow(NotFoundException);
    });
  });
});

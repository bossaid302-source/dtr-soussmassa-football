import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CompetitionsService } from './competitions.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CompetitionsService', () => {
  let service: CompetitionsService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      competition: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
      competitionGroup: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
      teamInCompetition: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), findMany: jest.fn() },
      match: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn(), findMany: jest.fn() },
      matchResult: { upsert: jest.fn(), deleteMany: jest.fn() },
      standing: { upsert: jest.fn(), findMany: jest.fn(), deleteMany: jest.fn() },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [CompetitionsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<CompetitionsService>(CompetitionsService);
  });

  it('findOne يرمي NotFoundException عند عدم وجود المنافسة', async () => {
    prisma.competition.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('setResult يحدّث حالة المقابلة إلى JOUEE ويعيد حساب الترتيب', async () => {
    prisma.match.findUnique.mockResolvedValue({ id: 1, groupId: 10, homeTeamId: 1, awayTeamId: 2 });
    prisma.matchResult.upsert.mockResolvedValue({ matchId: 1, homeScore: 2, awayScore: 1 });
    prisma.teamInCompetition.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
    prisma.match.findMany.mockResolvedValue([
      { homeTeamId: 1, awayTeamId: 2, result: { homeScore: 2, awayScore: 1 } },
    ]);
    prisma.standing.findMany.mockResolvedValue([]);

    await service.setResult(1, { homeScore: 2, awayScore: 1 });

    expect(prisma.match.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { status: 'JOUEE' } });
    expect(prisma.standing.upsert).toHaveBeenCalledTimes(2);
  });

  it('recalculateStandings يحسب النقاط والترتيب بشكل صحيح (فوز/تعادل)', async () => {
    prisma.teamInCompetition.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
    prisma.match.findMany.mockResolvedValue([
      // الفريق 1 يفوز على الفريق 2 بـ 3-1
      { homeTeamId: 1, awayTeamId: 2, result: { homeScore: 3, awayScore: 1 } },
      // الفريق 2 يتعادل مع الفريق 3 بـ 1-1
      { homeTeamId: 2, awayTeamId: 3, result: { homeScore: 1, awayScore: 1 } },
    ]);
    prisma.standing.findMany.mockResolvedValue([]);

    await service.recalculateStandings(10);

    const upsertCalls = prisma.standing.upsert.mock.calls;
    const team1 = upsertCalls.find((c: any) => c[0].where.groupId_teamId.teamId === 1)[0];
    const team2 = upsertCalls.find((c: any) => c[0].where.groupId_teamId.teamId === 2)[0];
    const team3 = upsertCalls.find((c: any) => c[0].where.groupId_teamId.teamId === 3)[0];

    // الفريق 1: فوز واحد = 3 نقاط، رقم 1 في الترتيب
    expect(team1.create.points).toBe(3);
    expect(team1.create.won).toBe(1);
    expect(team1.create.rank).toBe(1);

    // الفريق 2: خسارة + تعادل = 1 نقطة
    expect(team2.create.points).toBe(1);
    expect(team2.create.played).toBe(2);

    // الفريق 3: تعادل واحد = 1 نقطة
    expect(team3.create.points).toBe(1);
    expect(team3.create.played).toBe(1);
  });

  it('removeMatch يحذف المقابلة ونتيجتها ويعيد حساب الترتيب', async () => {
    prisma.match.findUnique.mockResolvedValue({ id: 5, groupId: 10 });
    prisma.teamInCompetition.findMany.mockResolvedValue([]);
    prisma.match.findMany.mockResolvedValue([]);
    prisma.standing.findMany.mockResolvedValue([]);

    await service.removeMatch(5);

    expect(prisma.matchResult.deleteMany).toHaveBeenCalledWith({ where: { matchId: 5 } });
    expect(prisma.match.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('removeResult يعيد حالة المقابلة إلى PROGRAMMEE ويعيد حساب الترتيب', async () => {
    prisma.match.findUnique.mockResolvedValue({ id: 5, groupId: 10 });
    prisma.teamInCompetition.findMany.mockResolvedValue([]);
    prisma.match.findMany.mockResolvedValue([]);
    prisma.standing.findMany.mockResolvedValue([]);

    await service.removeResult(5);

    expect(prisma.matchResult.deleteMany).toHaveBeenCalledWith({ where: { matchId: 5 } });
    expect(prisma.match.update).toHaveBeenCalledWith({
      where: { id: 5 },
      data: { status: 'PROGRAMMEE' },
    });
  });
});

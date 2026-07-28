import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { NationalTeamsService } from './national-teams.service';
import { PrismaService } from '../prisma/prisma.service';

describe('NationalTeamsService', () => {
  let service: NationalTeamsService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      nationalTeam: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
      nationalTeamPlayer: { create: jest.fn(), findFirst: jest.fn(), update: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
      nationalTeamStaff: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
      teamEvent: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
      teamEventAttendance: { create: jest.fn(), findMany: jest.fn(), deleteMany: jest.fn() },
      developmentProgram: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [NationalTeamsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<NationalTeamsService>(NationalTeamsService);
  });

  it('findOne يرمي NotFoundException عند عدم وجود المنتخب', async () => {
    prisma.nationalTeam.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create ينشئ منتخبًا جديدًا', async () => {
    prisma.nationalTeam.create.mockResolvedValue({ id: 1, name: 'منتخب أكابر ذكور U17' });
    const result = await service.create({ gender: 'M', ageCategory: 'U17', name: 'منتخب أكابر ذكور U17' });
    expect(result.name).toBe('منتخب أكابر ذكور U17');
  });

  it('remove يحذف المنتخب وكل الجداول التابعة (events/attendance/programs/staff/players)', async () => {
    prisma.nationalTeam.findUnique.mockResolvedValue({ id: 1 });
    prisma.teamEvent.findMany.mockResolvedValue([{ id: 10 }, { id: 11 }]);
    prisma.nationalTeam.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.teamEventAttendance.deleteMany).toHaveBeenCalledWith({ where: { eventId: 10 } });
    expect(prisma.teamEventAttendance.deleteMany).toHaveBeenCalledWith({ where: { eventId: 11 } });
    expect(prisma.teamEvent.deleteMany).toHaveBeenCalledWith({ where: { teamId: 1 } });
    expect(prisma.developmentProgram.deleteMany).toHaveBeenCalledWith({ where: { teamId: 1 } });
    expect(prisma.nationalTeamStaff.deleteMany).toHaveBeenCalledWith({ where: { teamId: 1 } });
    expect(prisma.nationalTeamPlayer.deleteMany).toHaveBeenCalledWith({ where: { teamId: 1 } });
    expect(prisma.nationalTeam.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('addPlayer يضيف لاعبًا للمنتخب بعد التأكد من وجوده', async () => {
    prisma.nationalTeam.findUnique.mockResolvedValue({ id: 1 });
    prisma.nationalTeamPlayer.create.mockResolvedValue({ id: 5, teamId: 1, playerId: 3 });
    const result = await service.addPlayer(1, 3);
    expect(result.playerId).toBe(3);
  });

  it('removePlayer يرمي NotFoundException إذا لم يكن اللاعب مسجلاً في المنتخب', async () => {
    prisma.nationalTeamPlayer.findFirst.mockResolvedValue(null);
    await expect(service.removePlayer(1, 3)).rejects.toThrow(NotFoundException);
  });

  it('createEvent ينشئ حدثًا للمنتخب بعد التأكد من وجوده', async () => {
    prisma.nationalTeam.findUnique.mockResolvedValue({ id: 1 });
    prisma.teamEvent.create.mockResolvedValue({ id: 7, teamId: 1, type: 'entrainement' });
    const result = await service.createEvent(1, { type: 'entrainement', startAt: new Date() });
    expect(result.id).toBe(7);
  });

  it('findEvent يرمي NotFoundException عند عدم وجود الحدث', async () => {
    prisma.teamEvent.findUnique.mockResolvedValue(null);
    await expect(service.findEvent(999)).rejects.toThrow(NotFoundException);
  });

  it('removeEvent يحذف الحضور المرتبط بالحدث ثم الحدث نفسه', async () => {
    prisma.teamEvent.findUnique.mockResolvedValue({ id: 7 });
    prisma.teamEvent.delete.mockResolvedValue({ id: 7 });
    await service.removeEvent(7);
    expect(prisma.teamEventAttendance.deleteMany).toHaveBeenCalledWith({ where: { eventId: 7 } });
    expect(prisma.teamEvent.delete).toHaveBeenCalledWith({ where: { id: 7 } });
  });

  it('setAttendance يسجل الحضور بعد التأكد من وجود الحدث', async () => {
    prisma.teamEvent.findUnique.mockResolvedValue({ id: 7 });
    prisma.teamEventAttendance.create.mockResolvedValue({ id: 1, eventId: 7, present: true });
    const result = await service.setAttendance(7, 'player', 3, true);
    expect(result.present).toBe(true);
  });

  it('createProgram ينشئ برنامج تطوير للمنتخب', async () => {
    prisma.nationalTeam.findUnique.mockResolvedValue({ id: 1 });
    prisma.developmentProgram.create.mockResolvedValue({ id: 2, teamId: 1, title: 'برنامج تكويني' });
    const result = await service.createProgram(1, {
      title: 'برنامج تكويني',
      periodStart: new Date(),
      periodEnd: new Date(),
    });
    expect(result.title).toBe('برنامج تكويني');
  });

  it('findProgram يرمي NotFoundException عند عدم وجود البرنامج', async () => {
    prisma.developmentProgram.findUnique.mockResolvedValue(null);
    await expect(service.findProgram(999)).rejects.toThrow(NotFoundException);
  });
});

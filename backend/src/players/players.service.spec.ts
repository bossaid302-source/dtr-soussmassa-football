import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PlayersService } from './players.service';
import { PrismaService } from '../prisma/prisma.service';

describe('PlayersService', () => {
  let service: PlayersService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      player: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
      playerEvaluation: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
      mediaFile: { create: jest.fn(), deleteMany: jest.fn() },
      nationalTeamPlayer: { deleteMany: jest.fn() },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlayersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<PlayersService>(PlayersService);
  });

  it('findAll يحسب فئة العمر لكل لاعب (ageCategory)', async () => {
    const currentYear = new Date().getFullYear();
    prisma.player.findMany.mockResolvedValue([
      { id: 1, birthdate: new Date(`${currentYear - 14}-01-01`), gender: 'M' },
    ]);
    const result = await service.findAll({});
    expect(result[0].ageCategory).toBeDefined();
    expect(['U13', 'U15', 'U17', 'U19', 'SENIOR']).toContain(result[0].ageCategory);
  });

  it('findAll يفلتر حسب ageCategory بعد الحساب', async () => {
    const currentYear = new Date().getFullYear();
    prisma.player.findMany.mockResolvedValue([
      { id: 1, birthdate: new Date(`${currentYear - 12}-01-01`) }, // U13
      { id: 2, birthdate: new Date(`${currentYear - 20}-01-01`) }, // SENIOR
    ]);
    const result = await service.findAll({ ageCategory: 'U13' });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('findOne يرمي NotFoundException عند عدم وجود اللاعب', async () => {
    prisma.player.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create ينشئ لاعبًا جديدًا', async () => {
    prisma.player.create.mockResolvedValue({ id: 1, firstName: 'محمد', lastName: 'أمين' });
    const result = await service.create({
      firstName: 'محمد',
      lastName: 'أمين',
      birthdate: new Date('2010-01-01'),
      gender: 'M',
    });
    expect(result.firstName).toBe('محمد');
  });

  it('remove يحذف اللاعب وكل السجلات التابعة له', async () => {
    prisma.player.findUnique.mockResolvedValue({ id: 1, birthdate: new Date('2010-01-01') });
    prisma.player.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.playerEvaluation.deleteMany).toHaveBeenCalledWith({ where: { playerId: 1 } });
    expect(prisma.mediaFile.deleteMany).toHaveBeenCalledWith({ where: { playerRefId: 1 } });
    expect(prisma.nationalTeamPlayer.deleteMany).toHaveBeenCalledWith({ where: { playerId: 1 } });
    expect(prisma.player.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('addEvaluation يضيف تقييمًا للاعب موجود', async () => {
    prisma.player.findUnique.mockResolvedValue({ id: 1, birthdate: new Date('2010-01-01') });
    prisma.playerEvaluation.create.mockResolvedValue({ id: 5, playerId: 1 });
    const result = await service.addEvaluation(1, {
      evaluatorId: 2,
      technicalScore: 8,
      physicalScore: 7,
      mentalScore: 9,
      overallRating: 8,
    });
    expect(result.id).toBe(5);
  });

  it('removeEvaluation يرمي NotFoundException إذا كان التقييم لا ينتمي للاعب', async () => {
    prisma.playerEvaluation.findUnique.mockResolvedValue({ id: 5, playerId: 2 });
    await expect(service.removeEvaluation(1, 5)).rejects.toThrow(NotFoundException);
  });

  it('addMedia يضيف ملف وسائط للاعب', async () => {
    prisma.player.findUnique.mockResolvedValue({ id: 1, birthdate: new Date('2010-01-01') });
    prisma.mediaFile.create.mockResolvedValue({ id: 3 });
    const result = await service.addMedia(1, {
      fileType: 'image',
      fileUrl: '/uploads/x.png',
      uploadedById: 2,
    });
    expect(result.id).toBe(3);
  });
});

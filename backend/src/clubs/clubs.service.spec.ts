import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ClubsService } from './clubs.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ClubsService', () => {
  let service: ClubsService;
  let prisma: {
    club: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      club: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClubsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<ClubsService>(ClubsService);
  });

  it('findAll يفلتر حسب regionId عند تمريره', async () => {
    prisma.club.findMany.mockResolvedValue([{ id: 1, regionId: 2 }]);
    await service.findAll(2);
    expect(prisma.club.findMany).toHaveBeenCalledWith({
      where: { regionId: 2 },
      include: { region: true },
      orderBy: { name: 'asc' },
    });
  });

  it('findAll بدون regionId يرجع كل الأندية', async () => {
    prisma.club.findMany.mockResolvedValue([]);
    await service.findAll();
    expect(prisma.club.findMany).toHaveBeenCalledWith({
      where: undefined,
      include: { region: true },
      orderBy: { name: 'asc' },
    });
  });

  it('findOne يرمي NotFoundException عند عدم وجود النادي', async () => {
    prisma.club.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create ينشئ ناديًا جديدًا', async () => {
    prisma.club.create.mockResolvedValue({ id: 1, name: 'شباب أكادير', regionId: 1 });
    const result = await service.create({ name: 'شباب أكادير', regionId: 1 });
    expect(result.name).toBe('شباب أكادير');
  });

  it('update يعدّل النادي بعد التأكد من وجوده', async () => {
    prisma.club.findUnique.mockResolvedValue({ id: 1, name: 'قديم' });
    prisma.club.update.mockResolvedValue({ id: 1, name: 'جديد' });
    const result = await service.update(1, { name: 'جديد' });
    expect(result.name).toBe('جديد');
  });

  it('remove يحذف النادي بعد التأكد من وجوده', async () => {
    prisma.club.findUnique.mockResolvedValue({ id: 1 });
    prisma.club.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.club.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});

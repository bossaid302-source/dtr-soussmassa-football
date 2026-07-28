import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { RegionsService } from './regions.service';
import { PrismaService } from '../prisma/prisma.service';

describe('RegionsService', () => {
  let service: RegionsService;
  let prisma: {
    region: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      region: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [RegionsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<RegionsService>(RegionsService);
  });

  it('findAll يرجع كل الأقاليم مرتبة بالاسم', async () => {
    prisma.region.findMany.mockResolvedValue([{ id: 1, name: 'أكادير' }]);
    const result = await service.findAll();
    expect(result).toEqual([{ id: 1, name: 'أكادير' }]);
    expect(prisma.region.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
  });

  it('findOne يرمي NotFoundException عند عدم وجود الإقليم', async () => {
    prisma.region.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create ينشئ إقليمًا جديدًا', async () => {
    prisma.region.create.mockResolvedValue({ id: 3, name: 'تارودانت' });
    const result = await service.create('تارودانت');
    expect(result.name).toBe('تارودانت');
    expect(prisma.region.create).toHaveBeenCalledWith({ data: { name: 'تارودانت' } });
  });

  it('update يعدّل الإقليم بعد التأكد من وجوده', async () => {
    prisma.region.findUnique.mockResolvedValue({ id: 1, name: 'قديم' });
    prisma.region.update.mockResolvedValue({ id: 1, name: 'جديد' });
    const result = await service.update(1, 'جديد');
    expect(result.name).toBe('جديد');
  });

  it('remove يحذف الإقليم بعد التأكد من وجوده', async () => {
    prisma.region.findUnique.mockResolvedValue({ id: 1, name: 'أكادير' });
    prisma.region.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.region.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});

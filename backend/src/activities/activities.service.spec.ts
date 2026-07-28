import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ActivitiesService', () => {
  let service: ActivitiesService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      activity: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
      activityParticipant: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [ActivitiesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<ActivitiesService>(ActivitiesService);
  });

  it('findAll يفلتر حسب regionId و type', async () => {
    prisma.activity.findMany.mockResolvedValue([]);
    await service.findAll(1, 'دوريات');
    expect(prisma.activity.findMany).toHaveBeenCalledWith({
      where: { regionId: 1, type: 'دوريات' },
      include: { region: true, participants: true },
      orderBy: { startDate: 'desc' },
    });
  });

  it('findOne يرمي NotFoundException عند عدم وجود النشاط', async () => {
    prisma.activity.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create ينشئ نشاطًا جديدًا', async () => {
    prisma.activity.create.mockResolvedValue({ id: 1, title: 'دوري الأحياء' });
    const result = await service.create({
      title: 'دوري الأحياء',
      type: 'دوريات',
      startDate: new Date(),
      endDate: new Date(),
    });
    expect(result.title).toBe('دوري الأحياء');
  });

  it('update يعدّل النشاط بعد التأكد من وجوده', async () => {
    prisma.activity.findUnique.mockResolvedValue({ id: 1, title: 'قديم' });
    prisma.activity.update.mockResolvedValue({ id: 1, title: 'جديد' });
    const result = await service.update(1, { title: 'جديد' });
    expect(result.title).toBe('جديد');
  });

  it('remove يحذف النشاط والمشاركين التابعين له', async () => {
    prisma.activity.findUnique.mockResolvedValue({ id: 1 });
    prisma.activity.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.activityParticipant.deleteMany).toHaveBeenCalledWith({ where: { activityId: 1 } });
    expect(prisma.activity.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('addParticipant يضيف مشاركًا للنشاط', async () => {
    prisma.activity.findUnique.mockResolvedValue({ id: 1 });
    prisma.activityParticipant.create.mockResolvedValue({ id: 10, activityId: 1 });
    const result = await service.addParticipant(1, 'club', 3);
    expect(prisma.activityParticipant.create).toHaveBeenCalledWith({
      data: { activityId: 1, participantType: 'club', participantId: 3 },
    });
    expect(result.id).toBe(10);
  });

  it('removeParticipant يرمي NotFoundException إذا كان المشارك لا ينتمي للنشاط', async () => {
    prisma.activityParticipant.findUnique.mockResolvedValue({ id: 10, activityId: 2 });
    await expect(service.removeParticipant(1, 10)).rejects.toThrow(NotFoundException);
  });

  it('removeParticipant يحذف المشارك عند تطابق activityId', async () => {
    prisma.activityParticipant.findUnique.mockResolvedValue({ id: 10, activityId: 1 });
    prisma.activityParticipant.delete.mockResolvedValue({ id: 10 });
    await service.removeParticipant(1, 10);
    expect(prisma.activityParticipant.delete).toHaveBeenCalledWith({ where: { id: 10 } });
  });
});

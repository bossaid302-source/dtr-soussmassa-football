import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { MediaService } from './media.service';
import { PrismaService } from '../prisma/prisma.service';

describe('MediaService', () => {
  let service: MediaService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      mediaFile: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [MediaService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<MediaService>(MediaService);
  });

  it('generateUploadKey يولّد مفتاحًا فريدًا مع رابط رفع محلي', () => {
    const result = service.generateUploadKey('photo.png');
    expect(result.key).toMatch(/^uploads\/.+\.png$/);
    expect(result.uploadUrl).toContain(encodeURIComponent(result.key));
  });

  it('generateUploadKey يتعامل مع اسم ملف بدون امتداد', () => {
    const result = service.generateUploadKey('noext');
    expect(result.key).toMatch(/^uploads\/[\w-]+$/);
  });

  it('registerUpload يعيّن playerRefId عند ownerType=player', async () => {
    prisma.mediaFile.create.mockResolvedValue({ id: 1 });
    await service.registerUpload({
      ownerType: 'player',
      ownerId: 7,
      fileType: 'image',
      fileUrl: '/uploads/a.png',
      uploadedById: 1,
    });
    expect(prisma.mediaFile.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ ownerType: 'player', ownerId: 7, playerRefId: 7 }),
    });
  });

  it('registerUpload يعيّن documentRefId عند ownerType=document', async () => {
    prisma.mediaFile.create.mockResolvedValue({ id: 1 });
    await service.registerUpload({
      ownerType: 'document',
      ownerId: 3,
      fileType: 'pdf',
      fileUrl: '/uploads/b.pdf',
      uploadedById: 1,
    });
    expect(prisma.mediaFile.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ ownerType: 'document', ownerId: 3, documentRefId: 3 }),
    });
  });

  it('registerUpload لا يضيف حقول مرجعية إضافية لأنواع أخرى (activity/match)', async () => {
    prisma.mediaFile.create.mockResolvedValue({ id: 1 });
    await service.registerUpload({
      ownerType: 'activity',
      ownerId: 4,
      fileType: 'image',
      fileUrl: '/uploads/c.png',
      uploadedById: 1,
    });
    const callArg = prisma.mediaFile.create.mock.calls[0][0].data;
    expect(callArg.playerRefId).toBeUndefined();
    expect(callArg.documentRefId).toBeUndefined();
  });

  it('findByEntity يبحث حسب ownerType/ownerId', async () => {
    prisma.mediaFile.findMany.mockResolvedValue([]);
    await service.findByEntity('player', 5);
    expect(prisma.mediaFile.findMany).toHaveBeenCalledWith({
      where: { ownerType: 'player', ownerId: 5 },
      orderBy: { uploadedAt: 'desc' },
    });
  });

  it('findOne يرمي NotFoundException عند عدم وجود الملف', async () => {
    prisma.mediaFile.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('remove يحذف الملف بعد التأكد من وجوده', async () => {
    prisma.mediaFile.findUnique.mockResolvedValue({ id: 1 });
    prisma.mediaFile.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.mediaFile.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});

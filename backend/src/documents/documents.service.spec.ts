import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { DocumentsService } from './documents.service';
import { PrismaService } from '../prisma/prisma.service';

describe('DocumentsService', () => {
  let service: DocumentsService;
  let prisma: any;

  const adminUser = { userId: 1, role: RoleName.PRESIDENT_TECHNIQUE };
  const coachUser = { userId: 2, role: RoleName.ENTRAINEUR };

  beforeEach(async () => {
    prisma = {
      document: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      mediaFile: {
        deleteMany: jest.fn(),
        create: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [DocumentsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<DocumentsService>(DocumentsService);
  });

  it('findAll يقيّد غير الإداريين بالمستندات العامة فقط', async () => {
    prisma.document.findMany.mockResolvedValue([]);
    await service.findAll({}, coachUser);
    expect(prisma.document.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ confidentiality: 'public' }) }),
    );
  });

  it('findAll يسمح للأدمن برؤية كل السرية المطلوبة', async () => {
    prisma.document.findMany.mockResolvedValue([]);
    await service.findAll({ confidentiality: 'interne' }, adminUser);
    expect(prisma.document.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ confidentiality: 'interne' }) }),
    );
  });

  it('findAll بدون مستخدم (غير مصادَق) يقيَّد بالعامة فقط', async () => {
    prisma.document.findMany.mockResolvedValue([]);
    await service.findAll({});
    expect(prisma.document.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ confidentiality: 'public' }) }),
    );
  });

  it('findOne يرمي NotFoundException عند عدم وجود المستند', async () => {
    prisma.document.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999, adminUser)).rejects.toThrow(NotFoundException);
  });

  it('findOne يمنع غير الإداري من رؤية مستند "interne"', async () => {
    prisma.document.findUnique.mockResolvedValue({ id: 1, confidentiality: 'interne' });
    await expect(service.findOne(1, coachUser)).rejects.toThrow(ForbiddenException);
  });

  it('findOne يسمح لأي مستخدم برؤية مستند "public"', async () => {
    prisma.document.findUnique.mockResolvedValue({ id: 1, confidentiality: 'public' });
    const result = await service.findOne(1, coachUser);
    expect(result.id).toBe(1);
  });

  it('findOne يسمح للأدمن برؤية مستند "interne"', async () => {
    prisma.document.findUnique.mockResolvedValue({ id: 1, confidentiality: 'interne' });
    const result = await service.findOne(1, adminUser);
    expect(result.id).toBe(1);
  });

  it('create ينشئ مستندًا جديدًا', async () => {
    prisma.document.create.mockResolvedValue({ id: 1, title: 'مراسلة واردة' });
    const result = await service.create({
      title: 'مراسلة واردة',
      docType: 'courrier_entrant',
      docDate: new Date(),
      uploadedById: 1,
    });
    expect(result.title).toBe('مراسلة واردة');
  });

  it('update يعدّل المستند بعد التأكد من وجوده', async () => {
    prisma.document.findUnique.mockResolvedValue({ id: 1 });
    prisma.document.update.mockResolvedValue({ id: 1, title: 'معدَّل' });
    const result = await service.update(1, { title: 'معدَّل' });
    expect(result.title).toBe('معدَّل');
  });

  it('update يرمي NotFoundException إذا لم يوجد المستند', async () => {
    prisma.document.findUnique.mockResolvedValue(null);
    await expect(service.update(999, { title: 'أي شيء' })).rejects.toThrow(NotFoundException);
  });

  it('remove يحذف المستند وملفات الوسائط المرتبطة به', async () => {
    prisma.document.findUnique.mockResolvedValue({ id: 1 });
    prisma.document.delete.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(prisma.mediaFile.deleteMany).toHaveBeenCalledWith({ where: { documentRefId: 1 } });
    expect(prisma.document.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('linkMedia يربط ملف وسائط بالمستند', async () => {
    prisma.document.findUnique.mockResolvedValue({ id: 1 });
    prisma.mediaFile.create.mockResolvedValue({ id: 5, documentRefId: 1 });
    const result = await service.linkMedia(1, {
      fileType: 'pdf',
      fileUrl: '/uploads/x.pdf',
      uploadedById: 1,
    });
    expect(prisma.mediaFile.create).toHaveBeenCalledWith({
      data: {
        ownerType: 'document',
        ownerId: 1,
        documentRefId: 1,
        fileType: 'pdf',
        fileUrl: '/uploads/x.pdf',
        uploadedById: 1,
      },
    });
    expect(result.id).toBe(5);
  });
});

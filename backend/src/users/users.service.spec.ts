import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: {
    user: { findMany: jest.Mock; findUnique: jest.Mock; create: jest.Mock; update: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = module.get<UsersService>(UsersService);
  });

  it('findAll يرجع قائمة المستخدمين', async () => {
    prisma.user.findMany.mockResolvedValue([{ id: 1 }]);
    const result = await service.findAll();
    expect(result).toEqual([{ id: 1 }]);
  });

  it('findOne يرمي NotFoundException عند عدم وجود المستخدم', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('findOne يرجع المستخدم عند وجوده', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'a@b.com' });
    const result = await service.findOne(1);
    expect(result.email).toBe('a@b.com');
  });

  it('create يشفّر كلمة المرور قبل الحفظ', async () => {
    prisma.user.create.mockResolvedValue({ id: 2, email: 'new@example.com' });
    await service.create({
      fullName: 'New User',
      email: 'new@example.com',
      password: 'Password123',
      roleId: 1,
    } as any);
    const createArgs = prisma.user.create.mock.calls[0][0];
    expect(createArgs.data.passwordHash).toBeDefined();
    expect(createArgs.data.passwordHash).not.toBe('Password123');
  });

  it('remove يعطّل المستخدم (soft delete) بدل حذفه', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    prisma.user.update.mockResolvedValue({ id: 1, isActive: false });
    const result = await service.remove(1);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { isActive: false },
    });
    expect(result.isActive).toBe(false);
  });
});

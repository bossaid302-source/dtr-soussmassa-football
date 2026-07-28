import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: { user: { findUnique: jest.Mock } };
  let jwtService: { sign: jest.Mock };

  const mockUser = {
    id: 1,
    fullName: 'Test User',
    email: 'test@example.com',
    passwordHash: '',
    isActive: true,
    regionId: null,
    clubId: null,
    preferredLanguage: 'ar',
    role: { id: 1, name: 'PRESIDENT_TECHNIQUE' },
  };

  beforeAll(async () => {
    mockUser.passwordHash = await bcrypt.hash('ChangeMe123!', 10);
  });

  beforeEach(async () => {
    prisma = { user: { findUnique: jest.fn() } };
    jwtService = { sign: jest.fn().mockReturnValue('signed.jwt.token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('يرفض تسجيل الدخول عند عدم وجود المستخدم', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.validateUser('nobody@example.com', 'whatever')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('يرفض تسجيل الدخول عند كون المستخدم غير نشط', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...mockUser, isActive: false });
    await expect(service.validateUser(mockUser.email, 'ChangeMe123!')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('يرفض تسجيل الدخول عند كلمة مرور خاطئة', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);
    await expect(service.validateUser(mockUser.email, 'wrong-password')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('يقبل تسجيل الدخول ببيانات صحيحة ويرجع المستخدم', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);
    const result = await service.validateUser(mockUser.email, 'ChangeMe123!');
    expect(result.email).toBe(mockUser.email);
  });

  it('login يرجع accessToken وبيانات المستخدم', async () => {
    prisma.user.findUnique.mockResolvedValue(mockUser);
    const result = await service.login(mockUser.email, 'ChangeMe123!');
    expect(result.accessToken).toBe('signed.jwt.token');
    expect(result.user.email).toBe(mockUser.email);
    expect(result.user.role).toBe('PRESIDENT_TECHNIQUE');
    expect(jwtService.sign).toHaveBeenCalledWith(
      expect.objectContaining({ sub: mockUser.id, role: 'PRESIDENT_TECHNIQUE' }),
    );
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';

describe('Auth + Users (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/auth/login يرفض بيانات خاطئة', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@dtr-soussmassa.ma', password: 'wrong-password' });
    expect(res.status).toBe(401);
  });

  it('POST /api/auth/login ينجح ببيانات المستخدم الافتراضي من seed', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@dtr-soussmassa.ma', password: 'ChangeMe123!' });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.user.email).toBe('admin@dtr-soussmassa.ma');
    accessToken = res.body.accessToken;
  });

  it('GET /api/auth/me يرجع 401 بدون توكن', async () => {
    const res = await request(app.getHttpServer()).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me يرجع بيانات المستخدم مع توكن صالح', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@dtr-soussmassa.ma');
  });

  it('GET /api/users يرفض بدون توكن (محمي)', async () => {
    const res = await request(app.getHttpServer()).get('/api/users');
    expect(res.status).toBe(401);
  });

  it('GET /api/users ينجح مع توكن رئيس اللجنة التقنية (RBAC)', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/regions متاح للجميع (قراءة عامة)', async () => {
    const res = await request(app.getHttpServer()).get('/api/regions');
    expect(res.status).toBe(200);
  });
});

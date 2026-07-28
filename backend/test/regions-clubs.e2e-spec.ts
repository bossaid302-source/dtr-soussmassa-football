import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';

describe('Regions + Clubs RBAC (e2e)', () => {
  let app: INestApplication;
  let presidentToken: string;
  let coordinatorToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    const presidentRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@dtr-soussmassa.ma', password: 'ChangeMe123!' });
    presidentToken = presidentRes.body.accessToken;

    const coordinatorRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'coordinateur@dtr-soussmassa.ma', password: 'ChangeMe123!' });
    coordinatorToken = coordinatorRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/regions متاح للجميع بدون توكن (قراءة عامة) ويحتوي على إقليمين من الـseed', async () => {
    const res = await request(app.getHttpServer()).get('/api/regions');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
  });

  it('GET /api/clubs?regionId=1 متاح للجميع ويرجع أندية الإقليم الأول فقط', async () => {
    const res = await request(app.getHttpServer()).get('/api/clubs?regionId=1');
    expect(res.status).toBe(200);
    expect(res.body.every((c: any) => c.regionId === 1)).toBe(true);
  });

  it('POST /api/regions يرفض بدون توكن', async () => {
    const res = await request(app.getHttpServer()).post('/api/regions').send({ name: 'إقليم جديد' });
    expect(res.status).toBe(401);
  });

  it('PUT /api/regions/2 يرفض للمنسق الإقليمي (إقليمه هو 1 وليس 2) - RegionScopeGuard', async () => {
    const res = await request(app.getHttpServer())
      .put('/api/regions/2')
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send({ name: 'محاولة تعديل إقليم آخر' });
    expect(res.status).toBe(403);
  });

  it('PUT /api/regions/1 ينجح للمنسق الإقليمي على إقليمه الخاص', async () => {
    const res = await request(app.getHttpServer())
      .put('/api/regions/1')
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send({ name: 'أكادير إدا وتنان' });
    expect(res.status).toBe(200);
  });

  it('POST /api/clubs يرفض للمنسق عند محاولة إنشاء نادٍ في إقليم آخر (regionId=2)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/clubs')
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send({ name: 'نادٍ محظور', regionId: 2 });
    expect(res.status).toBe(403);
  });

  it('POST /api/clubs ينجح للمنسق عند إنشاء نادٍ داخل إقليمه (regionId=1)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/clubs')
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send({ name: 'نادي اختبار e2e', regionId: 1 });
    expect(res.status).toBe(201);
    expect(res.body.regionId).toBe(1);
  });

  it('PUT /api/clubs/2 (نادٍ تابع لإقليم آخر) يرفض للمنسق الإقليمي', async () => {
    const res = await request(app.getHttpServer())
      .put('/api/clubs/2')
      .set('Authorization', `Bearer ${coordinatorToken}`)
      .send({ name: 'محاولة تعديل نادٍ خارج نطاقي' });
    expect(res.status).toBe(403);
  });

  it('POST /api/regions ينجح لرئيس اللجنة التقنية بدون قيود', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/regions')
      .set('Authorization', `Bearer ${presidentToken}`)
      .send({ name: 'إقليم اختبار e2e' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('إقليم اختبار e2e');
  });
});

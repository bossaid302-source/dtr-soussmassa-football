import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';

describe('Players + PlayerEvaluations + TeamScopeGuard (e2e)', () => {
  let app: INestApplication;
  let presidentToken: string;
  let coachToken: string;
  let playerId: number;
  let evaluationId: number;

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

    const coachRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'entraineur@dtr-soussmassa.ma', password: 'ChangeMe123!' });
    coachToken = coachRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  it('POST /api/players يرفض بدون توكن', async () => {
    const res = await request(app.getHttpServer()).post('/api/players').send({
      firstName: 'يوسف',
      lastName: 'الإدريسي',
      birthdate: '2010-05-01',
      gender: 'M',
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/players يمنع المدرب من إنشاء لاعب في نادٍ آخر (clubId=2 وهو مرتبط بالنادي 1) - TeamScopeGuard', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/players')
      .set(auth(coachToken))
      .send({
        firstName: 'محاولة',
        lastName: 'خارج النطاق',
        birthdate: '2010-05-01',
        gender: 'M',
        clubId: 2,
      });
    expect(res.status).toBe(403);
  });

  it('POST /api/players ينجح للمدرب عند إنشاء لاعب في ناديه الخاص (clubId=1) - TeamScopeGuard', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/players')
      .set(auth(coachToken))
      .send({
        firstName: 'يوسف',
        lastName: 'الإدريسي',
        birthdate: '2011-05-01',
        gender: 'M',
        clubId: 1,
      });
    expect(res.status).toBe(201);
    playerId = res.body.id;
  });

  it('GET /api/players?ageCategory=U15 يفلتر اللاعبين حسب الفئة العمرية المحسوبة تلقائيًا', async () => {
    const res = await request(app.getHttpServer()).get('/api/players?ageCategory=U15');
    expect(res.status).toBe(200);
    expect(res.body.some((p: any) => p.id === playerId)).toBe(true);
  });

  it('GET /api/players/:id يعرض اللاعب مع ageCategory محسوبة', async () => {
    const res = await request(app.getHttpServer()).get(`/api/players/${playerId}`);
    expect(res.status).toBe(200);
    expect(res.body.ageCategory).toBeDefined();
  });

  it('PUT /api/players/:id يمنع المدرب من تعديل لاعب تابع لنادٍ آخر', async () => {
    // ننشئ لاعبًا في النادي 2 عبر رئيس اللجنة أولاً
    const created = await request(app.getHttpServer())
      .post('/api/players')
      .set(auth(presidentToken))
      .send({
        firstName: 'لاعب',
        lastName: 'نادي آخر',
        birthdate: '2011-01-01',
        gender: 'M',
        clubId: 2,
      });
    expect(created.status).toBe(201);

    const res = await request(app.getHttpServer())
      .put(`/api/players/${created.body.id}`)
      .set(auth(coachToken))
      .send({ notes: 'محاولة تعديل خارج النطاق' });
    expect(res.status).toBe(403);
  });

  it('POST /api/players/:id/evaluations يضيف تقييمًا للاعب من المدرب المسؤول عنه', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/players/${playerId}/evaluations`)
      .set(auth(coachToken))
      .send({
        evaluatorId: 1,
        technicalScore: 8,
        physicalScore: 7,
        mentalScore: 9,
        overallRating: 8,
        comments: 'لاعب واعد',
      });
    expect(res.status).toBe(201);
    evaluationId = res.body.id;
  });

  it('DELETE /api/players/:id/evaluations/:evaluationId يرفض للمدرب (فقط الأدوار الإدارية)', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/players/${playerId}/evaluations/${evaluationId}`)
      .set(auth(coachToken));
    expect(res.status).toBe(403);
  });

  it('DELETE /api/players/:id/evaluations/:evaluationId ينجح لرئيس اللجنة التقنية', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/players/${playerId}/evaluations/${evaluationId}`)
      .set(auth(presidentToken));
    expect(res.status).toBe(200);
  });

  it('DELETE /api/players/:id يرفض للمدرب (الحذف محصور بالأدوار الإدارية)', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/players/${playerId}`)
      .set(auth(coachToken));
    expect(res.status).toBe(403);
  });

  it('DELETE /api/players/:id ينجح لرئيس اللجنة التقنية', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/players/${playerId}`)
      .set(auth(presidentToken));
    expect(res.status).toBe(200);
  });
});

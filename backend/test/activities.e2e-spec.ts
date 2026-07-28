import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';

describe('Activities + ActivityParticipants (e2e)', () => {
  let app: INestApplication;
  let presidentToken: string;
  let activityId: number;
  let participantId: number;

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
  });

  afterAll(async () => {
    await app.close();
  });

  const auth = () => ({ Authorization: `Bearer ${presidentToken}` });

  it('POST /api/activities يرفض بدون توكن', async () => {
    const res = await request(app.getHttpServer()).post('/api/activities').send({
      title: 'دوري الأحياء e2e',
      type: 'دوريات',
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
    });
    expect(res.status).toBe(401);
  });

  it('POST /api/activities ينشئ نشاطًا جديدًا لرئيس اللجنة التقنية', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/activities')
      .set(auth())
      .send({
        title: 'دوري الأحياء e2e',
        type: 'دوريات',
        regionId: 1,
        startDate: new Date('2026-08-01').toISOString(),
        endDate: new Date('2026-08-30').toISOString(),
        description: 'دوري صيفي بين الأحياء',
      });
    expect(res.status).toBe(201);
    activityId = res.body.id;
    expect(res.body.title).toBe('دوري الأحياء e2e');
  });

  it('GET /api/activities متاح للجميع بدون توكن ويحتوي على النشاط المُنشأ', async () => {
    const res = await request(app.getHttpServer()).get('/api/activities');
    expect(res.status).toBe(200);
    expect(res.body.some((a: any) => a.id === activityId)).toBe(true);
  });

  it('GET /api/activities?type=دوريات يفلتر حسب النوع', async () => {
    const res = await request(app.getHttpServer()).get('/api/activities?type=' + encodeURIComponent('دوريات'));
    expect(res.status).toBe(200);
    expect(res.body.every((a: any) => a.type === 'دوريات')).toBe(true);
  });

  it('PUT /api/activities/:id يعدّل حالة النشاط', async () => {
    const res = await request(app.getHttpServer())
      .put(`/api/activities/${activityId}`)
      .set(auth())
      .send({ status: 'terminée' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('terminée');
  });

  it('POST /api/activities/:id/participants يضيف مشاركًا (نادٍ) للنشاط', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/activities/${activityId}/participants`)
      .set(auth())
      .send({ participantType: 'club', participantId: 1 });
    expect(res.status).toBe(201);
    participantId = res.body.id;
  });

  it('GET /api/activities/:id يعرض النشاط مع قائمة المشاركين', async () => {
    const res = await request(app.getHttpServer()).get(`/api/activities/${activityId}`);
    expect(res.status).toBe(200);
    expect(res.body.participants.some((p: any) => p.id === participantId)).toBe(true);
  });

  it('DELETE /api/activities/:id/participants/:participantId يحذف المشارك', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/activities/${activityId}/participants/${participantId}`)
      .set(auth());
    expect(res.status).toBe(200);
  });

  it('DELETE /api/activities/:id يحذف النشاط بالكامل', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/activities/${activityId}`)
      .set(auth());
    expect(res.status).toBe(200);

    const check = await request(app.getHttpServer()).get(`/api/activities/${activityId}`);
    expect(check.status).toBe(404);
  });
});

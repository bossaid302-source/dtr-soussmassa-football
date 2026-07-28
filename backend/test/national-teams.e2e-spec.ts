import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';

describe('NationalTeams + Players/Staff/Events/Attendance/DevelopmentPrograms (e2e)', () => {
  let app: INestApplication;
  let presidentToken: string;
  let coachToken: string;
  let coachUserId: number;
  let teamId: number;
  let otherTeamId: number;
  let playerId: number;
  let eventId: number;
  let programId: number;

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
    coachUserId = coachRes.body.user.id;

    const playerRes = await request(app.getHttpServer())
      .post('/api/players')
      .set(auth(presidentRes.body.accessToken))
      .send({
        firstName: 'أمين',
        lastName: 'الجهوي',
        birthdate: '2010-01-01',
        gender: 'M',
        clubId: 1,
      });
    playerId = playerRes.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  function auth(token: string) {
    return { Authorization: `Bearer ${token}` };
  }

  it('POST /api/national-teams يرفض للمدرب (الإنشاء محصور بالأدوار الإدارية)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/national-teams')
      .set(auth(coachToken))
      .send({ gender: 'M', ageCategory: 'U17', name: 'منتخب الجهة أكابر ذكور U17 e2e' });
    expect(res.status).toBe(403);
  });

  it('POST /api/national-teams ينشئ منتخبًا جديدًا لرئيس اللجنة التقنية', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/national-teams')
      .set(auth(presidentToken))
      .send({ gender: 'M', ageCategory: 'U17', name: 'منتخب الجهة أكابر ذكور U17 e2e' });
    expect(res.status).toBe(201);
    teamId = res.body.id;

    const other = await request(app.getHttpServer())
      .post('/api/national-teams')
      .set(auth(presidentToken))
      .send({ gender: 'F', ageCategory: 'U15', name: 'منتخب الجهة إناث U15 e2e' });
    otherTeamId = other.body.id;
  });

  it('GET /api/national-teams?gender=M يفلتر حسب الجنس', async () => {
    const res = await request(app.getHttpServer()).get('/api/national-teams?gender=M');
    expect(res.status).toBe(200);
    expect(res.body.every((t: any) => t.gender === 'M')).toBe(true);
  });

  it('POST /api/national-teams/:id/players يمنع المدرب غير العضو في الطاقم من إضافة لاعب - TeamScopeGuard', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/${teamId}/players`)
      .set(auth(coachToken))
      .send({ playerId });
    expect(res.status).toBe(403);
  });

  it('POST /api/national-teams/:id/staff يضيف المدرب كعضو طاقم في المنتخب (رئيس اللجنة)', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/${teamId}/staff`)
      .set(auth(presidentToken))
      .send({ userId: coachUserId, roleInTeam: 'coach' });
    expect(res.status).toBe(201);
  });

  it('POST /api/national-teams/:id/players ينجح الآن للمدرب بعد انضمامه لطاقم هذا المنتخب', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/${teamId}/players`)
      .set(auth(coachToken))
      .send({ playerId });
    expect(res.status).toBe(201);
  });

  it('POST /api/national-teams/:id/players يرفض للمدرب على منتخب آخر لا ينتمي لطاقمه', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/${otherTeamId}/players`)
      .set(auth(coachToken))
      .send({ playerId });
    expect(res.status).toBe(403);
  });

  it('POST /api/national-teams/:id/events ينشئ حدثًا (تدريب) للمنتخب من المدرب العضو في الطاقم', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/${teamId}/events`)
      .set(auth(coachToken))
      .send({ type: 'entrainement', startAt: new Date('2026-09-01').toISOString(), location: 'ملعب أكادير' });
    expect(res.status).toBe(201);
    eventId = res.body.id;
  });

  it('POST /api/national-teams/events/:eventId/attendance يسجل حضور اللاعب', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/events/${eventId}/attendance`)
      .set(auth(coachToken))
      .send({ personType: 'player', personId: playerId, present: true });
    expect(res.status).toBe(201);
  });

  it('GET /api/national-teams/events/:eventId/attendance يعرض قائمة الحضور', async () => {
    const res = await request(app.getHttpServer()).get(`/api/national-teams/events/${eventId}/attendance`);
    expect(res.status).toBe(200);
    expect(res.body.some((a: any) => a.personId === playerId)).toBe(true);
  });

  it('PUT /api/national-teams/events/:eventId يرفض لمدرب من منتخب آخر (لا يوجد طاقم) عبر nationalTeamEvent scope', async () => {
    // إنشاء حدث للمنتخب الآخر (عبر الرئيس) للتأكد من عزل النطاق
    const otherEvent = await request(app.getHttpServer())
      .post(`/api/national-teams/${otherTeamId}/events`)
      .set(auth(presidentToken))
      .send({ type: 'match', startAt: new Date('2026-09-05').toISOString() });
    expect(otherEvent.status).toBe(201);

    const res = await request(app.getHttpServer())
      .put(`/api/national-teams/events/${otherEvent.body.id}`)
      .set(auth(coachToken))
      .send({ location: 'محاولة تعديل خارج النطاق' });
    expect(res.status).toBe(403);
  });

  it('POST /api/national-teams/:id/development-programs ينشئ برنامج تطوير من المدرب العضو في الطاقم', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/national-teams/${teamId}/development-programs`)
      .set(auth(coachToken))
      .send({
        title: 'برنامج تكوين الحراس',
        objectives: 'رفع المستوى التقني',
        periodStart: new Date('2026-09-01').toISOString(),
        periodEnd: new Date('2026-12-01').toISOString(),
      });
    expect(res.status).toBe(201);
    programId = res.body.id;
  });

  it('GET /api/national-teams/:id/development-programs يعرض البرامج', async () => {
    const res = await request(app.getHttpServer()).get(`/api/national-teams/${teamId}/development-programs`);
    expect(res.status).toBe(200);
    expect(res.body.some((p: any) => p.id === programId)).toBe(true);
  });

  it('GET /api/national-teams/:id يعرض المنتخب بكل تفاصيله (لاعبون/طاقم/أحداث/برامج)', async () => {
    const res = await request(app.getHttpServer()).get(`/api/national-teams/${teamId}`);
    expect(res.status).toBe(200);
    expect(res.body.players.length).toBeGreaterThan(0);
    expect(res.body.staff.length).toBeGreaterThan(0);
    expect(res.body.events.length).toBeGreaterThan(0);
    expect(res.body.programs.length).toBeGreaterThan(0);
  });

  it('DELETE /api/national-teams/:id/players/:playerId يزيل اللاعب من المنتخب (رئيس اللجنة)', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/national-teams/${teamId}/players/${playerId}`)
      .set(auth(presidentToken));
    expect(res.status).toBe(200);
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Competitions + Matches + Standings (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let presidentToken: string;
  let seasonId: number;
  let competitionId: number;
  let groupId: number;
  let teamAId: number;
  let teamBId: number;
  let teamCId: number;
  let matchId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = moduleFixture.get(PrismaService);

    const presidentRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@dtr-soussmassa.ma', password: 'ChangeMe123!' });
    presidentToken = presidentRes.body.accessToken;

    // لا يوجد endpoint لإنشاء Season في هذه المرحلة (خارج نطاق Stage 2)،
    // لذلك ننشئه مباشرة عبر Prisma تمهيدًا لاختبار المنافسات/المقابلات/الترتيب.
    const season = await prisma.season.create({
      data: {
        label: '2025/2026-e2e-test',
        startDate: new Date('2025-09-01'),
        endDate: new Date('2026-06-30'),
      },
    });
    seasonId = season.id;
  });

  afterAll(async () => {
    await app.close();
  });

  const auth = () => ({ Authorization: `Bearer ${presidentToken}` });

  it('ينشئ ثلاثة أندية جديدة للاختبار', async () => {
    const clubA = await request(app.getHttpServer()).post('/api/clubs').set(auth()).send({ name: 'نادي الترتيب أ', regionId: 1 });
    const clubB = await request(app.getHttpServer()).post('/api/clubs').set(auth()).send({ name: 'نادي الترتيب ب', regionId: 1 });
    const clubC = await request(app.getHttpServer()).post('/api/clubs').set(auth()).send({ name: 'نادي الترتيب ج', regionId: 1 });
    expect(clubA.status).toBe(201);
    expect(clubB.status).toBe(201);
    expect(clubC.status).toBe(201);

    (global as any).__clubIds = [clubA.body.id, clubB.body.id, clubC.body.id];
  });

  it('POST /api/competitions ينشئ منافسة جديدة مرتبطة بموسم صالح', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/competitions')
      .set(auth())
      .send({ seasonId, name: 'بطولة الاختبار e2e', type: 'LIGUE', category: 'Seniors' });
    expect(res.status).toBe(201);
    competitionId = res.body.id;
  });

  it('POST /api/competitions يرفض بدون توكن', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/competitions')
      .send({ seasonId, name: 'محاولة بدون توكن', type: 'LIGUE', category: 'Seniors' });
    expect(res.status).toBe(401);
  });

  it('POST /api/competitions/:id/groups ينشئ مجموعة داخل المنافسة', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/competitions/${competitionId}/groups`)
      .set(auth())
      .send({ name: 'المجموعة الأولى' });
    expect(res.status).toBe(201);
    groupId = res.body.id;
  });

  it('يضيف ثلاثة فرق إلى المجموعة عبر /api/groups/:groupId/teams', async () => {
    const [clubAId, clubBId, clubCId] = (global as any).__clubIds;

    const teamA = await request(app.getHttpServer()).post(`/api/groups/${groupId}/teams`).set(auth()).send({ clubId: clubAId });
    const teamB = await request(app.getHttpServer()).post(`/api/groups/${groupId}/teams`).set(auth()).send({ clubId: clubBId });
    const teamC = await request(app.getHttpServer()).post(`/api/groups/${groupId}/teams`).set(auth()).send({ clubId: clubCId });

    expect(teamA.status).toBe(201);
    expect(teamB.status).toBe(201);
    expect(teamC.status).toBe(201);

    teamAId = teamA.body.id;
    teamBId = teamB.body.id;
    teamCId = teamC.body.id;
  });

  it('ينشئ مقابلة بين الفريق أ والفريق ب', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/matches')
      .set(auth())
      .send({
        groupId,
        homeTeamId: teamAId,
        awayTeamId: teamBId,
        matchday: 1,
        scheduledAt: new Date().toISOString(),
      });
    expect(res.status).toBe(201);
    matchId = res.body.id;
  });

  it('POST /api/matches/:id/result يسجل النتيجة ويعيد حساب الترتيب تلقائيًا (فوز الفريق أ 3-1)', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/matches/${matchId}/result`)
      .set(auth())
      .send({ homeScore: 3, awayScore: 1 });
    expect(res.status).toBe(201);

    const standings = await request(app.getHttpServer()).get(`/api/groups/${groupId}/standings`);
    expect(standings.status).toBe(200);

    const teamAStanding = standings.body.find((s: any) => s.teamId === teamAId);
    const teamBStanding = standings.body.find((s: any) => s.teamId === teamBId);

    expect(teamAStanding.points).toBe(3);
    expect(teamAStanding.won).toBe(1);
    expect(teamAStanding.rank).toBe(1);
    expect(teamBStanding.points).toBe(0);
    expect(teamBStanding.lost).toBe(1);
  });

  it('POST /api/matches/:id/result يعدّل النتيجة (تعادل 2-2) ويعيد حساب الترتيب من جديد', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/matches/${matchId}/result`)
      .set(auth())
      .send({ homeScore: 2, awayScore: 2 });
    expect(res.status).toBe(201);

    const standings = await request(app.getHttpServer()).get(`/api/groups/${groupId}/standings`);
    const teamAStanding = standings.body.find((s: any) => s.teamId === teamAId);
    const teamBStanding = standings.body.find((s: any) => s.teamId === teamBId);

    expect(teamAStanding.points).toBe(1);
    expect(teamAStanding.draw).toBe(1);
    expect(teamAStanding.won).toBe(0);
    expect(teamBStanding.points).toBe(1);
    expect(teamBStanding.draw).toBe(1);
  });

  it('DELETE /api/matches/:id/result يحذف النتيجة ويعيد الترتيب لحالة عدم اللعب', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/matches/${matchId}/result`)
      .set(auth());
    expect(res.status).toBe(200);

    const standings = await request(app.getHttpServer()).get(`/api/groups/${groupId}/standings`);
    const teamAStanding = standings.body.find((s: any) => s.teamId === teamAId);
    expect(teamAStanding.played).toBe(0);
    expect(teamAStanding.points).toBe(0);
  });

  it('POST /api/matches/:id/result يرفض بدون توكن', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/matches/${matchId}/result`)
      .send({ homeScore: 1, awayScore: 0 });
    expect(res.status).toBe(401);
  });

  it('DELETE /api/teams/:teamId يحذف الفريق ج من المجموعة ويعيد حساب الترتيب (يختفي من standings)', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/teams/${teamCId}`)
      .set(auth());
    expect(res.status).toBe(200);

    const standings = await request(app.getHttpServer()).get(`/api/groups/${groupId}/standings`);
    const teamCStanding = standings.body.find((s: any) => s.teamId === teamCId);
    expect(teamCStanding).toBeUndefined();
  });

  it('GET /api/competitions متاح للجميع بدون توكن (قراءة عامة)', async () => {
    const res = await request(app.getHttpServer()).get('/api/competitions');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

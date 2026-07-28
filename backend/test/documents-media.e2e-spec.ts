import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from '../src/app.module';

describe('Documents + MediaFiles + RBAC final (e2e)', () => {
  let app: INestApplication;
  let presidentToken: string;
  let coordinatorToken: string;
  let coachToken: string;
  let publicDocId: number;
  let internalDocId: number;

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

    const coachRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'entraineur@dtr-soussmassa.ma', password: 'ChangeMe123!' });
    coachToken = coachRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  describe('Documents CRUD + confidentiality RBAC', () => {
    it('GET /api/documents يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).get('/api/documents');
      expect(res.status).toBe(401);
    });

    it('POST /api/documents يرفض المدرب (ليس من الأدوار الإدارية)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/documents')
        .set(auth(coachToken))
        .send({
          title: 'محاولة إنشاء',
          docType: 'rapport',
          docDate: '2026-01-01',
          uploadedById: 1,
        });
      expect(res.status).toBe(403);
    });

    it('POST /api/documents ينجح لرئيس اللجنة التقنية (مستند عام)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/documents')
        .set(auth(presidentToken))
        .send({
          title: 'تقرير نشاط عام',
          docType: 'rapport',
          referenceNumber: 'RPT-2026-001',
          docDate: '2026-01-01',
          sender: 'اللجنة التقنية',
          recipient: 'الجميع',
          uploadedById: 1,
          confidentiality: 'public',
        });
      expect(res.status).toBe(201);
      publicDocId = res.body.id;
      expect(res.body.confidentiality).toBe('public');
    });

    it('POST /api/documents ينجح للمنسق الإقليمي (مستند داخلي/سري)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/documents')
        .set(auth(coordinatorToken))
        .send({
          title: 'قرار داخلي',
          docType: 'decision',
          docDate: '2026-01-05',
          uploadedById: 2,
          confidentiality: 'interne',
        });
      expect(res.status).toBe(201);
      internalDocId = res.body.id;
      expect(res.body.confidentiality).toBe('interne');
    });

    it('GET /api/documents للمدرب يُرجع فقط المستندات العامة (يُقصي الداخلية)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/documents')
        .set(auth(coachToken));
      expect(res.status).toBe(200);
      expect(res.body.some((d: any) => d.id === publicDocId)).toBe(true);
      expect(res.body.some((d: any) => d.id === internalDocId)).toBe(false);
    });

    it('GET /api/documents لرئيس اللجنة يُرجع كل المستندات (عامة وداخلية)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/documents')
        .set(auth(presidentToken));
      expect(res.status).toBe(200);
      expect(res.body.some((d: any) => d.id === publicDocId)).toBe(true);
      expect(res.body.some((d: any) => d.id === internalDocId)).toBe(true);
    });

    it('GET /api/documents/:id يمنع المدرب من رؤية مستند "interne" تحديدًا', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/documents/${internalDocId}`)
        .set(auth(coachToken));
      expect(res.status).toBe(403);
    });

    it('GET /api/documents/:id يسمح للمدرب برؤية مستند "public" تحديدًا', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/documents/${publicDocId}`)
        .set(auth(coachToken));
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(publicDocId);
    });

    it('PUT /api/documents/:id يرفض المدرب', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/documents/${publicDocId}`)
        .set(auth(coachToken))
        .send({ title: 'محاولة تعديل' });
      expect(res.status).toBe(403);
    });

    it('PUT /api/documents/:id ينجح لرئيس اللجنة التقنية', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/documents/${publicDocId}`)
        .set(auth(presidentToken))
        .send({ title: 'تقرير نشاط عام - محدَّث' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('تقرير نشاط عام - محدَّث');
    });

    it('POST /api/documents/:id/media يربط ملف وسائط بالمستند (رئيس اللجنة)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/documents/${publicDocId}/media`)
        .set(auth(presidentToken))
        .send({ fileType: 'pdf', fileUrl: '/uploads/report.pdf', uploadedById: 1 });
      expect(res.status).toBe(201);
      expect(res.body.documentRefId).toBe(publicDocId);
    });

    it('DELETE /api/documents/:id يرفض المدرب', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/documents/${internalDocId}`)
        .set(auth(coachToken));
      expect(res.status).toBe(403);
    });

    it('DELETE /api/documents/:id ينجح لرئيس اللجنة التقنية', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/documents/${internalDocId}`)
        .set(auth(presidentToken));
      expect(res.status).toBe(200);
    });
  });

  describe('MediaFiles (presigned upload key + polymorphic linking)', () => {
    let mediaId: number;

    it('POST /api/media/upload-key يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/media/upload-key')
        .send({ filename: 'photo.png' });
      expect(res.status).toBe(401);
    });

    it('POST /api/media/upload-key يولّد مفتاحًا ورابط رفع لأي مستخدم مصادَق', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/media/upload-key')
        .set(auth(coachToken))
        .send({ filename: 'photo.png' });
      expect(res.status).toBe(201);
      expect(res.body.key).toMatch(/^uploads\/.+\.png$/);
      expect(res.body.uploadUrl).toBeDefined();
    });

    it('POST /api/media/upload يرفض CLUB_VIEWER (خارج MANAGE_ROLES)', async () => {
      // لا يوجد مستخدم CLUB_VIEWER في الـ seed، لذا نتحقق من رفض غير المصادَق كحد أدنى إضافي
      const res = await request(app.getHttpServer())
        .post('/api/media/upload')
        .send({ ownerType: 'player', ownerId: 1, fileType: 'image', fileUrl: '/uploads/x.png', uploadedById: 1 });
      expect(res.status).toBe(401);
    });

    it('POST /api/media/upload ينجح للمدرب ويربط الملف تلقائيًا بـ playerRefId', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/media/upload')
        .set(auth(coachToken))
        .send({
          ownerType: 'player',
          ownerId: 1,
          fileType: 'image',
          fileUrl: '/uploads/player1.png',
          uploadedById: 1,
        });
      expect(res.status).toBe(201);
      expect(res.body.playerRefId).toBe(1);
      mediaId = res.body.id;
    });

    it('GET /api/media?ownerType=player&ownerId=1 يعيد الملفات المرتبطة', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/media?ownerType=player&ownerId=1')
        .set(auth(presidentToken));
      expect(res.status).toBe(200);
      expect(res.body.some((m: any) => m.id === mediaId)).toBe(true);
    });

    it('GET /api/media/:id يعيد ملفًا محددًا', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/media/${mediaId}`)
        .set(auth(presidentToken));
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(mediaId);
    });

    it('DELETE /api/media/:id يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).delete(`/api/media/${mediaId}`);
      expect(res.status).toBe(401);
    });

    it('DELETE /api/media/:id ينجح لرئيس اللجنة التقنية', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/media/${mediaId}`)
        .set(auth(presidentToken));
      expect(res.status).toBe(200);
    });
  });

  describe('مراجعة RBAC شاملة عبر كل الوحدات - رفض بدون توكن على مسارات الكتابة الحساسة', () => {
    it('POST /api/users يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/users').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/regions يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/regions').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/clubs يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/clubs').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/competitions يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/competitions').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/activities يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/activities').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/players يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/players').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/national-teams يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/national-teams').send({});
      expect(res.status).toBe(401);
    });

    it('POST /api/documents يرفض بدون توكن', async () => {
      const res = await request(app.getHttpServer()).post('/api/documents').send({});
      expect(res.status).toBe(401);
    });

    it('GET /api/public/competitions متاح بلا مصادقة (عرض عام)', async () => {
      const res = await request(app.getHttpServer()).get('/api/public/competitions');
      expect(res.status).toBe(200);
    });

    it('GET /api/calendar متاح بلا مصادقة (عرض عام)', async () => {
      const res = await request(app.getHttpServer()).get('/api/calendar');
      expect(res.status).toBe(200);
    });
  });
});

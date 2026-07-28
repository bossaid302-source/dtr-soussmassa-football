# DTR Souss Massa Football — Backend API (المراحل 1-4، الـBackend مكتمل بالكامل)

API خلفي مبني بـ **NestJS + TypeScript + Prisma ORM**، يغطي نظام إدارة تقنية جهوية بالعصبة الجهوية سوس ماسة لكرة القدم بالكامل:
مصادقة JWT، RBAC كامل (5 أدوار)، Regions/Clubs، Competitions/Matches/Standings، Activities، Players/Scouting، NationalTeams، Documents، وMediaFiles (Presigned Upload)، فوق مخطط Prisma كامل يغطي كل الـERD المتفق عليه (25 نموذج/Model).

> **قاعدة البيانات الحالية**: SQLite للتطوير المحلي السريع (بدون Docker). قابلة للتبديل لاحقًا إلى PostgreSQL (انظر القسم أدناه). Docker Compose جاهز ومُوثَّق لكن **غير مُفعَّل الآن**.

## المتطلبات

- Node.js LTS (تم التحقق فعليًا مع **Node.js v24.18.0 / npm v11.16.0**)
- لا حاجة إلى Docker أو PostgreSQL في هذه المرحلة (SQLite محلي).

## التشغيل المحلي (خطوة بخطوة، تم تنفيذها والتحقق منها فعليًا)

```bash
cd backend
npm install
copy .env.example .env        # على ويندوز (أو cp على Linux/Mac)
# .env الافتراضي يستخدم DATABASE_URL="file:./dev.db"

npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

npm run start:dev             # يشغّل الخادم على http://localhost:3000/api
```

### بيانات الدخول الافتراضية بعد الـ seed

- البريد: `admin@dtr-soussmassa.ma`
- كلمة المرور: `ChangeMe123!`
- الدور: `PRESIDENT_TECHNIQUE`

### أدوار RBAC المُنشأة عبر الـ seed

`PRESIDENT_TECHNIQUE`, `CONSEILLER_TECHNIQUE`, `COORDINATEUR_REGIONAL`, `ENTRAINEUR`, `CLUB_VIEWER`

### مستخدمو الاختبار من الـ seed (المراحل 2-3)

| البريد | الدور | الإقليم | النادي |
|---|---|---|---|
| `admin@dtr-soussmassa.ma` | `PRESIDENT_TECHNIQUE` | أكادير إدا وتنان (id=1) | - |
| `coordinateur@dtr-soussmassa.ma` | `COORDINATEUR_REGIONAL` | أكادير إدا وتنان (id=1) | - |
| `entraineur@dtr-soussmassa.ma` | `ENTRAINEUR` | أكادير إدا وتنان (id=1) | شباب أكادير (id=1) |

كلمة المرور للجميع: `ChangeMe123!`

## الاختبارات (تم تشغيلها فعليًا بنجاح)

```bash
npm test          # unit tests: auth, users, regions, clubs, competitions, activities, players,
                  # national-teams, documents, media, RegionScopeGuard, TeamScopeGuard
npm run test:e2e  # e2e: auth/users, regions/clubs RBAC, competitions/matches/standings,
                  # activities, players (TeamScopeGuard), national-teams (TeamScopeGuard),
                  # documents/media + مراجعة RBAC شاملة عبر كل الوحدات
```

**سجل التشغيل الفعلي (آخر تنفيذ ناجح، المرحلة 4 - نهائي)**:

```
> npm test
PASS src/media/media.service.spec.ts
PASS src/players/players.service.spec.ts
PASS src/activities/activities.service.spec.ts
PASS src/competitions/competitions.service.spec.ts
PASS src/national-teams/national-teams.service.spec.ts
PASS src/users/users.service.spec.ts
PASS src/auth/auth.service.spec.ts
PASS src/auth/region-scope.guard.spec.ts
PASS src/auth/team-scope.guard.spec.ts
PASS src/regions/regions.service.spec.ts
PASS src/clubs/clubs.service.spec.ts
PASS src/documents/documents.service.spec.ts
Test Suites: 12 passed, 12 total
Tests:       95 passed, 95 total

> npm run test:e2e
PASS test/auth-users.e2e-spec.ts
PASS test/regions-clubs.e2e-spec.ts
PASS test/activities.e2e-spec.ts
PASS test/players.e2e-spec.ts
PASS test/competitions-standings.e2e-spec.ts
PASS test/national-teams.e2e-spec.ts
PASS test/documents-media.e2e-spec.ts
Test Suites: 7 passed, 7 total
Tests:       94 passed, 94 total
```

**إجمالي المراحل 1+2+3+4: 189/189 اختبارًا ناجحًا فعليًا (95 unit + 94 e2e). الـBackend مكتمل بالكامل.**

## بنية المشروع

```
backend/
  prisma/
    schema.prisma       # 25 Model يغطي كل الـERD (Users/Roles/Regions/Clubs/
                         # Competitions/Matches/Standings/Activities/Players/
                         # NationalTeams/Documents/MediaFiles/AuditLog...)
    seed.ts              # أدوار افتراضية + مستخدم أدمن + منسق إقليمي + إقليمان + ناديان تجريبيان
    migrations/          # migrations (init + stage2_full_schema) مُطبَّقة فعليًا على dev.db
  src/
    main.ts, app.module.ts
    auth/                # JWT login + JwtAuthGuard + RolesGuard + RegionScopeGuard
    users/                # CRUD مستخدمين محمي بـ RBAC (PRESIDENT_TECHNIQUE فقط)
    regions/              # CRUD كامل + RegionScopeGuard (منسق مقيّد بإقليمه)
    clubs/                # CRUD كامل + RegionScopeGuard (منسق مقيّد بأندية إقليمه)
    competitions/         # Competitions/Groups/Teams/Matches/Results + إعادة حساب Standings تلقائيًا
    activities/           # Activities/ActivityParticipants (أطباق كروية/دوريات/مهرجانات/مسابقات)
    players/              # Players/PlayerEvaluations (Scouting) + فئة عمرية محسوبة تلقائيًا + TeamScopeGuard
    national-teams/       # NationalTeams/Players/Staff/Events/Attendance/DevelopmentPrograms + TeamScopeGuard
    documents/              # CRUD مستندات + فلترة سرية public/interne + ربط MediaFile
    media/                  # presigned upload key + تسجيل الرفع + ربط polymorphic بأي كيان
    calendar/, sync/, public/
  test/
    jest-e2e.json
    auth-users.e2e-spec.ts              # e2e: auth + users RBAC (7 اختبارات)
    regions-clubs.e2e-spec.ts           # e2e: RegionScopeGuard الفعلي عبر HTTP (9 اختبارات)
    competitions-standings.e2e-spec.ts  # e2e: منافسة كاملة + إعادة حساب الترتيب تلقائيًا (12 اختبارًا)
    activities.e2e-spec.ts              # e2e: CRUD كامل للأنشطة والمشاركين (10 اختبارات)
    players.e2e-spec.ts                 # e2e: CRUD اللاعبين + TeamScopeGuard الفعلي عبر HTTP (11 اختبارًا)
    national-teams.e2e-spec.ts          # e2e: المنتخبات وكل جداولها التابعة + TeamScopeGuard (14 اختبارًا)
    documents-media.e2e-spec.ts         # e2e: Documents (سرية public/interne) + MediaFiles + مراجعة RBAC شاملة (31 اختبارًا)
```

## RBAC — الحالة النهائية المُطبَّقة (بعد المرحلة 4، شاملة كل الوحدات)

- `@Roles(RoleName.X)` + `RolesGuard` يتحقق من الدور المُشفَّر في JWT (`payload.role`).
- `JwtAuthGuard` يحمي أي Route تتطلب مصادقة.
- **`RegionScopeGuard` مُفعَّل الآن فعليًا** على `Regions` و`Clubs`:
  - `PRESIDENT_TECHNIQUE` و`CONSEILLER_TECHNIQUE`: صلاحية كاملة بلا قيود.
  - `COORDINATEUR_REGIONAL`: يمكنه تعديل/حذف إقليمه فقط، وإنشاء/تعديل/حذف أندية داخل إقليمه فقط (مُتحقَّق منه فعليًا عبر اختبارات e2e تحاول الوصول لإقليم/نادٍ آخر وتتوقع `403 Forbidden`).
  - أي دور آخر (`ENTRAINEUR`, `CLUB_VIEWER`) يُمنع تمامًا من عمليات RegionScoped.
- **`TeamScopeGuard` مُفعَّل الآن فعليًا** (المرحلة 3) على `Players` و`NationalTeams` وجداولها التابعة:
  - `PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE`/`COORDINATEUR_REGIONAL`: صلاحية كاملة بلا قيود على المسارات المُعلَّمة بـ `@TeamScoped`.
  - `ENTRAINEUR` على `@TeamScoped('club')` (إنشاء/تعديل لاعب، إضافة تقييم/وسائط): يُقيَّد بـ `clubId` الخاص به فقط (يُقارن مع `body.clubId` عند الإنشاء، أو مع `player.clubId` المُستخرَج من DB عند التعديل عبر `params.id`).
  - `ENTRAINEUR` على `@TeamScoped('nationalTeam')` / `@TeamScoped('nationalTeamEvent')` (لاعبو/أحداث/برامج المنتخب): يُقيَّد بعضويته الفعلية في `NationalTeamStaff` لهذا المنتخب تحديدًا (يُستعلَم عنها في DB)، وإلا يُرفض بـ `403 Forbidden`.
  - أي دور آخر (`CLUB_VIEWER`) يُمنع تمامًا من عمليات TeamScoped.
  - تم التحقق من كل هذا فعليًا عبر اختبارات e2e (محاولات وصول متقاطعة بين نادٍ/منتخب المدرب ونادٍ/منتخب آخر، تتوقع `403`).
- المنافسات/المقابلات/النتائج (`Competitions/Matches/Results`): القراءة عامة بلا مصادقة، والكتابة محصورة بـ `PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE`، وتسجيل النتائج (`POST /matches/:id/result`) مفتوح أيضًا لـ `COORDINATEUR_REGIONAL` و`ENTRAINEUR`.
- الأنشطة (`Activities/ActivityParticipants`): القراءة عامة بلا مصادقة، والكتابة (إنشاء/تعديل/حذف/مشاركون) محصورة بـ `PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE`/`COORDINATEUR_REGIONAL`.
- اللاعبون (`Players/PlayerEvaluations`): القراءة عامة، الإنشاء/التعديل/إضافة تقييم أو وسائط مسموح للأدوار الإدارية و`ENTRAINEUR` (ضمن `TeamScopeGuard`)، أما الحذف (لاعب أو تقييم) فمحصور بالأدوار الإدارية فقط (`PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE`/`COORDINATEUR_REGIONAL`).
- المنتخبات الجهوية (`NationalTeams`): إنشاء/تعديل/حذف المنتخب نفسه وإدارة الطاقم (`staff`) محصورة بـ `PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE` فقط؛ إدارة اللاعبين/الأحداث/الحضور/برامج التطوير داخل منتخب معيّن مفتوحة للأدوار الإدارية و`ENTRAINEUR` العضو في طاقم ذلك المنتخب تحديدًا.
- عرض عام (`public/*`, `GET /regions`, `GET /clubs`, `GET /competitions`, `GET /groups/:id/standings`, `GET /activities`, `GET /players`, `GET /national-teams`, `GET /calendar`) بلا حاجة لمصادقة.
- **المستندات (`Documents`)**: تتطلب مصادقة للقراءة (`JwtAuthGuard`)، مع فلترة سرية داخل `DocumentsService` نفسه (وليس فقط على مستوى Guard): أي مستخدم غير إداري (`ENTRAINEUR`/`CLUB_VIEWER`) يرى فقط المستندات ذات `confidentiality = "public"`؛ محاولة الوصول المباشر لمستند `interne` عبر `GET /documents/:id` تُرجع `403 Forbidden`. الإنشاء/التعديل/الحذف/ربط الوسائط (`POST /documents/:id/media`) محصور بـ `PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE`/`COORDINATEUR_REGIONAL`.
- **الوسائط (`MediaFiles`)**: توليد مفتاح الرفع (`POST /media/upload-key`) متاح لأي مستخدم مصادَق. تسجيل الملف المرفوع وربطه (`POST /media/upload`) وحذفه (`DELETE /media/:id`) محصوران بـ `PRESIDENT_TECHNIQUE`/`CONSEILLER_TECHNIQUE`/`COORDINATEUR_REGIONAL`/`ENTRAINEUR`. القراءة (`GET /media`, `GET /media/:id`) تتطلب مصادقة فقط.
- **مراجعة RBAC شاملة (المرحلة 4)**: تم التحقق فعليًا (اختبار e2e لكل وحدة) أن كل مسار كتابة حساس عبر كل الوحدات (`users`, `regions`, `clubs`, `competitions`, `activities`, `players`, `national-teams`, `documents`) يرفض الطلبات غير المصادَقة بـ `401 Unauthorized`، وأن مسارات القراءة العامة المقصودة (`public/*`, `calendar`) تبقى مفتوحة بلا مصادقة كما هو مصمَّم — لا توجد ثغرة وصول مكتشفة.

## منطق إعادة حساب الترتيب (Standings)

عند أي عملية تغيّر بيانات المباريات داخل مجموعة (`CompetitionGroup`)، تُستدعى `recalculateStandings(groupId)` تلقائيًا:

- `POST /matches/:id/result` (تسجيل نتيجة جديدة)
- `DELETE /matches/:id/result` (حذف نتيجة)
- `DELETE /matches/:id` (حذف مقابلة كاملة)
- `DELETE /teams/:teamId` (إخراج فريق من المجموعة)

الخوارزمية: تُعاد حساب `played/won/draw/lost/goalsFor/goalsAgainst/points` من جميع المقابلات ذات الحالة `JOUEE` في المجموعة من الصفر (وليس تحديثًا تراكميًا)، لضمان الاتساق دائمًا حتى عند تعديل نتيجة قديمة. الترتيب (`rank`) يُحسب حسب النقاط ثم فارق الأهداف. تم التحقق من هذا المنطق فعليًا عبر اختبارات e2e (فوز → تعديل لتعادل → حذف نتيجة → حذف فريق).

## الانتقال لاحقًا إلى PostgreSQL

1. في `prisma/schema.prisma` غيّر:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. في `.env` استبدل `DATABASE_URL` بسطر PostgreSQL (مثال موجود في `.env.example`، ويمكن تشغيل قاعدة بيانات محلية عبر `docker-compose.yml` المرفق: `docker compose up -d`).
3. أعد توليد الـ migration: `npx prisma migrate dev --name init_postgres`.
4. أعد تشغيل الـ seed: `npx prisma db seed`.

> ملاحظة: المخطط الحالي مصمَّم ليكون محايدًا بين SQLite وPostgreSQL (بدون خصائص `@db.*` خاصة بمحرك واحد)، فالتبديل لا يتطلب تعديل بنية الجداول.

## ملاحظة حول Prisma 7

يظهر تحذير `The configuration property package.json#prisma is deprecated` — هذا غير مؤثر على عمل Prisma 6.19 الحالي، ويتطلب لاحقًا (عند الترقية لـ Prisma 7) إنشاء `prisma.config.ts` بدل `package.json#prisma`.

## تصنيف اللاعبين حسب الفئة العمرية

`PlayersService` يحسب `ageCategory` تلقائيًا من `birthdate` عند كل قراءة (لا يُخزَّن في القاعدة، يُشتق ديناميكيًا لتجنّب عدم الاتساق مع تقدّم الوقت): `U13` (≤13 سنة)، `U15`، `U17`، `U19`، وإلا `SENIOR`. يدعم endpoint `GET /players?ageCategory=U15&gender=M&regionId=1&clubId=1&status=...` الفلترة المُركَّبة.

## المستندات (Documents) والوسائط (MediaFiles) — تفاصيل الاستخدام

### Documents

- `POST /documents` — إنشاء مستند: `{ title, docType, referenceNumber?, docDate, sender?, recipient?, relatedEntityType?, relatedEntityId?, uploadedById, confidentiality? }` (القيم الممكنة لـ `docType`: `courrier_entrant`/`courrier_sortant`/`rapport`/`decision`؛ ولـ `confidentiality`: `public` (افتراضي `interne`)).
- `GET /documents?docType=&confidentiality=&relatedEntityType=&relatedEntityId=` — قائمة مفلترة، مع تقييد تلقائي بالمستندات العامة فقط لغير الأدوار الإدارية.
- `GET /documents/:id` — تفاصيل مستند (يرمي `403` إذا كان `interne` وطالب الوصول ليس من الأدوار الإدارية).
- `PUT /documents/:id`, `DELETE /documents/:id` — محصوران بالأدوار الإدارية.
- `POST /documents/:id/media` — ربط ملف وسائط موجود بالمستند (`{ fileType, fileUrl, thumbnailUrl?, uploadedById }`).

### MediaFiles (Presigned Upload محلي)

تدفق الرفع المصمَّم ليكون متوافقًا مباشرة مع الانتقال لاحقًا إلى S3/R2 حقيقي بدون تغيير عقد الـ API:

1. `POST /media/upload-key { filename }` → يُرجع `{ key, uploadUrl }` (مفتاح فريد UUID + رابط رفع محلي مؤقت). عند التكامل مع S3 لاحقًا، يكفي استبدال منطق `generateUploadKey` بتوليد presigned URL موقَّع فعليًا من SDK الخاص بـ S3/R2 دون تغيير الـ endpoint نفسه.
2. العميل يرفع الملف فعليًا إلى `uploadUrl`.
3. `POST /media/upload { ownerType, ownerId, fileType, fileUrl, thumbnailUrl?, uploadedById }` → يُسجِّل الملف في القاعدة ويربطه بالكيان (`ownerType`: `player`/`document`/`activity`/`match`/`team_event`)؛ يُعيَّن تلقائيًا `playerRefId` أو `documentRefId` حسب `ownerType`.
4. `GET /media?ownerType=&ownerId=` — استرجاع كل الملفات المرتبطة بكيان معيّن.
5. `DELETE /media/:id` — حذف ملف وسائط (محصور بالأدوار الإدارية و`ENTRAINEUR`).

## الحالة الحالية — الـBackend مكتمل بالكامل (4/4 مراحل)

اكتملت **جميع المراحل الأربع** المتفق عليها:
- **المرحلة 1**: Auth + Users/Roles + RBAC الأساسي + Prisma Schema الكامل.
- **المرحلة 2**: Regions/Clubs (CRUD كامل + RegionScopeGuard فعّال)، Competitions/CompetitionGroups/TeamsInCompetition/Matches/MatchResults مع إعادة حساب Standings تلقائيًا.
- **المرحلة 3**: Activities/ActivityParticipants، Players/PlayerEvaluations (مع تصنيف الفئة العمرية/الجنس)، NationalTeams وكل جداولها التابعة (NationalTeamPlayers/Staff/TeamEvents/TeamEventAttendance/DevelopmentPrograms)، مع تفعيل `TeamScopeGuard` الفعلي لتقييد `ENTRAINEUR` بناديه/منتخبه.
- **المرحلة 4 (الأخيرة)**: Documents (CRUD كامل + فلترة سرية public/interne)، MediaFiles (presigned upload محلي + ربط polymorphic بأي كيان)، ومراجعة RBAC نهائية شاملة تؤكد عدم وجود ثغرة وصول عبر أي وحدة في المشروع.

**API عامل بالكامل لكل الوحدات المذكورة في المواصفة الأصلية، مع RBAC صحيح لكل دور، و189/189 اختبارًا ناجحًا فعليًا (سجل التشغيل الحقيقي أعلاه).**

## قيود بيئة التطوير الحالية (للشفافية)

- **SQLite** مستخدَم حاليًا بدل PostgreSQL لأن Docker غير متاح في بيئة التطوير الحالية لتشغيل PostgreSQL فعليًا والتحقق منه؛ خطوات التبديل الدقيقة موثَّقة أعلاه ولا تتطلب تعديل بنية الجداول.
- **تخزين الوسائط محلي/رمزي** (لا رفع ملفات فعلي عبر multer، فقط تسجيل metadata + مسار رمزي) لأن مكتبة رفع الملفات (`multer`) غير مثبَّتة في هذه البيئة؛ التصميم متوافق مباشرة مع الانتقال لاحقًا إلى S3/R2 presigned URL حقيقي دون تغيير عقد الـ API كما هو موضَّح أعلاه.

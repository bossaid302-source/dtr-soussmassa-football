# DTR Souss Massa Football

نظام إدارة تقنية جهوية للعصبة الجهوية سوس ماسة لكرة القدم (ويب + موبايل + API موحّد).

## البنية (Monorepo)

```
dtr-souss-massa-football/
├── backend/   # NestJS + Prisma + PostgreSQL (API موحّد للويب والموبايل)
├── web/       # Next.js (لوحة تحكم + عرض عام) - عربي/فرنسي RTL/LTR
├── mobile/    # Expo / React Native - يدعم العمل دون اتصال (Offline-first)
└── package.json (workspaces جذر)
```

## المتطلبات (Prerequisites)

> **ملاحظة مهمة:** بيئة التطوير الحالية لا تحتوي على Node.js مثبّت. يجب تثبيت
> [Node.js 18+ (LTS)](https://nodejs.org/) و PostgreSQL 14+ قبل تشغيل الأوامر أدناه.

- Node.js >= 18
- PostgreSQL >= 14
- npm >= 9
- (للموبايل) Expo CLI: `npm install -g eas-cli` (اختياري لاحقًا عند النشر)

## التثبيت الأولي

```bash
# من جذر المشروع
npm install

# نسخ ملفات البيئة
copy backend\.env.example backend\.env
copy web\.env.example web\.env.local
copy mobile\.env.example mobile\.env

# إعداد قاعدة البيانات (بعد ضبط DATABASE_URL في backend/.env)
npm run prisma:generate
npm run prisma:migrate
```

## التشغيل أثناء التطوير

```bash
npm run dev:backend   # http://localhost:3000/api
npm run dev:web       # http://localhost:3001
npm run dev:mobile    # Expo Dev Tools
```

## الوحدات المُنفَّذة في هذه المرحلة (Scaffold أولي)

- **Backend**: Auth (JWT + RBAC)، Users/Roles، Regions/Clubs، Competitions/Groups/Matches/Standings،
  Activities، Players (Scouting) + Evaluations، National Teams (ذكور/إناث) + Events + Development
  Programs، Documents، Media (رفع ملفات)، Sync (Pull/Push للعمل دون اتصال).
- **Web**: هيكل Next.js أساسي مع دعم i18n (عربي RTL / فرنسي)، صفحة تسجيل دخول، صفحة لوحة تحكم أولية،
  عميل API مشترك.
- **Mobile**: هيكل Expo أساسي مع قاعدة بيانات محلية (SQLite) وطابور مزامنة (Sync Queue)، شاشات
  تسجيل دخول ومباريات المدرب.

## الخطوات التالية

1. تثبيت Node.js وPostgreSQL محليًا وتشغيل `npm install` في كل مجلد (backend/web/mobile).
2. ضبط متغيرات البيئة (`.env`) وتشغيل `npx prisma migrate dev` داخل `backend/`.
3. استكمال بقية الشاشات في الويب والموبايل استنادًا إلى الهيكل الحالي.
4. لاحقًا: تفعيل وحدة استيراد ملفات Word/Excel/PDF/الصور/الفيديو (راجع خطة المعمارية).

راجع وثيقة المعمارية الكاملة (ERD + API + Stack) التي تمت الموافقة عليها ضمن محادثة التخطيط لهذا
المشروع للاطلاع على التفاصيل الكاملة لكل نموذج بيانات ونقطة نهاية API.

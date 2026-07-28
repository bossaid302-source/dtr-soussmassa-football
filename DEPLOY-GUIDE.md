# دليل النشر المجاني — DTR Souss Massa Football

## ما الذي ستحصل عليه:
- **رابط حي** للوحة التحكم (مثل: `dtr-soussmassa.up.railway.app`)
- **رابط API** للاتصال بالموبايل
- **رابط تثبيت PWA** للتحميل على الموبايل
- **قاعدة بيانات PostgreSQL** مجانية
- **استضافة Backend + Web** مجانية

---

## الخطوة 0: تثبيت Git
```
حمّل Git من: https://git-scm.com/download/win
ثبّته وأعد تشغيل PowerShell
```

## الخطوة 1: أنشئ حساب على GitHub
```
1. افتح https://github.com
2. أنشئ حساب مجاني
```

## الخطوة 2: أنشئ مستودعاً (Repository) على GitHub
```
1. اضغط "+" ثم "New repository"
2. اسم المستودع: dtr-soussmassa-football
3. اختر Public
4. لا تضع علامة على "Add a README"
5. اضغط "Create repository"
```

## الخطوة 3: ارفع المشروع
```powershell
cd C:\Users\Hello\projects\dtr-souss-massa-football
git init
git add .
git commit -m "DTR Souss Massa Football v1.0"
git remote add origin https://github.com/YOUR_USERNAME/dtr-souss-massa-football.git
git push -u origin main
```

## الخطوة 4: أنشئ حساب على Railway
```
1. افتح https://railway.app
2. سجّل الدخول بحساب GitHub
3. اضغط "New Project"
4. اختر "Deploy from GitHub Repo"
5. اختر مستودع dtr-soussmassa-football
```

## الخطوة 5: أضف قاعدة البيانات
```
1. داخل المشروع على Railway
2. اضغط "+" → "Database" → "PostgreSQL"
3. Railway يعطيك DATABASE_URL تلقائياً
```

## الخطوة 6: أضف Backend Service
```
1. اضغط "+" → "GitHub Repo" → نفس المشروع
2. غيّر اسم الخدمة إلى: backend
3. اضغط على "Variables" وأضف:
   DATABASE_URL = (انسخ من PostgreSQL)
   JWT_SECRET = dtr-production-secret-2025
   JWT_EXPIRES_IN = 7d
4. اضغط "Settings" → "Build Command":
   npm install && npx prisma generate && nest build
5. اضغط "Settings" → "Start Command":
   npx prisma db push --skip-generate && node dist/main
```

## الخطوة 7: أضف Web Service
```
1. اضغط "+" → "GitHub Repo" → نفس المشروع
2. غيّر اسم الخدمة إلى: web
3. اضغط على "Variables" وأضف:
   NEXT_PUBLIC_API_URL = https://backend-xxxx.up.railway.app/api
   (الرابط يظهر من Railway — استنسخه من صفحة backend)
4. اضغط "Settings" → "Build Command":
   npm install && npm run build
5. اضغط "Settings" → "Start Command":
   npm run start
```

## الخطوة 8: احصل على الرابط
```
1. اضغط على خدمة web
2. اذهب لتبويب "Settings" → "Networking"
3. اضغط "Generate Domain"
4. ستحصل على رابط مثل:
   https://web-xxxx.up.railway.app
```

---

## بعد النشر — روابط مهمة:

| الرابط | الوصف |
|--------|-------|
| `https://web-xxxx.up.railway.app` | لوحة التحكم |
| `https://web-xxxx.up.railway.app/ar` | لوحة التحكم (عربي) |
| `https://web-xxxx.up.railway.app/ar/install` | **رابط تثبيت الموبايل** |
| `https://backend-xxxx.up.railway.app/api` | API |

## تسجيل الدخول:
```
البريد: admin@dtr-soussmassa.ma
المرور: ChangeMe123!
```

## تثبيت على الموبايل:
1. افتح الرابط في متصفح الموبايل
2. **Android:** اضغط "تثبيت" أو "إضافة إلى الشاشة الرئيسية"
3. **iPhone (Safari):** مشاركة ⬆️ → "إضافة إلى الشاشة الرئيسية"
4. التطبيق يعمل كتطبيق مستقل بدون شريط المتصفح!

---

## ملاحظات:
- **مجاني بالكامل** — Railway يعطي 500 ساعة شهرياً
- **Database** — PostgreSQL مجاني (1GB)
- **تلقائي** — كل push على Git يعيد بناء المشروع
- **بدون Docker** — لا حاجة لأي شيء محلي

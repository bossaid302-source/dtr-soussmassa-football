# نشر على Railway (مجاني - بدون Docker)

## الخطوات:

### 1. أنشئ حساب على [railway.app](https://railway.app)
- سجّل الدخول بحساب GitHub

### 2. ارفع المشروع على GitHub
```bash
cd dtr-souss-massa-football
git init
git add .
git commit -m "DTR Souss Massa Football"
git remote add origin https://github.com/YOUR_USERNAME/dtr-souss-massa-football.git
git push -u origin main
```

### 3. أنشئ مشروع على Railway
- اضغط "New Project" → "Deploy from GitHub repo"
- اختر المشروع

### 4. أضف قاعدة بيانات PostgreSQL
- اضغط "New" → "Database" → "PostgreSQL"
- Railway يعطيك DATABASE_URL تلقائياً

### 5. أضف Backend Service
- اضغط "New" → "GitHub Repo" → اختر نفس المشروع
- اختر مجلد `backend`
- أضف Environment Variables:
  ```
  DATABASE_URL: ${{PostgreSQL.DATABASE_URL}}
  JWT_SECRET: my-secret-key-2025
  JWT_EXPIRES_IN: 7d
  PORT: 3000
  ```
- Railway بنّاء تلقائياً ويشغّل

### 6. أضف Web Service
- اضغط "New" → "GitHub Repo" → نفس المشروع
- اختر مجلد `web`
- أضف Environment Variables:
  ```
  NEXT_PUBLIC_API_URL: https://backend-xxxx.up.railway.app/api
  ```
- (الرابط يظهر من Railway بعد تشغيل Backend)

### 7. النتيجة:
- **Backend**: `https://backend-xxxx.up.railway.app/api`
- **Web**: `https://web-xxxx.up.railway.app`
- **تثبيت الموبايل**: `https://web-xxxx.up.railway.app/ar/install`

## ملاحظات:
- **مجاني**: Railway يعطي 500 ساعة شهرياً (يكفي للتجربة)
- **بدون Docker**: كل شيء يتم عبر Git push
- **تلقائي**: كل push على Git يعيد بناء المشروع
- **قاعدة بيانات**: PostgreSQL مجاني على Railway

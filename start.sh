#!/bin/bash
# DTR Souss Massa - تشغيل بدون Docker

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "============================================"
echo "  DTR Souss Massa - تشغيل محلي"
echo "============================================"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
    echo "Node.js غير مثبت! حمّله من: https://nodejs.org"
    exit 1
fi
echo "Node.js: $(node --version)"

# Use SQLite by default
export DATABASE_URL="file:./dev.db"

# Backend
echo ""
echo "إعداد Backend..."
cd "$ROOT/backend"
npm install --silent
npx prisma generate --silent
npx prisma db push --skip-generate --silent
npx prisma db seed --silent
echo "  Backend جاهز ✓"

# Web
echo ""
echo "إعداد Web..."
cd "$ROOT/web"
npm install --silent
echo "  Web جاهز ✓"

# Start backend
echo ""
echo "تشغيل Backend..."
cd "$ROOT/backend"
npm run start:dev &
BACKEND_PID=$!
sleep 3

# Get IP
IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost")

echo ""
echo "============================================"
echo "  المشروع يعمل!"
echo "============================================"
echo ""
echo "  لوحة التحكم:    http://localhost:3001"
echo "  API:             http://localhost:3000/api"
echo "  تثبيت الموبايل: http://localhost:3001/ar/install"
echo ""
echo "  من الموبايل:"
echo "  http://$IP:3001"
echo "  تثبيت: http://$IP:3001/ar/install"
echo ""
echo "  admin@dtr-soussmassa.ma / ChangeMe123!"
echo ""

# Start web (foreground)
cd "$ROOT/web"
npm run dev
kill $BACKEND_PID 2>/dev/null

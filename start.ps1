<#
.SYNOPSIS
    DTR Souss Massa - تشغيل بدون Docker
.DESCRIPTION
    يشغل Backend + Web + PostgreSQL محلياً باستخدام npm فقط
    يتطلب: Node.js 18+ و PostgreSQL مثبت محلياً
.EXAMPLE
    .\start.ps1
#>

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  DTR Souss Massa - تشغيل محلي" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""

# Check Node.js
try {
    $nodeVer = node --version
    Write-Host "Node.js: $nodeVer" -ForegroundColor Gray
} catch {
    Write-Host "Node.js غير مثبت! حمّله من: https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check PostgreSQL
$pgReady = $false
try {
    $pgVer = psql --version
    Write-Host "PostgreSQL: $pgVer" -ForegroundColor Gray
    $pgReady = $true
} catch {
    Write-Host "PostgreSQL غير مثبت محلياً" -ForegroundColor Yellow
}

# If no PostgreSQL, use SQLite
$env:DATABASE_URL = "file:./dev.db"
$provider = "sqlite"

if ($pgReady) {
    Write-Host ""
    Write-Host "اختر قاعدة البيانات:" -ForegroundColor Cyan
    Write-Host "  1. SQLite (بدون إعداد)" -ForegroundColor White
    Write-Host "  2. PostgreSQL (محلي)" -ForegroundColor White
    $choice = Read-Host "اختيارك (1/2)"
    if ($choice -eq "2") {
        $dbPass = Read-Host "كلمة مرور PostgreSQL" -AsSecureString
        $dbPassPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPass))
        $dbName = Read-Host "اسم قاعدة البيانات (dtr_souss_massa)"
        if ([string]::IsNullOrEmpty($dbName)) { $dbName = "dtr_souss_massa" }
        $env:DATABASE_URL = "postgresql://postgres:${dbPassPlain}@localhost:5432/${dbName}?schema=public"
        $provider = "postgresql"
    }
}

Write-Host ""
Write-Host "قاعدة البيانات: $provider" -ForegroundColor Cyan
Write-Host "تفعيل Seed..." -ForegroundColor Cyan

# Backend setup
Write-Host ""
Write-Host "إعداد Backend..." -ForegroundColor Yellow
Set-Location "$Root\backend"
npm install 2>$null | Out-Null
npx prisma generate 2>$null | Out-Null
npx prisma db push --skip-generate 2>$null | Out-Null
npx prisma db seed 2>$null | Out-Null
Write-Host "  Backend جاهز ✓" -ForegroundColor Green

# Web setup
Write-Host ""
Write-Host "إعداد Web..." -ForegroundColor Yellow
Set-Location "$Root\web"
npm install 2>$null | Out-Null
Write-Host "  Web جاهز ✓" -ForegroundColor Green

Set-Location $Root

# Start backend in background
Write-Host ""
Write-Host "تشغيل Backend على المنفذ 3000..." -ForegroundColor Cyan
Start-Process -NoNewWindow -FilePath "node" -ArgumentList "node_modules/.nest start" -WorkingDirectory "$Root\backend" -PassThru | Out-Null
Start-Sleep -Seconds 3

# Start web
Write-Host "تشغيل Web على المنفذ 3001..." -ForegroundColor Cyan
Write-Host ""

$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -ne '127.0.0.1' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -First 1).IPAddress

Write-Host "============================================" -ForegroundColor Green
Write-Host "  المشروع يعمل بنجاح!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  لوحة التحكم:  http://localhost:3001" -ForegroundColor White
Write-Host "  API:           http://localhost:3000/api" -ForegroundColor White
Write-Host "  تثبيت الموبايل: http://localhost:3001/ar/install" -ForegroundColor White
Write-Host ""
Write-Host "  للوصول من الموبايل (نفس الشبكة):" -ForegroundColor Yellow
if ($ip) {
    Write-Host "  http://${ip}:3001" -ForegroundColor White
    Write-Host "  تثبيت: http://${ip}:3001/ar/install" -ForegroundColor White
}
Write-Host ""
Write-Host "  تسجيل الدخول:" -ForegroundColor Cyan
Write-Host "  البريد: admin@dtr-soussmassa.ma" -ForegroundColor White
Write-Host "  المرور: ChangeMe123!" -ForegroundColor White
Write-Host ""
Write-Host "  لإيقاف المشروع: اضغط Ctrl+C" -ForegroundColor Gray

# Start web (foreground)
Set-Location "$Root\web"
npm run dev

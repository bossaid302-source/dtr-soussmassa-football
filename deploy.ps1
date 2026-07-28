<#
.SYNOPSIS
    DTR Souss Massa Football - Deploy Script
.DESCRIPTION
    Builds and starts all services (Backend + Web + PostgreSQL + Nginx)
.EXAMPLE
    .\deploy.ps1
    .\deploy.ps1 -Port 8080
#>

param(
    [int]$Port = 80
)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  DTR Souss Massa Football - Deployment" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""

# Check Docker
try {
    docker --version | Out-Null
} catch {
    Write-Host "Docker is not installed!" -ForegroundColor Red
    Write-Host "Install Docker Desktop: https://docs.docker.com/desktop/install/windows-install/" -ForegroundColor Yellow
    exit 1
}

# Check Docker Compose
try {
    docker compose version | Out-Null
} catch {
    Write-Host "Docker Compose is not available!" -ForegroundColor Red
    exit 1
}

# Stop existing containers
Write-Host "Stopping existing containers..." -ForegroundColor Cyan
docker compose down 2>$null

# Build and start
Write-Host "Building and starting services..." -ForegroundColor Cyan
$env:HTTP_PORT = $Port
docker compose up --build -d

# Wait for backend
Write-Host ""
Write-Host "Waiting for backend to be ready..." -ForegroundColor Cyan
$retries = 30
$ready = $false
for ($i = 0; $i -lt $retries; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://localhost:$Port/api" -TimeoutSec 2 -ErrorAction Stop
        $ready = $true
        break
    } catch {
        Start-Sleep -Seconds 2
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
if ($ready) {
    Write-Host "  ALL SERVICES ARE RUNNING!" -ForegroundColor Green
} else {
    Write-Host "  SERVICES STARTED (backend may still be initializing)" -ForegroundColor Yellow
}
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Web Dashboard:  http://localhost:$Port" -ForegroundColor White
Write-Host "  API:            http://localhost:$Port/api" -ForegroundColor White
Write-Host "  Install PWA:    http://localhost:$Port/ar/install" -ForegroundColor White
Write-Host ""
Write-Host "  Login:  admin@dtr-soussmassa.ma" -ForegroundColor Cyan
Write-Host "  Pass:   ChangeMe123!" -ForegroundColor Cyan
Write-Host ""
Write-Host "To share on local network:" -ForegroundColor Yellow
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -ne '127.0.0.1' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -First 1).IPAddress
if ($ip) {
    Write-Host "  http://${ip}:${Port}" -ForegroundColor White
    Write-Host "  Install PWA: http://${ip}:${Port}/ar/install" -ForegroundColor White
}
Write-Host ""
Write-Host "Commands:" -ForegroundColor Yellow
Write-Host "  docker compose logs -f        # View logs" -ForegroundColor Gray
Write-Host "  docker compose down           # Stop all" -ForegroundColor Gray
Write-Host "  docker compose restart        # Restart all" -ForegroundColor Gray

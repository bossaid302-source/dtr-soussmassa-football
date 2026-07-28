#!/bin/bash
# DTR Souss Massa Football - Deploy Script
# Builds and starts all services

set -e
PORT=${1:-80}

echo ""
echo "============================================"
echo "  DTR Souss Massa Football - Deployment"
echo "============================================"
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed!"
    echo "Install: https://docs.docker.com/engine/install/"
    exit 1
fi

# Stop existing
echo "Stopping existing containers..."
docker compose down 2>/dev/null || true

# Build and start
echo "Building and starting services..."
HTTP_PORT=$PORT docker compose up --build -d

# Wait
echo ""
echo "Waiting for backend..."
for i in $(seq 1 30); do
    if curl -s -o /dev/null http://localhost:$PORT/api 2>/dev/null; then
        break
    fi
    sleep 2
done

# Get local IP
IP=$(hostname -I 2>/dev/null | awk '{print $1}' || echo "localhost")

echo ""
echo "============================================"
echo "  ALL SERVICES ARE RUNNING!"
echo "============================================"
echo ""
echo "  Web Dashboard:  http://localhost:$PORT"
echo "  API:            http://localhost:$PORT/api"
echo "  Install PWA:    http://localhost:$PORT/ar/install"
echo ""
echo "  Login:  admin@dtr-soussmassa.ma"
echo "  Pass:   ChangeMe123!"
echo ""
echo "To share on local network:"
echo "  http://$IP:$PORT"
echo "  Install PWA: http://$IP:$PORT/ar/install"

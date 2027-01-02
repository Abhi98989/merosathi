#!/usr/bin/env bash
# Automated Himalayan Host (DirectAdmin + LiteSpeed + CloudLinux Node.js Selector) Deploy Script
set -euo pipefail

APP_DIR="$HOME/merosathi"
NODE_VER="${NODE_VER:-24}"

echo "=== [1/4] Updating repository ==="
cd "$APP_DIR"
git fetch origin main
git reset --hard origin/main

echo "=== [2/4] Building & migrating Express backend ==="
source "$HOME/nodevenv/merosathi/backend/${NODE_VER}/bin/activate"
cd "$APP_DIR/backend"
npm ci --include=dev
npm run build
npm run migrate:up
mkdir -p tmp
touch tmp/restart.txt
deactivate || true

echo "=== [3/4] Building Next.js frontend & Admin CMS ==="
source "$HOME/nodevenv/merosathi/${NODE_VER}/bin/activate"
cd "$APP_DIR"
npm ci --include=dev --ignore-scripts
npx prisma generate
RAYON_NUM_THREADS=1 UV_THREADPOOL_SIZE=2 NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS="--max-old-space-size=1536" npm run build
mkdir -p tmp
touch tmp/restart.txt
deactivate || true

echo "=== [4/4] Verifying live API health ==="
sleep 3
curl -fsS https://api.merodigitalsathi.com/api/v1/health || true
echo ""
echo "Deployment complete!"

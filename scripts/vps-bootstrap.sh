#!/usr/bin/env bash
# First-time VPS setup: Docker + firewall for Shadow Agent
set -euo pipefail

echo "==> Shadow Agent VPS bootstrap"

if ! command -v docker >/dev/null 2>&1; then
  echo "==> Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable docker
  systemctl start docker
fi

if ! docker compose version >/dev/null 2>&1; then
  echo "ERROR: docker compose plugin missing after install"
  exit 1
fi

if command -v ufw >/dev/null 2>&1; then
  ufw allow 22/tcp || true
  ufw allow 3000/tcp || true
  ufw --force enable || true
fi

mkdir -p /opt/shadow-agent
echo "==> Bootstrap done. Deploy files to /opt/shadow-agent and run: docker compose up -d --build"

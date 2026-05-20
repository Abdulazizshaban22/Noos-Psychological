#!/usr/bin/env bash
set -euo pipefail
export DOMAIN="${DOMAIN:-nus.example.com}"
export TURN_SECRET="${TURN_SECRET:-CHANGE_ME_TURN_STATIC_SECRET}"
export USE_ONNX="${USE_ONNX:-false}"
echo "[+] DOMAIN=$DOMAIN"
echo "[+] USE_ONNX=$USE_ONNX"
docker compose -f docker-compose.yml -f compose.prod.override.yml up -d --build
docker compose ps

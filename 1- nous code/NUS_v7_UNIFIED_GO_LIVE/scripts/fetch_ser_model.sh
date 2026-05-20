#!/usr/bin/env bash
set -euo pipefail
MODEL_URL="${MODEL_URL:-https://example.com/ser.onnx}"
DEST="services/safety-ml/models"
mkdir -p "$DEST"
echo "[+] Fetching SER ONNX from $MODEL_URL"
curl -L "$MODEL_URL" -o "$DEST/ser.onnx"
echo "[+] Done. Set USE_ONNX=true in .env then: docker compose build safety-ml && docker compose up -d safety-ml"

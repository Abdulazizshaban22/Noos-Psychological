#!/usr/bin/env bash
set -e
echo "== NUS v4 Smoke Test =="

curl -s http://localhost/ | head -n 5

echo "[1] AI Core health"
curl -s http://localhost/ai/health

echo "
[2] Twin (dummy user)"
curl -s http://localhost/api/twin/state/00000000-0000-0000-0000-000000000001

echo "
[3] Therapist plan"
curl -s -X POST http://localhost/api/therapist/plan   -H 'content-type: application/json'   -d '{"text":"أنا دائمًا قلق", "tone":"stressed", "wbi":0.4}'

echo "
[4] ZK submit demo"
curl -s -X POST http://localhost/zk/submit/a -H 'content-type: application/json' -d '{"key":"daily_wbi","share":0.3}'
curl -s -X POST http://localhost/zk/submit/b -H 'content-type: application/json' -d '{"key":"daily_wbi","share":0.4}'

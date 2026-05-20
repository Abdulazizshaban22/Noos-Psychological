#!/usr/bin/env bash
set -euo pipefail
BASE=${1:-http://localhost}
echo "[SMOKE] $BASE"
curl -s $BASE/api/safety/score -H 'content-type: application/json' -d '{"text":"test"}' | jq .ok
curl -s $BASE/api/anon/vent -H 'content-type: application/json' -d '{"body":"hello"}' | jq .ok
curl -s $BASE/api/coaching/program -H 'content-type: application/json' -d '{"title":"Smoke","description":"Test","days":7}' | jq .ok
curl -s $BASE/api/consulting/practitioners | jq .ok

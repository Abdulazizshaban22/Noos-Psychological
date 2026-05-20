
# NUS v7 — XR + HRV + Release Entitlements Patch

This patch adds:
- **bio-bridge service** → `POST /api/hrv/ingest` (proxied to `bio-bridge:8090/ingest`) and broadcasts via WebSocket to `web:/hrv`.
- **WebXR pages** → `/xr/beach` and `/xr/breathe` listening live to HRV WebSocket.
- **iOS templates** → HealthKit entitlements + `PrivacyInfo.xcprivacy` example.
- **Android templates** → Health Connect permissions snippet.

## Apply
1) Copy `patch/services/bio-bridge/` to your repo → `services/bio-bridge/`.
2) Append to `gateway/nginx.conf` inside `server {}`:
```
location /api/hrv/ { proxy_pass http://bio-bridge:8090/; }
```
3) Copy `patch/web/pages/xr/*` into your web pages folder (`web/pages/xr/`).
4) Rebuild:
```bash
docker compose build web bio-bridge gateway && docker compose up -d
```

## Test
- Open `http://localhost/xr/beach` or `/xr/breathe`.
- From iOS/Android bridge, POST:
```
POST /api/hrv/ingest
{ "hr": 70, "hrv": 65, "source": "HealthKit" }
```
You should see the sphere cadence/scale adapting instantly.

## Notes
- To enable **SER (ONNX)**, use the previous `NUS_v7_mobile_SER_patch` and place your `models/ser.onnx`. The `/api/safety/ser/score` endpoint will switch to ONNX automatically when `USE_ONNX=true`.

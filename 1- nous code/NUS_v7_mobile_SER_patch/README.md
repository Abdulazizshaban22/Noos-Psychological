
# NUS v7 — Mobile HRV Bridges + SER(ONNX) Patch

This patch contains:
1) **iOS (Swift/HealthKit)** app to read **HR** and **HRV (SDNN)** and POST to your NUS gateway → `/api/hrv/ingest`.
2) **Android (Kotlin/Health Connect)** sample to read **HeartRate / HRV** and POST to `/api/hrv/ingest`.
3) **safety-ml** drop-in upgrade enabling **ONNX Runtime** for SER (audio) with fallback if the model is absent.

> Apply this patch on top of `NUS_v7_Sovereign_OS`. Replace `services/safety-ml/*` with the provided files. Mobile projects can run independently and point to your gateway URL.

## Quick Steps

### 0) Gateway & NUS v7 running
```bash
cp .env.example .env
# (optional) set USE_ONNX=true in .env
docker compose up -d --build
```

### 1) Upgrade safety-ml (SER ONNX)
- Copy `patch/services/safety-ml/*` into your repo at `services/safety-ml/` (overwrite).
- Put your ONNX model at: `services/safety-ml/models/ser.onnx`
- Ensure `.env` has `USE_ONNX=true`

Rebuild only this service:
```bash
docker compose build safety-ml && docker compose up -d safety-ml
curl -s http://localhost/api/safety/ser/score -H 'content-type: application/json'   -d '{"signal":"<base64 WAV mono 16kHz>"}' | jq
```

### 2) iOS — HealthKit Bridge (SwiftUI)
- Open `mobile/ios/NUSHRVBridge.xcodeproj` (or create a new app and drop in the files)
- Enable **HealthKit Capability** in Signing & Capabilities
- In `Config.plist`, set `API_BASE` to your gateway (e.g., `http://localhost` or `https://your-domain`)
- Run on a device with Apple Watch or simulator with mocked data

### 3) Android — Health Connect Bridge
- Open `mobile/android` in Android Studio
- Add the Health Connect SDK dependency (AndroidX)
- Grant Health Connect permissions on first run
- Set `API_BASE` in `app/src/main/res/xml/network_security_config.xml` or in the code
- Run; press "Sync Now" to POST current HR/HRV

---

## HTTP format (both mobile apps)
```
POST /api/hrv/ingest
{ "hr": <int>, "hrv": <int>, "source": "HealthKit|HealthConnect" }
```

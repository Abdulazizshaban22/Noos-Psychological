
# NUS v6.2 — XR + SER + HealthKit/Connect + Screeners

This patch adds:
1) **Full WebXR scenes** (A-Frame) — beach / calm room with 3D audio + resonant-breath pacing.
2) **SER (Speech Emotion Recognition) endpoint** inside `safety-ml` via `onnxruntime-node` (optional ONNX model).
3) **HealthKit / Health Connect bridge** — secure HTTP ingest for HR/HRV → broadcast over WebSocket to `/xr/breathe` & `/xr/beach`.
4) **WHO-5 / PHQ‑9 / GAD‑7** forms & scoring inside the web app (NUS for Work & individuals).

> Works on top of v6.1 Enterprise (safety-ml, org, web, gateway, db). You can run this alone too.

## Quick start
```bash
cp .env.example .env
docker compose up -d --build

# Open: http://localhost/
# XR scenes:   /xr/beach , /xr/room
# Breathe 2D:  /xr/breathe
# Safety demo: /demo-safety
# Screeners:   /assessments/who5 , /assessments/phq9 , /assessments/gad7
```

## Health data → WebSocket
Send HR/HRV (from native apps/Shortcuts/companion) to:
```
POST /api/hrv/ingest  { "hr": 72, "hrv": 58, "source": "HealthKit|HealthConnect" }
```
All connected XR pages subscribed to `/hrv` WS will adapt the pace/radius to HRV (defaults to resonant ~6 bpm when HRV unknown).

## SER (Speech Emotion Recognition)
Place an ONNX model at `services/safety-ml/models/ser.onnx` (wav2vec or 1D‑CNN exported to ONNX).
Endpoint:
```
POST /api/safety/ser/score  { "signal": "<base64 WAV 16kHz mono>" }
→ { ok, emotion, scores: {neutral, happy, sad, angry, fear, disgust, surprise} }
```
If the model is missing, a **lightweight spectral heuristic** runs as a fallback (non‑diagnostic).

## Licensing & clinical notes
- **WHO‑5**: scoring and use per WHO guidance; cut‑off 50/100 suggests poor well-being.
- **PHQ‑9 & GAD‑7**: Pfizer allows **free use without permission**; provide attribution. These are **screeners only**, not diagnostic tools.
- Emergency banner shows if PHQ‑9 Q9 indicates risk or if Safety‑ML signals **CRITICAL**.

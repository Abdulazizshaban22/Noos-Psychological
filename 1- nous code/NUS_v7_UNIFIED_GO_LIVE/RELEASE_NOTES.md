
# NUS v7 — Unified Release (Web + AI + XR + Mobile)
- Merged base v7 with **Mobile Bridges** (iOS HealthKit / Android Health Connect).
- Upgraded **safety-ml** to support **SER via ONNX Runtime** (fallback if model absent).
- Added **bio-bridge** and **/api/hrv/** proxy, broadcasting to **/hrv** WebSocket.
- Added **WebXR** pages: `/xr/beach` and `/xr/breathe` bound to HRV stream.
- Included **iOS Entitlements + PrivacyInfo.xcprivacy** and **Android permissions** templates.

# NUS v5 — Marketplace + NUS for Work (KSA-ready)

This package adds:
- Licensed Practitioners **Marketplace** (profiles, availability, booking, payments, WebRTC video)
- **e‑Prescription / Medical Report** bridge (FHIR MedicationRequest; Wasfaty connector stub)
- **Org Suite ("NUS for Work")**: 6-dimension assessments, HR dashboards, anonymous sessions
- **Clinical Assessments**: PHQ‑9, GAD‑7 with scoring + triage (item‑9 escalation)
- **Support Groups / Webinars** (rooms, schedule, RSVP)
- **Mobile & Store**: iOS/Android checklist and metadata templates

> Built to extend your NUS v4.x stack. Services are dockerized and use Postgres. See `docker-compose.yml`.

## Quick start
```bash
cp .env.example .env
docker compose up -d --build
```

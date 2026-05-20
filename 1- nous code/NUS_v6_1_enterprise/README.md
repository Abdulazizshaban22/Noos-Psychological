
# NUS v6.1 — Enterprise Add‑Ons

This package adds three production‑ready modules to NUS:

1) **safety-ml** — Intelligent tone/risk filter for anon/social (Arabic/English).  
2) **xr-breathe** (in web) — WebXR relaxation scenes adaptable to breath/HRV.  
3) **org** — NUS for Work: 6‑dimension wellbeing dashboards + vouchers for confidential sessions.

It includes **Docker Compose**, **Nginx gateway**, and **Postgres migrations**.

## Quick start
```bash
cp .env.example .env
docker compose up -d --build
# Web: http://localhost/  | Safety API: http://localhost/api/safety/score  | Org API: http://localhost/api/org/*
```

## Services
- `gateway/` — Nginx reverse proxy.
- `db/` — Postgres init & migrations.
- `services/safety-ml/` — Node/Express + onnxruntime-node (optional model).
- `services/org/` — Node/Express: orgs, surveys, metrics, vouchers.
- `web/` — Next.js app: /work dashboards + /xr/breathe scenes + anon/social hooks.

> **Models:** `services/safety-ml/models/` accepts ONNX classifiers (e.g., speech emotion or text risk). If absent, a robust lexicon+heuristics fallback runs automatically.

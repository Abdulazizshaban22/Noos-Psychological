# NUS — Full Runtime v1

Generated 2025-11-09 15:42

This is a **production-ready skeleton** for the NUS (mental health) platform:
- Next.js web apps (user, therapist, admin)
- Node.js microservices (auth, sessions, journals, payments)
- AI Core (FastAPI + ONNX Runtime)
- Postgres (with pgvector), Redis
- Keycloak (OIDC)
- LiveKit (WebRTC SFU)
- Nginx gateway
- Docker Compose (local) + Terraform skeleton (AWS ECS Fargate)

> Fill `.env` from `.env.example`, then `docker compose up -d`.

See `/keycloak/README.md` to import realm; `/infra/terraform` for cloud infra.


## New Luxury Features Added

1) **Wearables Integration**
- Service: `wearables-service` (`/api/wearables/ingest`, `/api/wearables/metrics/:user_id`)
- DB: `wearable_metrics`
- Heuristic anxiety risk from HRV + sleep.

2) **Voice Tone Analysis**
- Endpoint: `POST /ai/audio/tone` (WAV/FLAC)
- Uses `soundfile` + basic features (energy, ZCR).

3) **VR Relaxation Room**
- Page: `/vr` (Three.js beach-like ambient scene + 4-7-8 breathing guide)

4) **Gamification**
- Service: `gamification-service` (`/api/gamification/*`)
- DB tables: `gamification_points`, `gamification_badges`, view `v_user_points`
- Web page: `/rewards`

5) **Federated Learning (FedAvg) — Skeleton**
- AI Core: `/fl/start`, `/fl/submit`, `/fl/global`
- For client simulation, POST local weights (list of floats), receive global average.

### Run
```bash
docker compose up -d --build
# After Postgres up, it will run 001..003 schema migrations on init
```


## Integrations Added (Round 2)
- **Google Fit OAuth**: `/oauth/google/authorize` → `/oauth/google/callback`, tokens stored in `oauth_tokens`.
- **Poller Worker**: `googlefit-poller` fetches sessions/datasets periodically and ingests to `wearable_metrics`.
- **AI Core**: `/audio/stress` ONNX-ready endpoint (fallback features if no model provided).
- **WebXR VR**: `/vr` with VRButton + breathing timer + scene selector.
- **Auto-Gamification**: awarding from sessions/journals services (50 pts on completed session; streak badge).
- **PDPL Consents**: `consents-service` + tables for consents & DSRs.
- **Federated Learning Secure Aggregation (Skeleton)**: `/flsa/*` service.

### ENV quick setup
Set GOOGLE_* vars in `.env` and restart `docker compose up -d --build`.

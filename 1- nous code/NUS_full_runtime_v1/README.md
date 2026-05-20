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

# NUS v6 — Social + Coaching + Consulting + Anonymous Venting (Full Stack)

This package delivers four new pillars on top of NUS (and includes all v5 services):
- **NUS Social**: posts, comments, follows, topics, rooms (text/audio) with lightweight moderation.
- **NUS Coaching**: programs, sessions, tasks, progress & streaks; coach marketplace integration.
- **NUS Consulting**: expanded licensed practitioners marketplace (profiles/booking/payments/video) + clinical notes (SOAP) and session logs.
- **NUS Vent (Anonymous)**: anonymous 1:1 or group venting rooms with ephemeral logs and safety guardrails.

It bundles:
- Web app (Next.js 14 / app router, RTL-friendly)
- Microservices (Node.js/Express) + Postgres
- WebRTC signaling (video-service) & WebSocket hubs
- Gateway (Nginx)
- Docker Compose for local deployment

> Compliance-by-design: PDPL (Saudi), App Store privacy (5.1), WebRTC stats, and WebSocket (RFC 6455) references in docs.

## Quick start
```bash
cp .env.example .env
docker compose up -d --build
# Web: http://localhost/
```

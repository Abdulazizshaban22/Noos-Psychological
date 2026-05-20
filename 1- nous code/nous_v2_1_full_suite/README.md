# [nous] — NOÛS Platform (MVP + Prod Package)

This monorepo contains the **independent** NOÛS platform: therapy sessions, emotion intelligence (Arabic-first),
journals, philosophy library, admin/compliance, mobile/web apps, and infra.

> Stack: Next.js 14 (App Router) • NestJS (REST/GraphQL) • FastAPI (AI) • WebRTC • Postgres + pgvector • Redis • Docker Compose • Helm/ArgoCD stubs • Terraform stubs.

## Quick Start (Dev)
1) Ensure Docker is installed.
2) Create a `.env` at repo root (see `.env.example`).
3) Run:
```bash
docker compose -f docker-compose.yml up --build
```
4) Open Web UI: http://localhost:3000

Services:
- web:3000 — Next.js UI
- auth:4001 — Auth service (NestJS)
- sessions:4002 — Sessions service (NestJS)
- rtc:4003 — WebRTC signaling (socket.io)
- journals:4004 — Journals service (NestJS)
- payments:4005 — Payments webhook stub (Express)
- insights:8000 — FastAPI Emotion AI
- postgres:5432, redis:6379, coturn:3478 (TURN)

**Note**: This is a production-oriented MVP skeleton. Replace demo secrets, harden configs before internet exposure.

## Production
- Use `infra/helm/` charts with your cluster/ArgoCD.
- Use `infra/terraform/` to provision VPC/DB/Cache and secure networking (stubs included).
- Configure a managed TURN or self-host coturn with strong secrets and TLS.

## Compliance
- See `docs/compliance/` PDPL/Telehealth templates. Fill org/legal specifics before launch.

## ONNX Model (Tiny)
A tiny placeholder ONNX file is mounted into the insights service at `/models/arabic_sentiment_tiny.onnx`.
- Set `ONNX_MODEL_PATH=/models/arabic_sentiment_tiny.onnx` (already in compose).
- To enable ONNX Runtime inference, add `onnxruntime` to the image and replace the placeholder with your trained model.

## Fairness Pipeline
See `ml/bias_pipeline/`. Install `requirements.txt` locally and run `pipeline.py` on your internal dataset.
Reports are saved to `ml/bias_pipeline/reports/`.

## Cloud (AWS me-south-1) — GitOps quickstart
1. **Terraform** (`infra/terraform/`): initialize VPC/DB/Redis in *me-south-1*.
   ```bash
   cd infra/terraform
   terraform init
   terraform apply -var='project=nous' -var='region=me-south-1'
   ```
2. **ArgoCD**: install in cluster then apply App-of-Apps.
   ```bash
   kubectl create namespace argocd
   kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
   kubectl apply -f infra/argo/app-of-apps.yaml
   ```
3. **Helm**: update image tags and values per environment and let ArgoCD sync.

## Go‑Live Quickrun (v1.4)
1) Create EKS: `eksctl create cluster -f deploy/eks/cluster.yaml`
2) Install ArgoCD: `bash deploy/scripts/03_install_argocd.sh`
3) Install AWS LB Controller: `bash deploy/scripts/04_install_aws_lb_controller.sh`
4) Install External Secrets Operator: `bash deploy/external-secrets/install_eso.sh` then apply `clustersecretstore.yaml` and needed `ExternalSecret` manifests.
5) Build & push images to ECR: `bash deploy/scripts/06_ecr_build_push.sh`
6) Apply Ingress: `kubectl apply -f infra/ingress/alb-ingress.yaml`

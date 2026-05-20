# NOÛS Go‑Live Runbook (v2.1)
1) EKS cluster up (eksctl), ESO, ALB Controller
2) ArgoCD install + App-of-Apps
3) Push images to ECR; update Helm values (domain/ACM/registry/tag)
4) Deploy observability (otel-collector + Prometheus + Loki)
5) Roll out apps; verify health; smoke tests
6) Enable Pilot subdomain with limited users; collect metrics

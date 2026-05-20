# Pilot Commands

export DOMAIN=pilot.nous.sa
export ACCOUNT_ID=<YOUR_AWS_ACCOUNT_ID>
export ACM_ARN=arn:aws:acm:me-south-1:<YOUR_AWS_ACCOUNT_ID>:certificate/<CERT_ID>
export TAG=pilot

bash deploy/scripts/11_set_values_live.sh
envsubst < infra/ingress/alb-ingress-pilot.yaml | kubectl apply -f -

# Deploy Observability (if not already)
kubectl apply -f infra/observability/otel-collector.yaml || true
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm upgrade -i prom prometheus-community/prometheus -n observability --create-namespace -f infra/observability/prometheus-values.yaml || true
helm repo add grafana https://grafana.github.io/helm-charts
helm upgrade -i loki grafana/loki -n observability --create-namespace -f infra/observability/loki-values.yaml || true

kubectl apply -f infra/observability/prometheus-recording-rules.yaml

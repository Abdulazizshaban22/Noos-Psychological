# Observability
- Apps export OTLP to collector (4318)
- Prometheus scrapes collector at :9464
- Loki gathers pod logs via Helm chart (monolithic) — consider promtail/alloy.
Queries: latency p95, error rate, RTC join failures, ONNX inference time.

#!/usr/bin/env bash
set -euo pipefail
: "${DOMAIN:?set DOMAIN}"; : "${ACCOUNT_ID:?set ACCOUNT_ID}"; : "${ACM_ARN:?set ACM_ARN}"; : "${TAG:=pilot}"
envsubst < infra/helm/values-live.tmpl.yaml > infra/helm/values-live.yaml
echo "Wrote infra/helm/values-live.yaml with DOMAIN=$DOMAIN TAG=$TAG ACCOUNT_ID=$ACCOUNT_ID"

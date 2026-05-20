#!/usr/bin/env bash
set -euo pipefail
AWS_REGION=${AWS_REGION:-me-south-1}
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGISTRY=$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com
SERVICES=(auth sessions rtc journals payments insights web admin)
for S in "${SERVICES[@]}"; do
  aws ecr describe-repositories --repository-names nous/$S --region $AWS_REGION >/dev/null 2>&1 ||     aws ecr create-repository --repository-name nous/$S --region $AWS_REGION >/dev/null
  aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $REGISTRY
  docker build -t nous/$S:latest ./services/$S 2>/dev/null || docker build -t nous/$S:latest ./apps/$S 2>/dev/null || true
  docker tag nous/$S:latest $REGISTRY/nous/$S:latest
  docker push $REGISTRY/nous/$S:latest
done
echo "Done pushing to ECR: $REGISTRY"

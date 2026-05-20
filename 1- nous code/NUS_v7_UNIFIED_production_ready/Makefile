
SHELL := /bin/bash

build:
	docker compose build

up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

rebuild-safety:
	docker compose build safety-ml && docker compose up -d safety-ml

ci-smoke:
	bash scripts/ci_smoke.sh

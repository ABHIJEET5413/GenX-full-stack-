#!/usr/bin/env bash
set -euo pipefail

echo "1. Checking compose stack health..."
docker compose -f compose.yaml -f compose.prod.yaml ps

echo "2. Chaos drill: restart one messaging replica"
docker compose -f compose.yaml -f compose.prod.yaml restart messaging-service

echo "3. Chaos drill: pause and restore redis"
docker compose pause redis && sleep 3 && docker compose unpause redis

echo "Chaos drills completed."

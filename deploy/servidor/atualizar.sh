#!/usr/bin/env bash
# Roda NO SERVIDOR: compila o código de /opt/metamorphose/fonte e publica em www/.
# Normalmente é chamado pelo deploy/publicar.sh, a partir do computador.
set -euo pipefail
cd /opt/metamorphose

# Build num container Node temporário, com limite de memória para não incomodar o FullBag
docker run --rm --memory 2g \
  -u "$(id -u):$(id -g)" -e HOME=/tmp \
  -v /opt/metamorphose/fonte:/app -w /app \
  node:24-bookworm-slim sh -c 'npm ci --no-audit --no-fund && npm run build'

# --delete remove o que já não existe no build; o config.php vem de deploy/servidor/
rsync -a --delete --exclude 'api/config.php' fonte/dist/ www/
cp fonte/deploy/servidor/config.php www/api/config.php

# Configuração dos containers (só os deste site)
cp fonte/deploy/servidor/{compose.yaml,nginx.conf,php-fpm-env.conf,backup.sh,LEIA-ME.md} .
docker compose up -d
docker compose exec -T web nginx -t
docker compose exec -T web nginx -s reload

echo "Site atualizado: $(date '+%F %T')"

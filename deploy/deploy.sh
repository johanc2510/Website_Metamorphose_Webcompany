#!/usr/bin/env bash
# Compila o site e envia para o servidor via rsync.
# Uso: DEPLOY_TARGET=usuario@servidor:/var/www/metamorphose ./deploy/deploy.sh
set -euo pipefail

: "${DEPLOY_TARGET:?Defina DEPLOY_TARGET, ex.: usuario@servidor:/var/www/metamorphose}"

npm ci
npm run build

# --delete remove do servidor o que já não existe no build,
# mas preserva o config.php do formulário, que só existe no servidor.
rsync -avz --delete \
  --exclude 'api/config.php' \
  dist/ "${DEPLOY_TARGET}/dist/"

echo "Publicado em ${DEPLOY_TARGET}"

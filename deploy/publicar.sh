#!/usr/bin/env bash
# Roda NO COMPUTADOR: envia o código para o servidor próprio e publica.
# Uso: ./deploy/publicar.sh
set -euo pipefail
cd "$(dirname "$0")/.."

SSH="ssh -i $HOME/.ssh/fullbag_servidor johan@metamorphose"

tar -czf - --exclude=node_modules --exclude=dist --exclude=.astro --exclude=.git --exclude=.env . \
  | $SSH 'rm -rf /opt/metamorphose/fonte && mkdir -p /opt/metamorphose/fonte && tar -xzf - -C /opt/metamorphose/fonte'

$SSH 'bash /opt/metamorphose/fonte/deploy/servidor/atualizar.sh'

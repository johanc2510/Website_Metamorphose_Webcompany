#!/usr/bin/env bash
# Backup diário dos contatos do formulário (dados/) e do .env. Guarda 14 dias.
# Agendado em /etc/cron.d/metamorphose-backup (roda como root, às 04:00, a partir de /opt/metamorphose/backup.sh).
set -euo pipefail
cd /opt/metamorphose

arquivo="backups/metamorphose-$(date +%F).tar.gz"
tar -czf "$arquivo" dados .env
chmod 600 "$arquivo"
find backups -name 'metamorphose-*.tar.gz' -mtime +14 -delete

echo "$(date '+%F %T') backup ok: $arquivo"

# Metamorphose Webcompany — site no servidor próprio

Site institucional da Metamorphose Webcompany (https://metamorphose-webcompany.com.br), feito em Astro (HTML estático) com um formulário de contato em PHP. Não tem banco de dados.

Fica separado do FullBag: pasta e projeto Docker próprios (`metamorphose`), sem acesso ao banco nem aos containers do FullBag.

## Onde está cada coisa

| O quê | Onde |
| --- | --- |
| Pasta | `/opt/metamorphose/` |
| Porta | `127.0.0.1:3200` (só localhost; o Cloudflare Tunnel chega aqui) |
| Containers | `metamorphose-web-1` (nginx, 256 MB) e `metamorphose-php-1` (PHP-FPM, só o formulário, 256 MB) |
| Site publicado | `www/` |
| Código-fonte da última publicação | `fonte/` |
| Senhas (SMTP) e chave do formulário | `.env` (chmod 600, nunca no git) |
| Contatos recebidos (cópia de cada envio) | `dados/contatos.jsonl` |
| Backup | `backups/`, diário às 04:00, guarda 14 dias (`/etc/cron.d/metamorphose-backup`, log em `backups/backup.log`) |
| Túnel | `/etc/cloudflared/config.yml`, linhas `metamorphose-webcompany.com.br` e `www.` → `http://127.0.0.1:3200` |

O HTTPS é feito pela Cloudflare. O nginx do container redireciona o `www` para o domínio sem www e serve as URLs sem `.html`.

## Como atualizar

No computador, na pasta do projeto:

```bash
./deploy/publicar.sh
```

Esse comando envia o código para `fonte/`, compila o site num container Node temporário, copia o resultado para `www/` e recarrega o nginx. Também aplica as mudanças feitas em `deploy/servidor/` (compose.yaml, nginx.conf).

Para compilar de novo o que já está em `fonte/`, rode no servidor: `bash /opt/metamorphose/fonte/deploy/servidor/atualizar.sh`.

## Como reiniciar

```bash
cd /opt/metamorphose
docker compose restart          # reinicia só este site
docker compose ps               # estado
docker compose logs --tail 50   # erros
curl -I http://127.0.0.1:3200 -H 'Host: metamorphose-webcompany.com.br'
```

Os containers voltam sozinhos depois de uma queda de energia (`restart: unless-stopped`).

## E-mail do formulário

Sem SMTP no `.env`, os contatos não chegam por e-mail, mas ficam guardados em `dados/contatos.jsonl`. Para ativar o e-mail, preencha `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` e `SMTP_PASS` no `.env` e rode `docker compose up -d php`.

Para ler os contatos: `sudo cat /opt/metamorphose/dados/contatos.jsonl`.

## Restaurar um backup

```bash
cd /opt/metamorphose
sudo tar -xzf backups/metamorphose-AAAA-MM-DD.tar.gz   # restaura dados/ e .env
docker compose up -d
```

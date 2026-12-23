# Metamorphose Webcompany — website

Site institucional da Metamorphose Webcompany ([metamorphose-webcompany.com.br](https://metamorphose-webcompany.com.br)).

- **[Astro](https://astro.build)**: gera HTML estático, com JavaScript só onde é preciso (animação do hero, menu, formulário). A página inicial transfere cerca de 20 kB de HTML+CSS+JS comprimidos, mais as fontes.
- **CSS próprio**, sem framework. Os tokens de cor, tipografia e espaço estão em [src/styles/global.css](src/styles/global.css).
- **Conteúdo em Markdown**: serviços, projetos e artigos são arquivos `.md`. Adicionar conteúdo não exige mexer no código.
- **Formulário em PHP** ([public/api/contato.php](public/api/contato.php)), sem dependências. Funciona em praticamente qualquer servidor.

## Desenvolvimento

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # verifica os tipos e gera dist/
npm run preview    # serve dist/ localmente
```

Requisitos: Node 20 ou superior. O formulário só funciona num servidor com PHP; no `npm run dev`, o envio devolve um erro.

## Onde alterar cada coisa

| O quê | Onde |
| --- | --- |
| E-mail, telefones, redes, dados legais (CNPJ), métricas | [src/site.config.ts](src/site.config.ts) |
| Serviços (uma página por arquivo) | [src/content/servicos/](src/content/servicos/) |
| Projetos do portfólio | [src/content/projetos/](src/content/projetos/) e imagens em [src/assets/projetos/](src/assets/projetos/) |
| Artigos, insights, estudos de caso | [src/content/conteudos/](src/content/conteudos/) |
| Etapas da metodologia e princípios | [src/data/metodologia.ts](src/data/metodologia.ts) |
| Cores, tipografia, espaçamentos | [src/styles/global.css](src/styles/global.css) |
| Animação da borboleta (hero) | [src/scripts/metamorphosis.ts](src/scripts/metamorphosis.ts) |

### Adicionar um projeto

1. Coloque a imagem de capa em `src/assets/projetos/` (de preferência com 1600 px de largura ou mais; o build gera versões WebP otimizadas).
2. Copie um arquivo de `src/content/projetos/` e mude o nome, por exemplo `clinica-x.md`. O nome do arquivo vira a URL: `/projetos/clinica-x`.
3. Preencha o cabeçalho. `services` usa os nomes dos arquivos de serviços. Use `featured: true` para mostrar o projeto na página inicial e `draft: true` para escondê-lo enquanto escreve.
4. Escreva o desafio, a solução e os resultados em Markdown. Apresente apenas resultados que possam ser comprovados.

Os artigos funcionam da mesma forma (`type`: `Artigo`, `Insight` ou `Estudo de caso`) e aparecem automaticamente na lista, na página inicial, no RSS e no sitemap.

## Publicação no servidor

O build gera a pasta `dist/` com o site completo. Basta servir essa pasta com PHP 8.1 ou superior (com as extensões `mbstring` e `openssl`, presentes por padrão na maioria das instalações).

### 1. Configurar o formulário

No servidor, dentro de `dist/api/`:

```bash
cp config.example.php config.php
```

Preencha o `config.php`. O arquivo explica cada campo.

- **SMTP (recomendado).** Use uma caixa do próprio domínio, por exemplo `site@metamorphose-webcompany.com.br`, para que os e-mails não caiam no spam. Com o Gmail, use uma *senha de app*.
- **`storage_dir`** deve ser uma pasta fora de `dist/` onde o PHP possa escrever, por exemplo `/var/lib/metamorphose`. Ela guarda o controle de limite de envios e, com `save_copy`, uma cópia de cada contato em `contatos.jsonl`. Se o e-mail falhar, nenhum contato se perde.

O `config.php` não entra no git e é preservado pelo script de deploy.

### 2a. Nginx (VPS)

Use [deploy/nginx.conf](deploy/nginx.conf): HTTPS, redirecionamento de www, URLs sem `.html`, cache, compressão, cabeçalhos de segurança, CSP e PHP-FPM só para o endpoint do formulário.

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/metamorphose
sudo ln -s /etc/nginx/sites-available/metamorphose /etc/nginx/sites-enabled/
sudo certbot --nginx -d metamorphose-webcompany.com.br -d www.metamorphose-webcompany.com.br
sudo nginx -t && sudo systemctl reload nginx
```

Ajuste no arquivo o caminho do socket do PHP-FPM (`php8.3-fpm.sock`) e a pasta `root`.

### 2b. Apache (hospedagem compartilhada / cPanel)

O arquivo [public/.htaccess](public/.htaccess) já vai dentro de `dist/`. Envie o **conteúdo** de `dist/` para a pasta pública (`public_html`) e ative o SSL no painel.

### 2c. Servidor próprio (Docker + Cloudflare Tunnel)

Este é o modo usado hoje. O site roda em `/opt/metamorphose/` no servidor `metamorphose`, com nginx e PHP em Docker, na porta `127.0.0.1:3200`, e sai para a internet pelo Cloudflare Tunnel. Os arquivos estão em [deploy/servidor/](deploy/servidor/), e o [LEIA-ME](deploy/servidor/LEIA-ME.md) explica o funcionamento. Para publicar:

```bash
./deploy/publicar.sh
```

### 3. Enviar atualizações

```bash
DEPLOY_TARGET=usuario@servidor:/var/www/metamorphose ./deploy/deploy.sh
```

O script compila o site e sincroniza `dist/` via rsync.

## Métricas (opcional, sem cookies)

Em [src/site.config.ts](src/site.config.ts), preencha `analytics` com Plausible ou Umami (pode ser auto-hospedado). O envio do formulário já dispara o evento de conversão `Contato enviado`. Acrescente o domínio do script em `script-src` e `connect-src` na CSP (nginx.conf / .htaccess).

## Ícones e imagem de partilha

- `node scripts/generate-icons.mjs` gera os PNG a partir de [public/favicon.svg](public/favicon.svg).
- [public/og.png](public/og.png) (1200×630) é a imagem que aparece ao partilhar links.

## Acessibilidade e desempenho

- HTML semântico, link "ir para o conteúdo", foco visível, navegação por teclado e formulário com mensagens de erro anunciadas.
- Animações desativadas com `prefers-reduced-motion`. A animação do hero pausa fora da tela e quando a aba não está visível.
- Imagens convertidas para WebP com tamanhos responsivos. Fontes servidas do próprio domínio, sem pedidos a terceiros.
- SEO: títulos e descrições por página, canonical, Open Graph, sitemap, RSS e dados estruturados (Organization, Service, Article, FAQ).

---

Layout de referência anterior: [Figma](https://www.figma.com/proto/E1iL0yf5l7W8M4YQVnDIsr/Metamorphose-Webcompany?node-id=1-2&p=f&t=z6RXRiZeZkS1EaWR-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1)

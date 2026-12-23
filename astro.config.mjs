// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://metamorphose-webcompany.com.br',
  // Gera /sobre.html; o servidor serve /sobre sem barra final (ver deploy/)
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !/\/(404|contato\/enviado)$/.test(page) })],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    // scripts sempre em arquivos externos: permite uma Content-Security-Policy sem 'unsafe-inline'
    build: { assetsInlineLimit: 0 },
  },
});

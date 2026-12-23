import type { APIRoute } from 'astro';
import { getConteudos } from '../lib/format';
import { site } from '../site.config';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async () => {
  const conteudos = await getConteudos();
  const items = conteudos
    .map((a) => {
      const url = `${site.url}/conteudos/${a.id}`;
      return `<item><title>${esc(a.data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${a.data.date.toUTCString()}</pubDate><description>${esc(a.data.description)}</description></item>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.name)} | Conteúdos</title><link>${site.url}/conteudos</link><description>${esc(site.description)}</description><language>pt-BR</language>${items}</channel></rss>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};

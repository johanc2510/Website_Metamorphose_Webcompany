// Gera os ícones PNG a partir de public/favicon.svg.  Uso: node scripts/generate-icons.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url));
const ink = { r: 5, g: 11, b: 35, alpha: 1 };

const plain = [
  ['favicon-32.png', 32],
];
// Ícones com fundo da marca (tela inicial, manifest, logotipo para o Google)
const padded = [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
];

for (const [name, size] of plain) {
  await sharp(svg, { density: 384 }).resize(size, size).png().toFile(`public/${name}`);
}

for (const [name, size] of padded) {
  const inner = Math.round(size * 0.7);
  const mark = await sharp(svg, { density: 1024 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: ink } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toFile(`public/${name}`);
}

console.log('Ícones gerados.');

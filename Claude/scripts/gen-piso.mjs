// Gera o piso xadrez em perspectiva (seção infantil) como imagem estática.
// Uso: node scripts/gen-piso.mjs
import sharp from 'sharp';
import { resolve } from 'node:path';

const W = 1800, H = 520;
const cx = W / 2, horizon = -140, f = 760, camH = 1, tile = 0.62;
const proj = (X, Z) => [cx + (f * X) / Z, horizon + (f * camH) / Z];
let polys = '';
for (let j = 0; j < 60; j++) {
  const z1 = 1 + j * tile, z2 = z1 + tile;
  for (let i = -40; i < 40; i++) {
    const x1 = i * tile, x2 = x1 + tile;
    const pts = [proj(x1, z1), proj(x2, z1), proj(x2, z2), proj(x1, z2)];
    if (pts.every(([, y]) => y > H + 5) || pts.every(([, y]) => y < -5)) continue;
    const dark = (i + j) % 2 === 0;
    polys += `<polygon points="${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}" fill="${dark ? '#141414' : '#d9d2c4'}"/>`;
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#141414"/>${polys}</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 74 }).toFile(resolve(import.meta.dirname, '../public/textures/piso-xadrez.webp'));
console.log('piso-xadrez.webp gerado');

// Gera as imagens e texturas do site a partir da foto do salão.
// Uso: node scripts/gen-assets.mjs <caminho-da-foto-do-salao>
// Saída: public/fotos/*.webp e public/textures/*.webp|png
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const src = process.argv[2];
if (!src) {
  console.error('Informe o caminho da foto do salão.');
  process.exit(1);
}

const root = resolve(import.meta.dirname, '..');
const fotos = resolve(root, 'public/fotos');
const tex = resolve(root, 'public/textures');
mkdirSync(fotos, { recursive: true });
mkdirSync(tex, { recursive: true });

// ---------- 1. Hero ----------
// Versão ampliada (lanczos + nitidez leve) para telas grandes e para a textura WebGL.
await sharp(src)
  .resize(2048, 1154, { kernel: 'lanczos3' })
  .sharpen({ sigma: 0.7 })
  .webp({ quality: 80 })
  .toFile(`${fotos}/salao-2048.webp`);
await sharp(src).webp({ quality: 82 }).toFile(`${fotos}/salao-1360.webp`);
// Recorte vertical (4:5) para o celular, centrado na cadeira do meio.
await sharp(src)
  .extract({ left: 400, top: 0, width: 613, height: 766 })
  .resize(920, 1150, { kernel: 'lanczos3' })
  .sharpen({ sigma: 0.7 })
  .webp({ quality: 80 })
  .toFile(`${fotos}/salao-mobile.webp`);

// ---------- 2. Recortes (detalhes da casa) ----------
// Todos ampliados 2x para ficarem nítidos em telas retina, com grão aplicado no CSS.
const crops = {
  'espelho-emerson': [110, 60, 330, 440],
  'cadeira-esquerda': [190, 360, 270, 360],
  'cadeira-centro': [528, 330, 180, 240],
  'cadeira-direita': [870, 402, 275, 364],
  'luminarias': [290, 60, 330, 300],
  'quadros': [735, 190, 240, 190],
  'tijolo-toalhas': [330, 200, 240, 220],
  'espelho-social': [1000, 40, 250, 375],
  'teto-spots': [380, 0, 560, 170],
  'piso': [420, 560, 450, 206],
  'lavatorio': [990, 380, 190, 120],
  'bancada': [1120, 380, 140, 120],
  'estacao-centro': [440, 140, 300, 380],
};
for (const [name, [left, top, width, height]] of Object.entries(crops)) {
  await sharp(src)
    .extract({ left, top, width, height })
    .resize(width * 2, height * 2, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.8 })
    .modulate({ saturation: 0.95 })
    .webp({ quality: 82 })
    .toFile(`${fotos}/${name}.webp`);
}

// ---------- 3. Texturas procedurais ----------
// Gerador pseudoaleatório com semente fixa (resultado sempre igual).
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// 3a. Tijolo aparente — tile sem emenda 1024x576 (8 tijolos por fileira, 12 fileiras, aparelho corrido).
{
  const W = 1024, H = 576, bw = 128, bh = 48, m = 6;
  const tones = ['#a8724f', '#b4835f', '#9c6446', '#c0916b', '#8e5c42', '#b07a55', '#a56c4a', '#bb8a64'];
  let bricks = '';
  for (let r = 0; r < H / bh; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let c = -1; c < W / bw + 1; c++) {
      const x = c * bw + off + m / 2;
      const y = r * bh + m / 2;
      const fill = tones[Math.floor(rnd() * tones.length)];
      const op = (0.82 + rnd() * 0.18).toFixed(2);
      bricks += `<rect x="${x}" y="${y}" width="${bw - m}" height="${bh - m}" rx="2.5" fill="${fill}" fill-opacity="${op}"/>`;
      // volume: luz no topo, sombra embaixo (luz rasante dos spots)
      bricks += `<rect x="${x}" y="${y}" width="${bw - m}" height="${bh - m}" rx="2.5" fill="url(#bv)"/>`;
      // manchas e lascas
      if (rnd() > 0.55) bricks += `<ellipse cx="${x + rnd() * (bw - m)}" cy="${y + rnd() * (bh - m)}" rx="${6 + rnd() * 18}" ry="${3 + rnd() * 7}" fill="#5a3826" fill-opacity="${(0.12 + rnd() * 0.18).toFixed(2)}"/>`;
      if (rnd() > 0.7) bricks += `<rect x="${x + rnd() * (bw - 30)}" y="${y + 2}" width="${10 + rnd() * 20}" height="3" fill="#e2cdb0" fill-opacity="0.18"/>`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="bv" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.16"/>
        <stop offset="0.18" stop-color="#fff" stop-opacity="0"/>
        <stop offset="0.75" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.32"/>
      </linearGradient>
      <filter id="n" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" seed="3"/>
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncA type="table" tableValues="0 0.8"/></feComponentTransfer>
      </filter>
      <filter id="g" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" stitchTiles="stitch" seed="9"/>
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncA type="table" tableValues="0 0.35"/></feComponentTransfer>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="#cbbba3"/>
    <rect width="${W}" height="${H}" filter="url(#n)" opacity="0.6"/>
    ${bricks}
    <rect width="${W}" height="${H}" filter="url(#n)" style="mix-blend-mode:multiply" opacity="0.9"/>
    <rect width="${W}" height="${H}" filter="url(#g)" style="mix-blend-mode:multiply"/>
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 78 }).toFile(`${tex}/tijolo.webp`);
}

// 3b. Madeira escura (piso) — tábuas horizontais 1024x512.
{
  const W = 1024, H = 512, ph = 64;
  const tones = ['#4a2f20', '#56362a', '#3f281b', '#5c3a24', '#472c1e'];
  let planks = '';
  for (let r = 0; r < H / ph; r++) {
    const cut = Math.floor(rnd() * 700) + 150;
    planks += `<rect x="0" y="${r * ph}" width="${W}" height="${ph - 2}" fill="${tones[r % tones.length]}"/>`;
    planks += `<rect x="${cut}" y="${r * ph}" width="2" height="${ph - 2}" fill="#1e120b" fill-opacity="0.8"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><filter id="w" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.11" numOctaves="4" stitchTiles="stitch" seed="4"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="table" tableValues="0 0.6"/></feComponentTransfer>
    </filter></defs>
    <rect width="${W}" height="${H}" fill="#1e120b"/>
    ${planks}
    <rect width="${W}" height="${H}" filter="url(#w)" style="mix-blend-mode:multiply"/>
  </svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 76 }).toFile(`${tex}/madeira.webp`);
}

// 3c. Grão de filme — ruído 256x256 com transparência.
{
  const S = 256;
  const buf = Buffer.alloc(S * S * 4);
  for (let i = 0; i < S * S; i++) {
    const v = Math.floor(rnd() * 255);
    buf[i * 4] = v; buf[i * 4 + 1] = v; buf[i * 4 + 2] = v;
    buf[i * 4 + 3] = 255;
  }
  await sharp(buf, { raw: { width: S, height: S, channels: 4 } }).png().toFile(`${tex}/grao.png`);
}

console.log('Assets gerados em public/fotos e public/textures.');

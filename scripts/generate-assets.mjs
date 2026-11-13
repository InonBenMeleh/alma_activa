#!/usr/bin/env node
// Generates every brand + product image from code:
//   npm run assets
// Outputs (all committed to git):
//   public/products/<slug>/<color>.jpg + <color>-detail.jpg   product shots (logo printed on the garment)
//   public/brand/*                                              mark, logotype, PWA icons
//   src/app/icon.svg, apple-icon.png, favicon.ico                  favicons (Next.js file conventions)
//   public/og.jpg                                                  default social share image
//   src/components/brand/paths.ts                               path data for the <Logo/> component
//
// Requires `sharp` (installed as a devDependency). Set SHARP_PATH to use a different build.
// `node scripts/generate-assets.mjs --vector` writes only the SVG/TS outputs (no sharp needed);
// `--only=<slug>,<slug>` re-renders just those products.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logotype, markPath } from './brand/geometry.mjs';
import { garmentSvg, logoCanvasPosition } from './brand/garments.mjs';

const VECTOR_ONLY = process.argv.includes('--vector');
// `--only=slug-a,slug-b` renders just those products (and skips the brand assets).
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const sharp = VECTOR_ONLY ? null : (await import(process.env.SHARP_PATH ?? 'sharp')).default;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => path.join(root, ...p);

const INK = '#141414';
const PAPER = '#F2F1EC';

// Keep in sync with src/lib/catalog.ts
const LAUNCH_COLORS = ['black', 'blue', 'white'];
const SS27_COLORS = ['black', 'brown', 'green', 'stone'];
const PRODUCTS = [
  { slug: 'wave-sports-bra', kind: 'sports-bra', colors: LAUNCH_COLORS },
  { slug: 'flow-leggings', kind: 'leggings', colors: LAUNCH_COLORS },
  { slug: 'tide-biker-shorts', kind: 'biker-shorts', colors: LAUNCH_COLORS },
  { slug: 'nest-bra-tank', kind: 'tank', colors: SS27_COLORS },
  { slug: 'soar-flare-leggings', kind: 'flare-leggings', colors: SS27_COLORS },
];

async function writeJpeg(svg, file, { width, height, extract } = {}) {
  let img = sharp(Buffer.from(svg));
  if (extract) img = img.extract(extract);
  if (width && height) img = img.resize(width, height);
  await img.jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(file);
}

async function products() {
  for (const { slug, kind, colors } of PRODUCTS.filter((p) => !ONLY || ONLY.includes(p.slug))) {
    await mkdir(out('public/products', slug), { recursive: true });
    for (const color of colors) {
      // Main shot 1200×1500
      await writeJpeg(garmentSvg(kind, color, { width: 1200, height: 1500 }), out('public/products', slug, `${color}.jpg`));

      // Detail shot: render big, crop a 4:5 window around the printed logo
      const scale = 5; // 4000×5000 render
      const pos = logoCanvasPosition(kind);
      const cropW = 300;
      const cropH = 375;
      const left = Math.round(Math.min(Math.max(pos.x - cropW / 2, 0), 800 - cropW) * scale);
      const top = Math.round(Math.min(Math.max(pos.y - cropH / 2, 0), 1000 - cropH) * scale);
      await writeJpeg(garmentSvg(kind, color, { width: 800 * scale, height: 1000 * scale }), out('public/products', slug, `${color}-detail.jpg`), {
        extract: { left, top, width: cropW * scale, height: cropH * scale },
        width: 1200,
        height: 1500,
      });
      console.log(`✓ products/${slug}/${color}`);
    }
  }
}

function markSvg({ fill = INK, weight = 1, size = 100, bg = null, inset = 0 } = {}) {
  const s = (100 - inset * 2) / 100;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">${
    bg ? `<rect width="100" height="100" fill="${bg}"/>` : ''
  }<path transform="translate(${inset} ${inset}) scale(${s})" d="${markPath({ weight })}" fill="${fill}"/></svg>`;
}

async function png(svg, file, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
}

function ico(pngs) {
  // ICO container with embedded PNGs (supported by every modern browser)
  const header = Buffer.alloc(6 + pngs.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt8(0, e + 2);
    header.writeUInt8(0, e + 3);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map((p) => p.data)]);
}

async function brand() {
  await mkdir(out('public/brand'), { recursive: true });
  const L = logotype();

  // Vector files
  await writeFile(out('public/brand/mark.svg'), markSvg());
  await writeFile(out('public/brand/mark-white.svg'), markSvg({ fill: PAPER }));
  await writeFile(
    out('public/brand/logotype.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(L.width)}" height="${Math.round(L.height)}" viewBox="0 0 ${L.width} ${L.height}"><path d="${L.d}" fill="${INK}"/></svg>`,
  );

  // Favicon (SVG, adapts to dark browser chrome)
  await writeFile(
    out('src/app/icon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 100 100"><style>path{fill:${INK}}@media (prefers-color-scheme:dark){path{fill:${PAPER}}}</style><path d="${markPath({
      weight: 1.3,
    })}"/></svg>`,
  );

  // Path data for React components
  await mkdir(out('src/components/brand'), { recursive: true });
  await writeFile(
    out('src/components/brand/paths.ts'),
    `// Generated by scripts/generate-assets.mjs — do not edit by hand.\n` +
      `export const MARK_PATH = ${JSON.stringify(markPath())};\n` +
      `export const LOGOTYPE_PATH = ${JSON.stringify(L.d)};\n` +
      `export const LOGOTYPE_WIDTH = ${L.width};\n` +
      `export const LOGOTYPE_HEIGHT = ${L.height};\n`,
  );
  if (VECTOR_ONLY) {
    console.log('✓ vector brand assets (raster files skipped)');
    return;
  }

  // favicon.ico (16/32/48) — bold mark, transparent background
  const icoPngs = [];
  for (const size of [16, 32, 48]) {
    const data = await sharp(Buffer.from(markSvg({ weight: 1.6, inset: 3 }))).resize(size, size).png().toBuffer();
    icoPngs.push({ size, data });
  }
  await writeFile(out('src/app/favicon.ico'), ico(icoPngs));

  // App icons: paper mark on ink
  const appIcon = (inset) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><rect width="100" height="100" fill="${INK}"/><path transform="translate(${inset} ${inset}) scale(${(100 - inset * 2) / 100})" d="${markPath({
      weight: 1.15,
    })}" fill="${PAPER}"/></svg>`;
  await png(appIcon(22), out('src/app/apple-icon.png'), 180);
  await png(appIcon(22), out('public/brand/icon-192.png'), 192);
  await png(appIcon(22), out('public/brand/icon-512.png'), 512);
  await png(appIcon(30), out('public/brand/icon-maskable-512.png'), 512);

  // Organization logo for structured data (square, ≥112px)
  await png(markSvg({ bg: '#FFFFFF', inset: 14, weight: 1.1 }), out('public/brand/logo-512.png'), 512);

  // Open Graph image 1200×630: logotype + the three pieces
  const tiles = [
    ['sports-bra', 'black'],
    ['leggings', 'blue'],
    ['biker-shorts', 'white'],
  ];
  const tileW = 270;
  const tileH = 338;
  const gap = 26;
  const startX = (1200 - (tileW * 3 + gap * 2)) / 2;
  const nested = tiles
    .map(([kind, color], i) =>
      garmentSvg(kind, color).replace(
        '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">',
        `<svg x="${startX + i * (tileW + gap)}" y="236" width="${tileW}" height="${tileH}" viewBox="0 0 800 1000">`,
      ),
    )
    .join('');
  const logoH = 72;
  const logoW = (L.width * logoH) / L.height;
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#FAFAF7"/>
    <g transform="translate(${(1200 - logoW) / 2} 96) scale(${logoH / L.height})"><path d="${L.d}" fill="${INK}"/></g>
    ${nested}
  </svg>`;
  await sharp(Buffer.from(og)).jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(out('public/og.jpg'));

  console.log('✓ brand assets');
}

if (!ONLY) await brand();
if (!VECTOR_ONLY) await products();
console.log('All assets generated.');

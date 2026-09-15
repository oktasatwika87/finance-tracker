// Generate PWA icon set dari assets/icon-source.svg.
// Background brand green #1baf7a, icon putih di tengah.
// Maskable variant pake safe-zone 10% tiap sisi (scale 0.8).
//
// Usage: node scripts/generate-icons.mjs (atau `npm run icons`).
//
// Output:
//   public/icons/icon-192.png
//   public/icons/icon-512.png
//   public/icons/icon-512-maskable.png
//   public/apple-touch-icon.png

import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const BRAND_GREEN = '#1baf7a';
const SVG_PATH = join(ROOT, 'assets', 'icon-source.svg');

const OUTPUTS = [
  {
    path: join(ROOT, 'public', 'icons', 'icon-192.png'),
    size: 192,
    scale: 1,
    label: 'icon-192.png',
  },
  {
    path: join(ROOT, 'public', 'icons', 'icon-512.png'),
    size: 512,
    scale: 1,
    label: 'icon-512.png',
  },
  {
    path: join(ROOT, 'public', 'icons', 'icon-512-maskable.png'),
    size: 512,
    scale: 0.8,
    label: 'icon-512-maskable.png',
  },
  {
    path: join(ROOT, 'public', 'apple-touch-icon.png'),
    size: 180,
    scale: 1,
    label: 'apple-touch-icon.png',
  },
];

// Komposit SVG ke kanvas solid hijau. Icon di-scale ke (size*scale),
// di-center (offset = (size - innerSize) / 2).
async function generateOne(svgBuffer, { path, size, scale, label }) {
  const innerSize = Math.round(size * scale);
  const offset = Math.round((size - innerSize) / 2);

  // Resize SVG ke dimensi target. fit:'contain' jaga aspect ratio.
  const iconPng = await sharp(svgBuffer)
    .resize(innerSize, innerSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  // Kanvas solid hijau, komposit icon di tengah.
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BRAND_GREEN,
    },
  })
    .composite([{ input: iconPng, top: offset, left: offset }])
    .png()
    .toFile(path);

  console.log(`  + ${label} (${size}x${size}${scale < 1 ? `, scale ${scale}` : ''})`);
}

async function main() {
  const svgBuffer = readFileSync(SVG_PATH);
  for (const output of OUTPUTS) {
    mkdirSync(dirname(output.path), { recursive: true });
    await generateOne(svgBuffer, output);
  }
  console.log('Icon set generated.');
}

main().catch((err) => {
  console.error('Gagal generate icon:', err);
  process.exit(1);
});

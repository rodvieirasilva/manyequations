#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import toIco from 'to-ico';

const ROOT = process.cwd();
const SVG_PATH = path.join(ROOT, 'assets', 'logo.svg');
const PUBLIC_DIR = path.join(ROOT, 'public');

async function generate() {
  const svgBuffer = await fs.readFile(SVG_PATH);
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  // Copy raw SVG as favicon.svg
  await fs.copyFile(SVG_PATH, path.join(PUBLIC_DIR, 'favicon.svg'));

  // Standard PNG icons
  const pngSizes = [
    { size: 32, name: 'favicon-32x32.png' },
    { size: 180, name: 'apple-touch-icon.png' },
    { size: 192, name: 'android-chrome-192x192.png' },
    { size: 512, name: 'android-chrome-512x512.png' },
  ];

  for (const { size, name } of pngSizes) {
    await sharp(svgBuffer).resize(size, size).png().toFile(path.join(PUBLIC_DIR, name));
  }

  // Multi-resolution favicon.ico (16, 32, 48)
  const icoBuffers = await Promise.all(
    [16, 32, 48].map((size) => sharp(svgBuffer).resize(size, size).png().toBuffer()),
  );
  const ico = await toIco(icoBuffers);
  await fs.writeFile(path.join(PUBLIC_DIR, 'favicon.ico'), ico);

  // Social OpenGraph preview image (1200x630)
  const logoForOg = await sharp(svgBuffer).resize(340, 340).png().toBuffer();
  await sharp({
    create: {
      width: 1200,
      height: 630,
      channels: 4,
      background: { r: 15, g: 23, b: 42, alpha: 1 },
    },
  })
    .composite([{ input: logoForOg, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'og-logo.png'));

  // Web app manifest
  const manifest = {
    id: '/',
    name: 'Many Equations',
    short_name: 'ManyEquations',
    description:
      'Study, create, compute, plot, and share mathematical and physics equations — online or offline.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    categories: ['education', 'utilities', 'productivity'],
    background_color: '#0f172a',
    theme_color: '#4338ca',
    icons: [
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
    ],
  };
  await fs.writeFile(
    path.join(PUBLIC_DIR, 'manifest.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
  );

  console.log('Generated favicons, og-logo.png, and manifest.webmanifest in public/');
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});

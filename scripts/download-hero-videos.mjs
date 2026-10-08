#!/usr/bin/env node
// Downloads the mock hero clips into public/videos so the site serves them itself
// (faster, no third-party hotlinking). Run once: `npm run videos:download`.
// The site switches to the local files automatically on the next build / dev restart.
//
// Clips: Mixkit Stock Video Free License (commercial use allowed) — see src/lib/hero.ts.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'videos');

const CLIPS = [
  { file: 'hero-1', id: 892 },
  { file: 'hero-2', id: 40246 },
  { file: 'hero-3', id: 48566 },
];

async function download(url, target) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  await writeFile(target, Buffer.from(await res.arrayBuffer()));
}

await mkdir(dir, { recursive: true });
for (const clip of CLIPS) {
  const base = `https://assets.mixkit.co/videos/${clip.id}/${clip.id}`;
  process.stdout.write(`↓ ${clip.file}.mp4 … `);
  await download(`${base}-720.mp4`, path.join(dir, `${clip.file}.mp4`));
  await download(`${base}-thumb-720-0.jpg`, path.join(dir, `${clip.file}.jpg`));
  console.log('done');
}
console.log('\nSaved to public/videos. Restart `npm run dev` to use them.');
console.log('Tip: trim to exactly 10 s with  ffmpeg -i hero-1.mp4 -t 10 -an -c:v libx264 -crf 24 -movflags +faststart hero-1.trim.mp4');

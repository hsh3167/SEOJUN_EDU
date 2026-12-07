/**
 * Image pipeline: art/originals/**  ->  public/assets/** as resized WebP.
 *
 * Put full-quality generated art (PNG/JPG) in art/originals/<folder>/<name>.(png|jpg)
 * and run `npm run images`. Only the small WebP files are deployed; AssetImage
 * picks the .webp automatically even when the code refers to .png/.jpg.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'art', 'originals');
const OUT = path.join(ROOT, 'public', 'assets');

// [test(relPath), { width, height, quality }] — first match wins.
const RULES = [
  [(p) => /^worlds\/icon_/.test(p), { width: 384, height: 384, quality: 82 }],
  [(p) => /^characters\//.test(p), { width: 900, height: 1100, quality: 84 }],
  [(p) => /^(games|intro)\/.*(sprite|obj|item)/.test(p), { width: 640, height: 640, quality: 84 }],
  // 22 castle build steps: keep each one light (~100KB) since all are precached.
  [(p) => /^castle\//.test(p), { width: 1440, height: 900, quality: 76 }],
  [() => true, { width: 1600, height: 1000, quality: 80 }], // backgrounds, maps, scenes
];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full);
    return /\.(png|jpe?g|webp)$/i.test(e.name) ? [full] : [];
  });
}

const files = walk(SRC);
let before = 0;
let after = 0;

for (const file of files) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  const outRel = rel.replace(/\.(png|jpe?g|webp)$/i, '.webp');
  const outPath = path.join(OUT, outRel);
  const [, opt] = RULES.find(([test]) => test(rel));

  const srcStat = fs.statSync(file);
  if (fs.existsSync(outPath) && fs.statSync(outPath).mtimeMs >= srcStat.mtimeMs) {
    before += srcStat.size;
    after += fs.statSync(outPath).size;
    continue; // up to date
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(file)
    .resize({ width: opt.width, height: opt.height, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: opt.quality, alphaQuality: 90, effort: 5 })
    .toFile(outPath);

  const outSize = fs.statSync(outPath).size;
  before += srcStat.size;
  after += outSize;
  console.log(`${rel.padEnd(42)} ${(srcStat.size / 1024).toFixed(0).padStart(5)}KB -> ${(outSize / 1024).toFixed(0).padStart(4)}KB`);
}

console.log(`\n${files.length} images: ${(before / 1048576).toFixed(1)}MB -> ${(after / 1048576).toFixed(1)}MB`);

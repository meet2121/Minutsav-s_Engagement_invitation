/**
 * Makes small, phone-friendly copies of the photos.
 *
 *   npm run photos               make the web copies
 *   npm run photos -- --dry-run  only check the list; changes nothing
 *
 * Reads:  <folder>/<source>  (private full-size files; folder is relative
 *         to the project, e.g. photos-source/originals or couple_photos)
 * Writes: public/photos/<id>-<width>.webp and <id>-960.jpg
 *         public/photos/manifest.json  (sizes, used when building the page)
 *
 * Old web copies are deleted first, so a photo removed from
 * src/config/photos.js is no longer published.
 *
 * Full-frame resize only: no cropping, no colour changes. Hidden photo
 * metadata (camera details, location, etc.) is removed from the copies.
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { photos, WIDTHS, FALLBACK_WIDTH } from '../src/config/photos.js';

const OUT_DIR = 'public/photos';
const DRY_RUN = process.argv.includes('--dry-run');
const sourceOf = (photo) => path.join(photo.folder, photo.source);

// Check every source exists before deleting anything
const missing = photos.map(sourceOf).filter((f) => !existsSync(f));
if (missing.length) {
  console.error(['Missing photo file(s):', ...missing.map((f) => `  ${f}`), 'Nothing was changed.'].join('\n'));
  process.exit(1);
}
const references = photos.filter((p) => p.kind !== 'generated');
if (references.length) {
  console.warn(`Note: ${references.length} family reference photo(s) still in the list: ${references.map((p) => p.id).join(', ')}`);
}
if (DRY_RUN) {
  const old = existsSync(OUT_DIR) ? (await readdir(OUT_DIR)).length : 0;
  console.log(`Dry run: would delete ${old} file(s) in ${OUT_DIR}, then make web copies of:`);
  for (const p of photos) console.log(`  ${p.id.padEnd(22)} <- ${sourceOf(p)}`);
  console.log('Nothing was changed.');
  process.exit(0);
}

await mkdir(OUT_DIR, { recursive: true });
for (const file of await readdir(OUT_DIR)) {
  if (/\.(webp|jpe?g|png|avif)$/i.test(file) || file === 'manifest.json') await rm(path.join(OUT_DIR, file));
}

const manifest = {};
for (const photo of photos) {
  const input = sourceOf(photo);
  // .rotate() applies the phone's orientation flag, then it is discarded
  let base = sharp(input).rotate();
  let { width, height } = await base.metadata();
  // Optional crop to the website's frame shape (the source file is untouched).
  // crop.top: 0 = keep the top of the photo, 1 = keep the bottom.
  if (photo.crop) {
    const cropHeight = Math.min(height, Math.round(width / photo.crop.ratio));
    const top = Math.round((height - cropHeight) * photo.crop.top);
    base = sharp(await base.extract({ left: 0, top, width, height: cropHeight }).toBuffer());
    height = cropHeight;
  }
  const widths = WIDTHS.filter((w) => w <= width);
  if (widths.length === 0) widths.push(width);

  for (const w of widths) {
    const file = `${photo.id}-${w}.webp`;
    await base.clone().resize({ width: w }).webp({ quality: 78, effort: 5 }).toFile(path.join(OUT_DIR, file));
  }
  const fbWidth = Math.min(FALLBACK_WIDTH, width);
  await base.clone().resize({ width: fbWidth }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT_DIR, `${photo.id}-${fbWidth}.jpg`));

  manifest[photo.id] = { width, height, widths, fallback: fbWidth };
  console.log(`${photo.id}: ${width}×${height} → ${widths.join(', ')} px (+ ${fbWidth}px JPEG)`);
}
await writeFile(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

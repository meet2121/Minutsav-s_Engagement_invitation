import { defineConfig } from 'vite';
import { readFileSync, existsSync } from 'node:fs';
import { event } from './src/config/event.js';
import { photos, couplePhotoIds } from './src/config/photos.js';

// Escape text so it is safe to place inside HTML.
const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

// Look up a dotted path such as "couple.groom" in the event config.
const lookup = (path) =>
  path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), event);

// ── Photo markup ───────────────────────────────────────────────────────
// Sizes of the web copies, written by `npm run photos`.
const MANIFEST = 'public/photos/manifest.json';
const readManifest = () => {
  if (!existsSync(MANIFEST)) throw new Error('Photo copies are missing. Run: npm run photos');
  return JSON.parse(readFileSync(MANIFEST, 'utf8'));
};

/**
 * One photo as a link to its largest copy (works without JavaScript),
 * containing a responsive <picture>. The gallery script turns the link
 * into a "view larger" button.
 */
function photoLink(photo, manifest, { className, sizes }) {
  const m = manifest[photo.id];
  if (!m) throw new Error(`No web copies for "${photo.id}". Run: npm run photos`);
  const srcset = m.widths.map((w) => `/photos/${photo.id}-${w}.webp ${w}w`).join(', ');
  const largest = `/photos/${photo.id}-${Math.max(...m.widths)}.webp`;
  const fallback = `/photos/${photo.id}-${m.fallback}.jpg`;
  const alt = escapeHtml(photo.alt);
  // Optional framing hint, e.g. 'center 30%' keeps faces in view
  const position = photo.position ? ` style="object-position: ${escapeHtml(photo.position)}"` : '';
  return `<a class="${className}" href="${largest}" data-photo="${photo.id}">
          <picture>
            <source type="image/webp" srcset="${srcset}" sizes="${sizes}" />
            <img src="${fallback}" width="${m.width}" height="${m.height}" alt="${alt}" loading="lazy" decoding="async"${position} />
          </picture>
          <span class="visually-hidden">${escapeHtml(event.ui.gallery.open)}</span>
        </a>`;
}

const photoBlocks = {
  // Two arched frames in the couple section
  couple: (manifest) =>
    couplePhotoIds
      .map((id) => photos.find((p) => p.id === id))
      .map((p) => photoLink(p, manifest, { className: 'arch-frame', sizes: '(min-width: 48rem) 17rem, 44vw' }))
      .join('\n        '),
  // Every photo, in order, in the gallery grid
  gallery: (manifest) =>
    photos
      .map((p) => `<li class="gallery__item">\n        ${photoLink(p, manifest, { className: 'photo-tile', sizes: '(min-width: 48rem) 14rem, 46vw' })}\n        </li>`)
      .join('\n        '),
};

/**
 * Build-time text replacement in index.html:
 *  - {{ some.path }}        → a value from src/config/event.js
 *  - <!-- photos:name -->   → generated photo markup (see photoBlocks)
 * This keeps every detail in the config files while still writing the
 * text and images directly into the HTML, so the invitation works without
 * JavaScript and WhatsApp can read the link-preview tags.
 */
const eventDetailsPlugin = () => ({
  name: 'event-details',
  transformIndexHtml(html) {
    const manifest = readManifest();
    return html
      .replace(/<!--\s*photos:(\w+)\s*-->/g, (match, name) => {
        if (!photoBlocks[name]) throw new Error(`Unknown photo block "${name}" in index.html`);
        return photoBlocks[name](manifest);
      })
      .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, path) => {
        const value = lookup(path);
        if (value === undefined) {
          throw new Error(`index.html uses {{ ${path} }} but it is missing from src/config/event.js`);
        }
        return escapeHtml(value);
      });
  },
});

export default defineConfig({
  plugins: [eventDetailsPlugin()],
});

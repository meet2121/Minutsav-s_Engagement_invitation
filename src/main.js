/**
 * Main script. The page is fully readable without it: JavaScript only adds
 * the interactive extras (opening, sliding pages, countdown, photo viewer).
 */
import { initOpening } from './sections/opening.js';
import { initAlbum } from './sections/album.js';
import { initGallery } from './sections/gallery.js';
import { initCountdown } from './sections/countdown.js';

document.documentElement.classList.add('js');

// Each feature starts on its own, so a problem in one never stops another.
try {
  initAlbum();
} catch (error) {
  console.error(error);
}

try {
  initCountdown();
} catch (error) {
  console.error(error);
}

try {
  initGallery();
} catch (error) {
  console.error(error);
}

try {
  initOpening();
} catch (error) {
  // Never let a script problem hide the invitation.
  document.documentElement.classList.remove('intro-active');
  document.getElementById('opening')?.removeAttribute('hidden');
  for (const el of document.querySelectorAll('main, .site-footer')) el.inert = false;
  console.error(error);
}

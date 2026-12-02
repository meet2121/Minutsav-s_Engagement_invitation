/**
 * Full-screen photo viewer for the couple arches and the gallery.
 *
 * - Tap any photo: it opens large, on a dark background.
 * - Next / previous: arrow buttons, swipe left/right, keyboard ← →.
 * - Close: "બંધ કરો" button, tap beside the photo, swipe down, Esc,
 *   or the phone's Back button (so Back never leaves the invitation).
 *
 * Without this script (or in very old browsers) each photo is a plain
 * link that opens the image file, and Back returns to the invitation.
 */

const SWIPE_PX = 50; // sideways distance to change photo
const CLOSE_PX = 90; // downward distance to close

export function initGallery() {
  const dialog = document.querySelector('[data-lightbox]');
  const galleryLinks = [...document.querySelectorAll('[data-gallery] [data-photo]')];
  if (!dialog || typeof dialog.showModal !== 'function' || galleryLinks.length === 0) return;

  const img = dialog.querySelector('[data-lightbox-img]');
  const stage = dialog.querySelector('[data-lightbox-stage]');
  const closeButton = dialog.querySelector('[data-lightbox-close]');
  const prev = dialog.querySelector('[data-lightbox-prev]');
  const next = dialog.querySelector('[data-lightbox-next]');
  const count = dialog.querySelector('[data-lightbox-count]');
  const root = document.documentElement;

  // The photos, in gallery order, read from the page itself
  const list = galleryLinks.map((link) => {
    const picture = link.querySelector('img');
    return {
      id: link.dataset.photo,
      srcset: link.querySelector('source')?.getAttribute('srcset') || '',
      src: picture.getAttribute('src'),
      alt: picture.getAttribute('alt') || '',
      width: picture.getAttribute('width'),
      height: picture.getAttribute('height'),
    };
  });

  let index = 0;
  let opener = null;
  let historyEntry = false;

  function render() {
    const photo = list[index];
    img.classList.add('is-loading');
    img.onload = () => img.classList.remove('is-loading');
    img.sizes = '100vw'; // set before srcset so only one size is fetched
    img.srcset = photo.srcset;
    img.src = photo.src;
    img.alt = photo.alt;
    img.width = photo.width;
    img.height = photo.height;
    if (img.complete) img.classList.remove('is-loading');
    count.textContent = `${index + 1} / ${list.length}`;
    prev.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === list.length - 1));
    // Quietly fetch the neighbouring photos so swiping feels instant
    for (const n of [index - 1, index + 1]) {
      if (!list[n]) continue;
      const preload = new Image();
      preload.sizes = '100vw';
      preload.srcset = list[n].srcset;
    }
  }

  function go(to) {
    if (to < 0 || to >= list.length || to === index) return;
    index = to;
    render();
  }

  function open(at, fromLink) {
    index = at;
    opener = fromLink;
    render();
    dialog.showModal();
    root.classList.add('lightbox-open');
    // Add a history step so the phone's Back button closes the viewer.
    // Any "#section" is dropped from the address first: otherwise, going
    // back would make the browser jump to that section on closing.
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    history.pushState({ lightbox: true }, '');
    historyEntry = true;
  }

  function hide() {
    if (!dialog.open) return;
    dialog.close();
    root.classList.remove('lightbox-open');
    img.style.transform = '';
    img.style.opacity = '';
    opener?.focus({ preventScroll: true });
  }

  function requestClose() {
    if (historyEntry) {
      historyEntry = false;
      history.back(); // the popstate handler below hides the viewer
    } else {
      hide();
    }
  }

  window.addEventListener('popstate', () => {
    historyEntry = false;
    hide();
  });

  // ── Opening from any photo (arches or gallery) ───────────────────────
  for (const link of document.querySelectorAll('[data-photo-group] [data-photo]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const at = list.findIndex((p) => p.id === link.dataset.photo);
      open(Math.max(0, at), link);
    });
  }

  // ── Buttons and keys ─────────────────────────────────────────────────
  closeButton.addEventListener('click', requestClose);
  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault(); // Esc: close through the same path as the button
    requestClose();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') go(index - 1);
    if (event.key === 'ArrowRight') go(index + 1);
  });

  // ── Swipe (finger or mouse) and tap beside the photo ─────────────────
  let gesture = null;
  let justSwiped = false;

  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return;
    justSwiped = false;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: null };
  });

  stage.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.axis) {
      if (Math.hypot(dx, dy) < 8) return;
      gesture.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      stage.setPointerCapture(gesture.id);
      img.classList.add('is-dragging');
    }
    if (gesture.axis === 'x') {
      img.style.transform = `translateX(${dx * 0.6}px)`;
    } else if (dy > 0) {
      img.style.transform = `translateY(${dy}px)`;
      img.style.opacity = String(Math.max(0.3, 1 - dy / 400));
    }
  });

  const endGesture = (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const { axis, x, y } = gesture;
    gesture = null;
    if (!axis) return; // a plain tap: handled by the click listener
    justSwiped = true;
    img.classList.remove('is-dragging');
    img.style.transform = '';
    img.style.opacity = '';
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (axis === 'x' && dx <= -SWIPE_PX) go(index + 1);
    else if (axis === 'x' && dx >= SWIPE_PX) go(index - 1);
    else if (axis === 'y' && dy >= CLOSE_PX) requestClose();
  };
  stage.addEventListener('pointerup', endGesture);
  stage.addEventListener('pointercancel', endGesture);

  // Tapping the dark area beside the photo closes the viewer
  stage.addEventListener('click', (event) => {
    if (justSwiped) {
      justSwiped = false;
      return;
    }
    if (event.target === stage) requestClose();
  });
}

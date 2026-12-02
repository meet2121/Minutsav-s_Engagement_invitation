/**
 * Invitation album: three kankotri pages that slide sideways.
 *
 * Ways to move between pages (none of them is required to read the
 * invitation; every page can also be reached with the arrows or dots):
 *  - touch swipe (the browser's own scroll snapping, smooth on phones)
 *  - previous / next arrow buttons
 *  - page dots
 *  - mouse drag on desktop
 *  - keyboard: ← → Home End while focus is inside the album
 *
 * Without this script the pages are stacked vertically (see album.css).
 */

const DRAG_START_PX = 6; // mouse movement before it counts as a drag
const SWIPE_PX = 50; // drag distance that moves to the next page
const SETTLE_TIMEOUT = 1200; // safety: stop waiting for a scroll to finish

export function initAlbum() {
  const album = document.querySelector('[data-album]');
  const track = album?.querySelector('[data-album-track]');
  if (!album || !track) return;

  const pages = [...track.querySelectorAll('[data-page]')];
  const prev = album.querySelector('[data-prev]');
  const next = album.querySelector('[data-next]');
  const dots = [...album.querySelectorAll('[data-dot]')];
  const status = album.querySelector('[data-album-status]');
  if (pages.length < 2 || !prev || !next) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = -1;

  // Scroll position that centres page i in the track
  const centreOf = (i) => pages[i].offsetLeft + pages[i].offsetWidth / 2 - track.clientWidth / 2;

  const nearestPage = () => {
    let best = 0;
    let bestDistance = Infinity;
    pages.forEach((_, i) => {
      const distance = Math.abs(centreOf(i) - track.scrollLeft);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    return best;
  };

  // Update dots, arrows, page number and the highlighted page
  function show(i) {
    if (i === index) return;
    index = i;
    pages.forEach((page, n) => page.classList.toggle('is-active', n === i));
    dots.forEach((dot, n) => (n === i ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
    prev.setAttribute('aria-disabled', String(i === 0));
    next.setAttribute('aria-disabled', String(i === pages.length - 1));
    if (status) status.textContent = `${i + 1} / ${pages.length}`;
  }

  // While a button-triggered scroll is running, don't let the in-between
  // scroll positions flicker the dots through other pages.
  let target = null;
  let settleTimer = 0;
  const settled = () => {
    target = null;
    clearTimeout(settleTimer);
    track.classList.remove('no-snap');
  };

  function goTo(i, { instant = false } = {}) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    target = i;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settled, SETTLE_TIMEOUT);
    track.scrollTo({ left: centreOf(i), behavior: instant || reducedMotion.matches ? 'auto' : 'smooth' });
    show(i);
  }

  let scrollFrame = 0;
  track.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        if (target !== null) {
          if (Math.abs(track.scrollLeft - centreOf(target)) < 2) settled();
          return;
        }
        show(nearestPage());
      });
    },
    { passive: true },
  );

  // ── Buttons and dots ─────────────────────────────────────────────────
  prev.addEventListener('click', () => index > 0 && goTo(index - 1));
  next.addEventListener('click', () => index < pages.length - 1 && goTo(index + 1));
  dots.forEach((dot, n) => dot.addEventListener('click', () => goTo(n)));

  // ── Keyboard ─────────────────────────────────────────────────────────
  album.addEventListener('keydown', (event) => {
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: pages.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    goTo(keys[event.key]);
  });

  // ── Mouse drag (touch uses the browser's native swipe) ───────────────
  let drag = null;
  let suppressClick = false;

  track.addEventListener('pointerdown', (event) => {
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      // A finger touching the track cancels any button-triggered scroll
      if (target !== null) settled();
      return;
    }
    drag = { id: event.pointerId, startX: event.clientX, startLeft: track.scrollLeft, startIndex: index, moved: false };
  });

  track.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < DRAG_START_PX) return;
      drag.moved = true;
      if (target !== null) settled();
      track.setPointerCapture(drag.id);
      track.classList.add('is-dragging', 'no-snap');
    }
    track.scrollLeft = drag.startLeft - dx;
  });

  const endDrag = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, startX, startIndex } = drag;
    drag = null;
    if (!moved) return;
    track.classList.remove('is-dragging');
    suppressClick = true; // don't follow a link the drag started on
    const dx = event.clientX - startX;
    let to = nearestPage();
    if (dx < -SWIPE_PX) to = Math.max(to, startIndex + 1);
    else if (dx > SWIPE_PX) to = Math.min(to, startIndex - 1);
    goTo(to); // snapping is switched back on when this scroll settles
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  // Stop the browser's own "drag this link/image" so a drag that starts on
  // the address link still slides the pages
  track.addEventListener('dragstart', (event) => event.preventDefault());
  track.addEventListener(
    'click',
    (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  // Keep the current page centred if the screen size changes
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => goTo(index, { instant: true }));
  });

  show(nearestPage());
  album.classList.add('album--ready');
}

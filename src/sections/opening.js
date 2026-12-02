/**
 * Envelope opening intro.
 *
 * - Tap the envelope / seal, or press "આમંત્રણ ખોલો": the envelope opens.
 * - Optional: pull the flap upward with a finger or mouse.
 * - "સીધું આમંત્રણ જુઓ", the Esc key, or tapping during the animation
 *   goes straight to the invitation.
 * - Reduced-motion users go straight to the invitation with no animation.
 * - The intro shows on every visit and every refresh (never skipped).
 *
 * If this script never runs, the opening is just a normal first section
 * whose links jump to the invitation, so nothing is ever blocked.
 */

// Must match the transition timings in src/styles/opening.css
const TIMING = {
  flapBehind: 520, // flap passes upright, so it moves behind the card
  leave: 2100, // card has risen; fade the envelope away
  fade: 2500, // fade the ivory background into the invitation
  done: 2900, // intro removed, invitation shown
};

const DRAG_START_PX = 8; // movement before a touch counts as a drag
const DRAG_OPEN_AT = 0.3; // pull the flap 30% of the way to open it

export function initOpening() {
  const opening = document.getElementById('opening');
  const envelope = opening?.querySelector('[data-envelope]');
  const openButton = opening?.querySelector('[data-open]');
  const skipLink = opening?.querySelector('[data-skip]');
  if (!opening || !envelope || !openButton || !skipLink) return;

  const root = document.documentElement;
  const background = [document.querySelector('main'), document.querySelector('.site-footer')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Every visit and every refresh starts from the closed envelope
  // ("આમંત્રણ ખોલો"), at the top of the page: any "#section" in the
  // address is dropped, and the browser must not restore the old position.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo(0, 0);

  let state = 'closed'; // 'closed' → 'opening' → 'done'
  const timers = [];

  const setBackgroundInert = (on) => {
    for (const el of background) if (el) el.inert = on;
  };

  // The open flap must never cover the Ganesha symbol. On screens too short
  // to leave room above the envelope, fade Ganesha out before the flap moves.
  const ganesha = opening.querySelector('.opening__ganesha');
  const protectGanesha = () => {
    if (!ganesha) return;
    const g = ganesha.getBoundingClientRect();
    const e = envelope.getBoundingClientRect();
    const openFlapTop = e.top - e.height * 0.58;
    if (g.bottom > openFlapTop - 4) opening.classList.add('ganesha-fade');
  };

  function finish() {
    if (state === 'done') return;
    state = 'done';
    timers.forEach(clearTimeout);
    document.removeEventListener('keydown', onKeyDown);

    opening.hidden = true;
    root.classList.remove('intro-active');
    setBackgroundInert(false);
    window.scrollTo(0, 0);
    // Move keyboard / screen-reader focus to the invitation heading
    document.querySelector('.kankotri__heading')?.focus({ preventScroll: true });
  }

  function open() {
    if (state !== 'closed') return;
    if (reducedMotion) {
      finish();
      return;
    }
    state = 'opening';
    protectGanesha();
    opening.classList.add('is-opening');
    envelope.classList.remove('is-dragging');
    envelope.classList.add('is-open');
    envelope.style.setProperty('--flap', '1');
    timers.push(setTimeout(() => envelope.classList.add('flap-behind'), TIMING.flapBehind));
    timers.push(setTimeout(() => opening.classList.add('is-leaving'), TIMING.leave));
    timers.push(setTimeout(() => opening.classList.add('is-fading'), TIMING.fade));
    timers.push(setTimeout(finish, TIMING.done));
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') finish();
  }

  // ── Buttons ──────────────────────────────────────────────────────────
  openButton.addEventListener('click', (event) => {
    event.preventDefault();
    open();
  });
  skipLink.addEventListener('click', (event) => {
    event.preventDefault();
    finish();
  });
  document.addEventListener('keydown', onKeyDown);

  // Tapping anywhere while the animation plays jumps to the invitation.
  // (pointerdown fires before the click that starts the animation, so the
  // opening tap itself is not affected.)
  opening.addEventListener('pointerdown', () => {
    if (state === 'opening') finish();
  });

  // ── Tap or drag on the envelope ──────────────────────────────────────
  let drag = null;

  const resetFlap = () => {
    envelope.classList.remove('is-dragging', 'flap-behind');
    envelope.style.setProperty('--flap', '0');
  };

  envelope.addEventListener('pointerdown', (event) => {
    if (state !== 'closed' || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, startY: event.clientY, moved: false, progress: 0 };
    envelope.setPointerCapture(event.pointerId);
  });

  envelope.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const pulledUp = drag.startY - event.clientY;
    if (!drag.moved) {
      if (Math.abs(pulledUp) < DRAG_START_PX) return;
      drag.moved = true;
      protectGanesha();
      envelope.classList.add('is-dragging');
    }
    const flapHeight = envelope.offsetHeight * 0.58;
    drag.progress = Math.min(Math.max(pulledUp / (flapHeight * 1.5), 0), 1);
    envelope.style.setProperty('--flap', drag.progress.toFixed(3));
    envelope.classList.toggle('flap-behind', drag.progress > 0.5);
  });

  envelope.addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, progress } = drag;
    drag = null;
    // A simple tap, or a long enough pull, opens the envelope
    if (!moved || progress >= DRAG_OPEN_AT) open();
    else resetFlap();
  });

  envelope.addEventListener('pointercancel', () => {
    if (!drag) return;
    drag = null;
    resetFlap();
  });

  // ── Switch on the full-screen intro (last, after everything is ready) ─
  root.classList.add('intro-active');
  setBackgroundInert(true);
}

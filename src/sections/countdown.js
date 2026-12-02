/**
 * Live countdown to the ceremony.
 *
 * The start time comes from src/config/event.js (startsAt), written with
 * India's time offset (+05:30). It is one fixed moment, so the countdown is
 * correct on any phone, whatever time zone that phone is set to.
 *
 * Once the ceremony has started, the countdown section is hidden
 * (no extra wording is shown). Without JavaScript it is not shown at all;
 * the date and time are always on the invitation card.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const pad = (n) => String(n).padStart(2, '0');

export function initCountdown() {
  const section = document.querySelector('[data-countdown]');
  if (!section) return;
  const startsAt = Date.parse(section.dataset.startsAt);
  if (Number.isNaN(startsAt)) return;

  const parts = Object.fromEntries(
    [...section.querySelectorAll('[data-unit]')].map((el) => [el.dataset.unit, el]),
  );
  const shown = {};
  let timer = 0;

  const set = (unit, value) => {
    if (shown[unit] === value) return; // only touch numbers that changed
    shown[unit] = value;
    parts[unit].textContent = value;
  };

  function finish() {
    clearTimeout(timer);
    for (const el of document.querySelectorAll('.countdown-only')) el.hidden = true;
  }

  function tick() {
    const left = startsAt - Date.now();
    if (left <= 0) {
      finish();
      return;
    }
    set('days', String(Math.floor(left / DAY)));
    set('hours', pad(Math.floor((left % DAY) / HOUR)));
    set('minutes', pad(Math.floor((left % HOUR) / MINUTE)));
    set('seconds', pad(Math.floor((left % MINUTE) / SECOND)));
    // Next update just after the next whole second
    timer = setTimeout(tick, (left % SECOND) + 20);
  }

  document.documentElement.classList.add('countdown-ready');
  tick();

  // Phones pause timers in background tabs: refresh at once on return
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !section.hidden) {
      clearTimeout(timer);
      tick();
    }
  });
}

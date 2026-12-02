/**
 * EVENT CONFIGURATION: the single place to change invitation details.
 *
 * Everything shown on the website comes from this file. After editing,
 * save it; the dev server reloads automatically.
 *
 * Rules:
 *  - English details are copied exactly from the approved brief.
 *  - Gujarati wording is used ONLY as provided by the family.
 */

export const event = {
  // ── English details (exact, from the brief) ─────────────────────────
  english: {
    groom: 'Utsavsinh Vaghela',
    bride: 'Minalba Chauhan',
    groomParents: ['Nareshsinh Vaghela', 'Jayaba Vaghela'],
    brideParents: ['Shaileshsinh Chauhan', 'Sangeetaba Chauhan'],
    eventName: 'Ring Ceremony',
    date: 'Monday, 14 December 2026',
    time: '9:00 AM onwards', // corrected by the family
    venue: 'Amraji na Muvada, Dehgam, Gandhinagar',
  },

  // "Ring Ceremony" stays in English everywhere, exactly like this.
  eventName: 'Ring Ceremony',

  // ── Gujarati invitation wording (exact text from the family only) ──
  gujarati: {
    // Exact text provided by the family:
    heading: 'સ્નેહભર્યું આમંત્રણ',
    groom: 'ઉત્સવસિંહ વાઘેલા',
    bride: 'મીનલબા ચૌહાણ',

    // Parents' names: exact lines provided by the family. Keep spelling,
    // punctuation and line breaks exactly (the last line has no full stop).
    // No connecting words (approved).
    groomParents: ['શ્રી નરેશસિંહ વાઘેલા.', 'અ સૌ. જયાબા વાઘેલા.'],
    brideParents: ['શ્રી શૈલેષસિંહ ચૌહાણ.', 'અ સૌ. સંગીતાબા ચૌહાણ'],

    // Date, time and venue are shown in English (approved).
  },

  // ── Ceremony start time, for the countdown ─────────────────────────
  // India Standard Time is always UTC+05:30 (no daylight saving).
  startsAt: '2026-12-14T09:00:00+05:30', // 9:00 AM IST

  // ── Directions ─────────────────────────────────────────────────────
  // Exact full Google Maps link provided by the family (3 Dec 2026).
  // Opens "Amrajina Muvada, Gujarat 382305", pin 23.1199249, 72.8648404.
  // A full google.com link is used because some providers (e.g. Jio)
  // block the short maps.app.goo.gl links.
  mapsUrl:
    'https://www.google.com/maps/place/Amrajina+Muvada,+Gujarat+382305/@23.119512,72.8601051,16z/data=!4m6!3m5!1s0x395e79bd6aaf2055:0x3224fe88d7b25ddb!8m2!3d23.1199249!4d72.8648404!16s%2Fg%2F1hjgnr4f4?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D',

  // ── Link preview (WhatsApp) ────────────────────────────────────────
  // Approved: only the event title, the couple's names and the date.
  meta: {
    title: 'Ring Ceremony · ઉત્સવસિંહ વાઘેલા & મીનલબા ચૌહાણ',
    description: 'Monday, 14 December 2026',
  },

  // ── Website interface labels (Gujarati) ───────────────────────────
  // These are buttons, headings and instructions, NOT invitation wording.
  // Please review them; any of them can be changed here.
  ui: {
    skipIntro: 'સીધું આમંત્રણ જુઓ', // Skip intro ("view the invitation directly")
    openInvitation: 'આમંત્રણ ખોલો', // Open invitation
    // Tap the seal, or pull the envelope flap upward, to open the invitation
    openHint: 'ખોલવા માટે મુદ્રા પર ટેપ કરો અથવા ઉપર તરફ ખેંચો',

    sections: {
      invitation: 'આમંત્રણ', // Invitation
      // Heading above the couple's photos (phrase suggested by the family):
      // "A beautiful beginning towards belonging to each other"
      couple: 'એકબીજાના બનવા તરફ એક સુંદર શરૂઆત',
      countdown: 'બાકી સમય', // Time remaining
      venue: 'સ્થળ', // Venue
      gallery: 'તસવીરો', // Photos
    },

    labels: {
      date: 'તારીખ', // Date
      time: 'સમય', // Time
      venue: 'સ્થળ', // Venue
    },

    countdown: {
      days: 'દિવસ',
      hours: 'કલાક',
      minutes: 'મિનિટ',
      seconds: 'સેકન્ડ',
    },

    directions: 'નકશામાં રસ્તો જુઓ', // See the route on the map
    // Under the address on the invitation card (wording suggested by the family)
    addressHint: 'સ્થળ સુધી પહોંચવાનો માર્ગ જોવા સરનામા પર ટેપ કરો',

    album: {
      previous: 'પાછળનું પાનું', // Previous page
      next: 'આગળનું પાનું', // Next page
      // Names of the three invitation pages (for the page dots and screen
      // readers): Invitation · Family · Ceremony details
      pages: ['આમંત્રણ', 'પરિવાર', 'સમારોહની વિગત'],
      // "Swipe sideways or tap the arrow to see more"
      hint: 'વધુ જોવા માટે બાજુમાં સ્વાઇપ કરો અથવા તીર પર ટેપ કરો',
    },

    gallery: {
      previous: 'પાછળની તસવીર', // Previous photo
      next: 'આગળની તસવીર', // Next photo
      open: 'તસવીર મોટી જુઓ', // View photo larger
      close: 'બંધ કરો', // Close
      // "Tap a photo to view it larger"
      hint: 'તસવીર મોટી જોવા માટે તેના પર ટેપ કરો',
    },
  },
};

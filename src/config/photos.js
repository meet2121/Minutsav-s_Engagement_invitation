/**
 * PHOTOS: the single list of photographs used on the website.
 *
 * Each photo:
 *   id     : short name used for the web copies (public/photos/<id>-…)
 *   kind   : 'generated' (new couple photos) or 'reference' (family photos)
 *   folder : folder of the full-size file, relative to the project
 *   source : exact file name inside that folder
 *   alt    : description read out by screen readers
 *   crop   : optional crop to the website's 3:4 frame shape, made only in
 *            the web copies (the source file is never changed).
 *            top: 0 = keep the top of the photo, 1 = keep the bottom.
 *
 * Full-size folders (photos-source/, couple_photos/) are private and never
 * published. Only the small web copies made by `npm run photos`
 * (in public/photos/) go on the website. `npm run photos` deletes the old
 * web copies first, so a photo removed from this list stops being published.
 * Check first with: npm run photos -- --dry-run
 */

// Alt text read out by screen readers (not shown on screen).
// Uses only the couple's names.
const ALT = 'ઉત્સવસિંહ વાઘેલા અને મીનલબા ચૌહાણ';

// The four generated couple photos are 1536 × 2752 (taller than 3:4).
// The 3:4 crop keeps both faces well inside the arches and tiles, and
// leaves out the bottom strip where the image tool put its marks.
const FRAME = 3 / 4;

export const photos = [
  {
    // Traditional portrait: first arch + gallery
    id: 'traditional-portrait',
    kind: 'generated',
    folder: 'couple_photos',
    source: 'Couple_posing_for_engagement_por…_12556c26_2K.png',
    alt: ALT,
    crop: { ratio: FRAME, top: 0.3 },
  },
  {
    // Romantic traditional portrait: second arch + gallery
    id: 'romantic-traditional',
    kind: 'generated',
    folder: 'couple_photos',
    source: 'Couple_posing_for_engagement_por…_b1cdd109_2K.png',
    alt: ALT,
    crop: { ratio: FRAME, top: 0.3 },
  },
  {
    // Outdoor golden-hour portrait: gallery
    id: 'outdoor-golden-hour',
    kind: 'generated',
    folder: 'couple_photos',
    source: 'Couple_walking_in_garden_759bcd38_2K.png',
    alt: ALT,
    crop: { ratio: FRAME, top: 0.35 },
  },
  {
    // Close portrait: gallery
    id: 'close-portrait',
    kind: 'generated',
    folder: 'couple_photos',
    source: 'Couple_engagement_portrait_in_ga…_36bd4682_2K.png',
    alt: ALT,
    crop: { ratio: FRAME, top: 0.35 },
  },
];

// Which photos appear in the two arched frames (by id).
// The gallery shows every photo in the list, in order.
export const couplePhotoIds = ['traditional-portrait', 'romantic-traditional'];

// Web sizes to make (a size larger than the original is skipped)
export const WIDTHS = [480, 960, 1440];
export const FALLBACK_WIDTH = 960;

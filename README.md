# Ring Ceremony Invitation Website

A static invitation website, built with Vite and plain HTML, CSS and JavaScript.

## Everyday commands

| What | Command |
|---|---|
| Start the preview on this computer | `npm run dev` → open http://localhost:5173 |
| Preview on your phone (same Wi-Fi) | `npm run dev:phone` → open the "Network" address it prints |
| Build the final website | `npm run build` → output goes into `dist/` |
| Check the built website | `npm run preview` |

Stop a running server with **Ctrl + C** in the terminal.

## Where things are

- `src/config/event.js`: **all event details and Gujarati text.** Edit only this file to change wording.
- `src/config/photos.js`: **which photos are shown, and where.** It also explains how to swap in new photos.
- `index.html`: the page sections.
- `src/styles/`: colours and fonts (`tokens.css`), basics (`base.css`), layout and sections.
- `src/sections/`: interactive parts: envelope opening, sliding pages, countdown, photo viewer.
- `photos-source/originals/`: private full-size copies of the family's photos. **Never published or committed.**
- `photos-source/generated/`: put the new pre-wedding photos here when they are ready.
- `public/photos/`: small web copies made by `npm run photos` (these **are** published).
- `public/`: other files served as-is (tab icon, hosting headers).

## Changing the photos

1. Put the new photos in `photos-source/generated/`.
2. Update the list in `src/config/photos.js` (the steps are written at the top of that file).
3. Run `npm run photos`, then `npm run build`.

`npm run photos` removes old web copies first, so a replaced photo is no longer published.

## Hosting

The site is planned for Cloudflare Pages (free). Not deployed yet.

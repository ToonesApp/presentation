# presentation
final presentation link, html site, presentation script, and more

**Live:** https://toonesapp.github.io/presentation/ (updates a minute or so after every push to `main`)

## Run
Static HTML, no build step. Open `index.html`, or serve the folder:

```
python -m http.server 5173
```

then visit http://localhost:5173/#1 (`#N` jumps to slide N).

## Present
→ / click: next · ←: back · Space: play/pause the demo · P: play/pause any video · F: fullscreen · T: timer · B: blank · C: confetti · H: help

The talk opens with the 40 s trailer (slide 1), which moves on by itself when it ends. Slide 5 is the recorded 6-minute demo (`video/demo.mp4`). **Script, timings and the demo shot list are in [SCRIPT.md](SCRIPT.md).** Click any Toonie to make it sing.

## Edit
- Slide order follows the course guidelines: trailer, intro + QR, demo, features, UI design, tech (stack, architecture, code, database, security, testing, deployment), documentation, progress, lessons.
- Diagrams (architecture, database schema, weekly timeline) are drawn from data at the top of each builder in `diagram.js`; the numbers come from the two repos and the GitHub history.
- QR code: `qr/toones.png` points to https://toones.vercel.app.
- Screenshots on the design slide are in `shots/` (night and day, from the redesigned app).
- Slides: `index.html`, one `<section class="slide">` each.
- Anything shown as `<placeholder…>` (class `ph`) still needs real content.
- Talk length (timer warning): top of `deck.js`.
- Colors and text sizes: top of `styles.css` (TOONES night theme).
- Toonie characters: `toonie.js` (shared by the deck and the trailer).
- Tech logos: `logos/` (from [Simple Icons](https://simpleicons.org), tinted to brand colors).
- Per-slide animations: `hooks['s-…']` in `deck.js`.
- `video/demo.mp4` is not committed yet: record it from SCRIPT.md. Keep it under 100 MB for GitHub Pages.

## Trailer
`video/toones-trailer.mp4` is rendered from `video/trailer.html` + `video/trailer.js`.

- Preview: open `video/trailer.html` in a browser (click for sound). Add `?t=20` to start at 20 s.
- Edit: scene order and lengths are `SCENES` at the top of `video/trailer.js`; each scene's motion is its block below.
- Re-render (needs Node 18+ and Chrome or Edge):
  ```
  cd video
  npm install
  npm run render
  ```
  This writes `toones-trailer.mp4` and `poster.jpg` (about 2 minutes).
- Assets in `video/assets/`: `app-landing.png` and `app-signin.png` are screenshots of the live app; the globe, record and feed shots and the soundtrack come from our midterm trailer.

## Credits (all MIT, vendored in `vendor/`)
- [anime.js](https://animejs.com) by Julian Garnier: motion
- [Rough.js](https://roughjs.com) by Preet Shihn: hand-drawn arrows and circles
- [canvas-confetti](https://github.com/catdad/canvas-confetti) by Kiril Vatev: confetti
- [Splitting.js](https://splitting.js.org) by Stephen Shaw: per-letter / per-word headings

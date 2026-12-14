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
→ / click: next · ←: back · F: fullscreen · T: timer · B: blank · C: confetti · H: help

Click any Toonie to make it sing. The trailer (slide 6) starts on its own; click it to pause.

## Edit
- Slides: `index.html`, one `<section class="slide">` each.
- Anything shown as `<placeholder…>` (class `ph`) still needs real content.
- Talk length (timer warning): top of `deck.js`.
- Colors and text sizes: top of `styles.css` (TOONES night theme).
- Toonie characters: `toonie.js` (shared by the deck and the trailer).
- Tech logos: `logos/` (from [Simple Icons](https://simpleicons.org), tinted to brand colors).
- Per-slide animations: `hooks['s-…']` in `deck.js`.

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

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

Click any Toonie to make it sing.

## Edit
- Slides: `index.html`, one `<section class="slide">` each. `[brackets]` are placeholders.
- Talk length (timer warning): top of `deck.js`.
- Tech logos: `logos/` (from [Simple Icons](https://simpleicons.org), tinted to brand colors).
- Per-slide animations: `hooks['s-…']` in `deck.js`.

## Credits (all MIT, vendored in `vendor/`)
- [anime.js](https://animejs.com) by Julian Garnier: motion
- [Rough.js](https://roughjs.com) by Preet Shihn: hand-drawn arrows and circles
- [canvas-confetti](https://github.com/catdad/canvas-confetti) by Kiril Vatev: confetti
- [Splitting.js](https://splitting.js.org) by Stephen Shaw: per-letter / per-word headings
- Colors and text sizes: top of `styles.css` (TOONES night theme).

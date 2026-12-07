(() => {
'use strict';

/* ============ EDIT ME ============ */
const TALK_MINUTES = 15;
/* ================================= */

const C = {
  ink: '#EAF0FA', muted: '#A5B2C6', field: '#10172B', accent: '#F0A58A',
  terracotta: '#C45C3E', cream: '#FFF8F4', mint: '#8FD1A8', face: '#1B2430',
};
const TOONIE_COLORS = {
  moss: '#2F6A4A', ima: '#2A5F7A', sol: '#D4A030', tomo: '#C45C3E', ned: '#7A5424', pip: '#3D4A58',
};
const CONFETTI = ['#C45C3E', '#F0A58A', '#FFF8F4', '#8FD1A8', '#D4A030', '#6E9BE0'];
const NOTE_COLORS = [C.accent, C.cream, C.mint, '#F2C46B', '#9DBCE8'];
const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- stage scaling ---------- */
const stage = $('#stage');
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit);
fit();

/* ---------- helpers ---------- */
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb2hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* Element box in slide coordinates (1920×1080), including transforms. */
function box(e) {
  const r = e.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  return { x: (r.left - sr.left) / scale, y: (r.top - sr.top) / scale, w: r.width / scale, h: r.height / scale };
}
const center = b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/* Per-slide effect layers, wiped on every slide change. */
function fxDiv(s) {
  let d = $(':scope > .fx', s);
  if (!d) { d = document.createElement('div'); d.className = 'fx'; s.appendChild(d); }
  return d;
}
function fxSvg(s) {
  let v = $(':scope > svg.fx-svg', s);
  if (!v) { v = el('svg', { class: 'fx-svg', viewBox: '0 0 1920 1080', width: 1920, height: 1080 }); s.appendChild(v); }
  return v;
}

/* ---------- stars + shooting stars ---------- */
const stars = $('#stars');
for (let i = 0; i < 160; i++) {
  el('circle', {
    cx: (rand() * 1920).toFixed(1), cy: (rand() * 1080).toFixed(1), r: (0.6 + rand() * 1.6).toFixed(2),
    fill: '#fff', opacity: (0.3 + rand() * 0.6).toFixed(2),
    style: `animation-delay:${(-rand() * 4).toFixed(2)}s`,
  }, stars);
}
function shootingStar() {
  const x = 150 + Math.random() * 1300, y = 30 + Math.random() * 320;
  const dx = 260 + Math.random() * 200, dy = dx * 0.38;
  const ln = el('line', { x1: x, y1: y, x2: x, y2: y, stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', class: 'shoot' }, stars);
  anime.timeline({ complete: () => ln.remove() })
    .add({ targets: ln, x2: x + dx, y2: y + dy, duration: 450, easing: 'easeInQuad' })
    .add({ targets: ln, x1: x + dx, y1: y + dy, opacity: 0, duration: 450, easing: 'easeOutQuad' }, '-=200');
  setTimeout(shootingStar, 4000 + Math.random() * 6000);
}
setTimeout(shootingStar, 2500);

/* ---------- Rough.js sketching ---------- */
const sketch = (svg, kind, ...args) => {
  const opts = Object.assign({ stroke: C.accent, strokeWidth: 4, roughness: 1.4, bowing: 1.4 }, args.pop());
  return rough.svg(svg)[kind](...args, opts);
};
function drawOn(g, { duration = 700, delay = 0 } = {}) {
  const paths = $$('path', g);
  paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  return anime({ targets: paths, strokeDashoffset: 0, duration, delay: anime.stagger(60, { start: delay }), easing: 'easeInOutQuad' });
}
function roughArrow(svg, x1, y1, x2, y2, { color = C.accent, delay = 0 } = {}) {
  const g = el('g', {}, svg);
  g.appendChild(sketch(svg, 'line', x1, y1, x2, y2, { stroke: color, bowing: 3 }));
  g.appendChild(sketch(svg, 'linearPath', [[x2 - 18, y2 - 14], [x2, y2], [x2 - 18, y2 + 14]], { stroke: color, roughness: 0.8 }));
  drawOn(g, { delay });
  return g;
}
function annotate(target, { type = 'underline', color = C.accent, pad = 14 } = {}) {
  const s = target.closest('.slide'), svg = fxSvg(s), { x, y, w, h } = box(target);
  const o = { stroke: color, strokeWidth: 5, roughness: 1.6 };
  let g;
  if (type === 'underline') g = sketch(svg, 'line', x - 4, y + h + 4, x + w + 4, y + h + 8, { ...o, bowing: 2 });
  else if (type === 'box') g = sketch(svg, 'rectangle', x - pad, y - pad, w + pad * 2, h + pad * 2, o);
  else g = sketch(svg, 'ellipse', x + w / 2, y + h / 2, w + pad * 4, h + pad * 3, o);
  svg.appendChild(g);
  drawOn(g);
}

/* ---------- canvas-confetti ---------- */
function burst(x, y, opts = {}) {
  const sr = stage.getBoundingClientRect();
  confetti({
    particleCount: 90, spread: 75, startVelocity: 42, ticks: 220, scalar: 1.1, colors: CONFETTI,
    origin: { x: (sr.left + x * scale) / innerWidth, y: (sr.top + y * scale) / innerHeight },
    disableForReducedMotion: true, ...opts,
  });
}

/* ---------- little effects ---------- */
function note(s, x, y) {
  const n = document.createElement('span');
  n.className = 'note';
  n.textContent = pick(['♪', '♫', '♩', '♬']);
  n.style.cssText = `left:${x}px;top:${y}px;color:${pick(NOTE_COLORS)}`;
  fxDiv(s).appendChild(n);
  anime({
    targets: n, translateY: [0, -150], translateX: [0, (Math.random() - 0.5) * 120],
    rotate: [(Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50], scale: [0.5, 1.25],
    opacity: [{ value: 1, duration: 200 }, { value: 0, duration: 700, delay: 500 }],
    duration: 1400, easing: 'easeOutQuad', complete: () => n.remove(),
  });
}
function ripple(s, x, y, { color = C.accent, r = 110, rings = 3 } = {}) {
  const svg = fxSvg(s);
  for (let i = 0; i < rings; i++) {
    const c = el('circle', { cx: x, cy: y, r: 4, fill: 'none', stroke: color, 'stroke-width': 4 }, svg);
    anime({ targets: c, r: [4, r], opacity: [0.9, 0], strokeWidth: [5, 1], delay: i * 220, duration: 1200, easing: 'easeOutQuad', complete: () => c.remove() });
  }
}

/* ---------- toonies ---------- */
let gradId = 0;
function drawToonie(svg) {
  const w = +svg.dataset.w || 100, h = +svg.dataset.h || 120;
  const color = TOONIE_COLORS[svg.dataset.color] || svg.dataset.color || TOONIE_COLORS.tomo;
  const face = svg.dataset.face || 'look';
  const label = svg.dataset.label;
  const r = w / 2, ry = Math.min(r, h - 6), armR = Math.max(7, w * 0.09);
  const padX = armR * 2, top = h + 14, bottom = 12 + (label ? 46 : 0);
  svg.setAttribute('viewBox', `${-r - padX} ${-top} ${w + padX * 2} ${top + bottom}`);
  svg.setAttribute('width', w + padX * 2);
  svg.setAttribute('height', top + bottom);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');

  const id = `tg${gradId++}`;
  const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, el('defs', {}, svg));
  el('stop', { offset: '0', 'stop-color': mix(color, '#ffffff', 0.12) }, g);
  el('stop', { offset: '1', 'stop-color': mix(color, '#000000', 0.22) }, g);

  el('ellipse', { cx: 0, cy: 2, rx: r * 0.95, ry: 6, fill: 'rgba(0,0,0,.3)', class: 'shadow' }, svg);
  const jump = el('g', { class: 'jump' }, svg);
  const bob = el('g', { class: 'bob', style: `animation-delay:${(-Math.random() * 3).toFixed(2)}s` }, jump);
  const dark = mix(color, '#000000', 0.25);
  for (const sx of [-1, 1]) el('circle', { cx: sx * (r + armR * 0.35), cy: -h * 0.36, r: armR, fill: dark }, bob);
  el('path', {
    d: `M${-r},-6 L${-r},${-(h - ry)} A${r},${ry} 0 0 1 ${r},${-(h - ry)} L${r},-6 Q${r},0 ${r - 6},0 L${-r + 6},0 Q${-r},0 ${-r},-6 Z`,
    fill: `url(#${id})`,
  }, bob);
  el('rect', { x: -r * 0.6, y: -h + ry * 0.28, width: r * 0.38, height: Math.max(5, h * 0.035), rx: 4, fill: '#fff', opacity: 0.25 }, bob);

  const fy = -h + Math.min(h * 0.45, ry * 0.85);
  const ex = Math.max(10, Math.min(w * 0.15, 26)), s = Math.max(5, Math.min(w * 0.065, 12));
  for (const sx of [-1, 1]) el('ellipse', { cx: sx * ex * 1.9, cy: fy + s * 1.7, rx: s * 1.1, ry: s * 0.7, fill: '#fff', opacity: 0.18 }, bob);
  const eyes = el('g', { class: 'eyes', style: `animation-delay:${(-Math.random() * 5).toFixed(2)}s` }, bob);
  const stroke = { stroke: C.face, 'stroke-width': Math.max(2.5, s * 0.4), 'stroke-linecap': 'round', fill: 'none' };
  if (face === 'happy') {
    for (const sx of [-1, 1]) el('path', { d: `M${sx * ex - s},${fy} Q${sx * ex},${fy - s * 1.5} ${sx * ex + s},${fy}`, ...stroke }, eyes);
    el('path', { d: `M${-s * 1.3},${fy + s * 1.4} Q0,${fy + s * 3.6} ${s * 1.3},${fy + s * 1.4} Z`, fill: C.face }, bob);
  } else {
    for (const sx of [-1, 1]) {
      const eg = el('g', { class: 'eye', transform: `translate(${sx * ex},${fy})` }, eyes);
      el('circle', { r: s * 1.15, fill: '#fff', ...(face === 'oh' ? { stroke: C.face, 'stroke-width': 2.5 } : {}) }, eg);
      el('circle', { class: 'pupil', r: s * 0.62, fill: C.face, 'data-max': s * 0.4 }, eg);
    }
    if (face === 'oh') el('ellipse', { cx: 0, cy: fy + s * 2.2, rx: s * 0.45, ry: s * 0.65, fill: C.face }, bob);
    else el('path', { d: `M${-s * 0.8},${fy + s * 1.8} Q0,${fy + s * 2.7} ${s * 0.8},${fy + s * 1.8}`, ...stroke }, bob);
  }
  if (label) { const t = el('text', { x: 0, y: 40, class: 'tlabel' }, svg); t.textContent = label; }

  svg.classList.add('interactive');
  svg.addEventListener('click', () => sing(svg));
}
$$('svg.toonie').forEach(drawToonie);

/* Squash, stretch, land. */
function hop(svg, height = 42, delay = 0) {
  const j = $('.jump', svg);
  anime.remove(j);
  anime.timeline({ targets: j, delay })
    .add({ scaleY: 0.8, scaleX: 1.14, duration: 120, easing: 'easeOutQuad' })
    .add({ translateY: -height, scaleY: 1.1, scaleX: 0.92, duration: 260, easing: 'easeOutQuad' })
    .add({ translateY: 0, scaleY: 1, scaleX: 1, duration: 650, easing: 'easeOutBounce' });
}
function sing(svg) {
  const s = svg.closest('.slide');
  if (!s || !s.classList.contains('active')) return;
  hop(svg);
  const b = box(svg);
  setTimeout(() => note(s, b.x + b.w / 2 - 16, b.y + 10), 200);
}
function wave(toonies, gap = 110) { toonies.forEach((t, i) => hop(t, 36, i * gap)); }

/* ---------- Splitting.js ---------- */
Splitting({ target: '[data-split="chars"]', by: 'chars' });
Splitting({ target: '[data-split="words"]', by: 'words' });
$$('#s-design .swatches span, #s-arch .logos img').forEach(e => e.classList.add('pre'));

/* ---------- slide engine ---------- */
const slides = $$('.slide');
const hooks = {};
let cur = -1, step = 0;
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const every = (fn, ms) => timers.push(setInterval(fn, ms));
function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }
const isActive = s => s.classList.contains('active');

const stepsOf = s => Math.max(0, ...$$('[data-step]', s).map(e => +e.dataset.step));

function rise(targets, start = 0, gap = 110) {
  if (!targets.length) return;
  anime({
    targets, opacity: [0, 1], translateY: [28, 0],
    delay: anime.stagger(gap, { start }), duration: 800, easing: 'easeOutQuart',
  });
}

function resetSlide(s) {
  $$('.enter, [data-step], .pre, .char, .word', s).forEach(e => { anime.remove(e); e.style.opacity = ''; e.style.transform = ''; });
  $$('.enter, [data-step], .pre, [data-split="chars"] .char, [data-split="words"] .word', s).forEach(e => { e.style.opacity = 0; });
  $$('.lit', s).forEach(e => e.classList.remove('lit'));
  $$(':scope > .fx, :scope > .fx-svg', s).forEach(l => l.remove());
}

function reveal(s, k) {
  const els = $$(`[data-step="${k}"]`, s);
  rise(els);
  els.filter(e => e.dataset.annot).forEach(e => later(() => {
    const tgts = e.dataset.annotTarget ? $$(e.dataset.annotTarget, s) : [e];
    tgts.forEach(t => annotate(t, { type: e.dataset.annot, color: C[e.dataset.annotColor] || C.accent }));
  }, 800));
}

function go(i) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (cur >= 0) slides[cur].classList.remove('active');
  clearTimers();
  cur = i; step = 0;
  const s = slides[i];
  resetSlide(s);
  s.classList.add('active');
  rise($$('.enter', s), 100);
  hooks[s.id]?.enter?.(s);
  const crew = $$('svg.toonie', s);
  if (crew.length && !hooks[s.id]?.quiet) later(() => every(() => sing(pick(crew)), 2200), 1800);
  renderProgress();
  history.replaceState(null, '', '#' + (i + 1));
}

function next() {
  startTimer();
  const s = slides[cur];
  if (step < stepsOf(s)) {
    step++;
    reveal(s, step);
    hooks[s.id]?.step?.(step, s);
  } else if (cur < slides.length - 1) go(cur + 1);
}
function prev() {
  if (step > 0) go(cur);
  else go(cur - 1);
}

/* ---------- per-slide animation ---------- */
const springIn = (targets, { start = 0, gap = 90, from } = {}) => anime({
  targets, opacity: [0, 1], scale: [0, 1], rotate: () => [anime.random(-25, 25), 0],
  delay: anime.stagger(gap, { start, ...(from ? { from } : {}) }), easing: 'spring(1, 80, 10, 0)',
});

hooks['s-title'] = {
  enter(s) {
    anime({
      targets: $$('h1 .char', s), opacity: [0, 1], translateY: [-320, 0], rotate: () => [anime.random(-50, 50), 0],
      delay: anime.stagger(90, { start: 150 }), easing: 'spring(1, 70, 9, 0)',
    });
    const jumps = $$('.toonie .jump', s);
    jumps.forEach(j => { j.style.transform = 'translateY(420px)'; });
    anime({ targets: jumps, translateY: [420, 0], delay: anime.stagger(160, { start: 900 }), easing: 'spring(1, 60, 8, 0)' });
  },
};

hooks['s-hook'] = {
  quiet: true,
  enter(s) {
    anime({
      targets: $$('h2 .word', s), opacity: [0, 1], translateY: [40, 0], filter: ['blur(12px)', 'blur(0px)'],
      delay: anime.stagger(120, { start: 200 }), duration: 900, easing: 'easeOutQuart',
    });
    const svg = $('.wave', s);
    svg.innerHTML = '';
    const n = 72, bw = 12, gap = 1500 / n;
    const bars = [...Array(n)].map((_, i) => el('rect', {
      x: i * gap + (gap - bw) / 2, width: bw, rx: bw / 2, fill: mix(C.terracotta, C.accent, i / n),
    }, svg));
    const t0 = performance.now();
    (function frame(now) {
      if (!isActive(s)) return;
      const t = (now - t0) / 1000, ramp = Math.min(1, Math.max(0, (t - 1.2) / 1.2));
      bars.forEach((b, i) => {
        const env = Math.sin(Math.PI * i / (n - 1));
        const v = Math.abs(Math.sin(t * 3.1 + i * 0.37) * Math.sin(t * 1.3 + i * 0.11) + 0.35 * Math.sin(t * 7 + i));
        const hgt = 8 + 190 * env * v * ramp;
        b.setAttribute('y', 110 - hgt / 2);
        b.setAttribute('height', hgt);
      });
      requestAnimationFrame(frame);
    })(t0);
  },
};

hooks['s-problem'] = {
  enter(s) { springIn($$('.chip', s), { start: 300, gap: 130 }); },
  step(k, s) {
    if (k === 1) anime({ targets: $$('.chip', s), opacity: 0.3, scale: 0.92, duration: 600, easing: 'easeOutQuad' });
  },
};

hooks['s-team'] = {
  quiet: true,
  enter(s) {
    const cards = $$('.card', s);
    anime({
      targets: cards, opacity: [0, 1], rotateY: [-100, 0], translateZ: [-200, 0],
      delay: anime.stagger(160, { start: 200 }), duration: 1100, easing: 'easeOutBack',
    });
    const crew = $$('svg.toonie', s);
    crew.forEach((t, i) => later(() => sing(t), 1300 + i * 260));
    later(() => every(() => sing(pick(crew)), 2400), 3000);
  },
};

hooks['s-what'] = {
  quiet: true,
  enter(s) {
    const [rec, pin, lis] = $$('svg.toonie', s);
    later(() => every(() => { const c = center(box(rec)); ripple(s, c.x, c.y - 20, { color: C.accent, r: 130 }); }, 1600), 900);
    later(() => dropPin(s, pin), 1300);
    later(() => every(() => sing(lis), 1100), 1700);
  },
  step(k, s) {
    if (k === 1) later(() => { const c = center(box($('.banner', s))); burst(c.x, c.y, { particleCount: 70, spread: 100 }); }, 300);
  },
};
function dropPin(s, toonie) {
  const b = box(toonie), svg = fxSvg(s);
  const x = b.x + b.w / 2, y = b.y + 40;
  const g = el('g', { transform: `translate(${x},${y})` }, svg);
  const inner = el('g', {}, g);
  el('path', { d: 'M0,-46 C26,-46 40,-28 40,-8 C40,18 0,48 0,48 C0,48 -40,18 -40,-8 C-40,-28 -26,-46 0,-46 Z', fill: C.terracotta, transform: 'scale(.7) translate(0,-48)' }, inner);
  el('circle', { cx: 0, cy: -40, r: 10, fill: C.cream }, inner);
  anime({
    targets: inner, translateY: [-500, 0], duration: 1100, easing: 'easeOutBounce',
    complete: () => {
      ripple(s, x, b.y + b.h - 4, { color: C.mint, r: 90, rings: 2 });
      hop(toonie, 20);
      anime({ targets: inner, translateY: [0, -12], direction: 'alternate', loop: true, duration: 900, easing: 'easeInOutSine' });
    },
  });
}

hooks['s-demo'] = {
  enter(s) { anime({ targets: $('.video-slot', s), scale: [0.92, 1], duration: 1200, easing: 'easeOutElastic(1, .6)' }); },
};

hooks['s-design'] = {
  quiet: true,
  enter(s) {
    springIn($$('.swatches span', s), { start: 500, gap: 110 });
    const crew = $$('svg.toonie', s);
    later(() => { wave(crew); every(() => wave(crew), 3200); }, 1200);
  },
};
$('#s-design .clay-btn').addEventListener('click', e => {
  const c = center(box(e.currentTarget));
  burst(c.x, c.y, { particleCount: 120, spread: 90 });
  wave($$('#s-design svg.toonie'), 60);
});

hooks['s-arch'] = {
  enter(s) {
    springIn($$('.logos img', s), { start: 700, gap: 70 });
    const svg = fxSvg(s), boxes = $$('.box', s);
    const arrows = $$('.arrow', s).map(a => box(a));
    later(() => arrows.forEach((a, i) => roughArrow(svg, a.x + 4, a.y + a.h / 2, a.x + a.w - 4, a.y + a.h / 2, { delay: i * 250 })), 900);
    const packet = (a, back, color, delay) => later(() => {
      const y = a.y + a.h / 2 + (back ? 30 : -30), [x1, x2] = back ? [a.x + a.w, a.x] : [a.x, a.x + a.w];
      const d = el('circle', { cx: x1, cy: y, r: 9, fill: color, class: 'glow' }, svg);
      anime({ targets: d, cx: [x1, x2], opacity: [{ value: 1, duration: 100 }, { value: 0, duration: 200, delay: 450 }], duration: 750, easing: 'easeInOutSine', complete: () => d.remove() });
    }, delay);
    const pulse = (b, delay) => later(() => anime({ targets: b, scale: [1, 1.04, 1], duration: 450, easing: 'easeOutQuad' }), delay);
    const cycle = () => {
      packet(arrows[0], false, C.accent, 0); pulse(boxes[1], 700);
      packet(arrows[1], false, C.accent, 800); pulse(boxes[2], 1500);
      packet(arrows[1], true, C.mint, 1700); packet(arrows[0], true, C.mint, 2400); pulse(boxes[0], 3100);
    };
    later(() => { cycle(); every(cycle, 3600); }, 1900);
  },
};

hooks['s-stack'] = {
  enter(s) {
    const tiles = $$('.logo', s);
    springIn(tiles, { start: 250, gap: 70, from: 'center' });
    later(() => every(() => {
      const t = pick(tiles), c = center(box(t));
      anime({ targets: $('img', t), translateY: [0, -22, 0], rotate: [0, anime.random(-14, 14), 0], duration: 700, easing: 'easeOutQuad' });
      ripple(s, c.x, c.y, { color: C.accent, r: 120, rings: 1 });
    }, 900), 1800);
  },
};

hooks['s-ship'] = {
  enter(s) {
    const svg = fxSvg(s), steps = $$('.pstep', s);
    const arrows = $$('.arrow', s).map(a => box(a));
    later(() => arrows.forEach((a, i) => roughArrow(svg, a.x + 4, a.y + a.h / 2, a.x + a.w - 4, a.y + a.h / 2, { delay: i * 200 })), 800);
    const light = i => {
      steps[i].classList.add('lit');
      anime({ targets: $('img, .pair', steps[i]), translateY: [0, -20, 0], duration: 550, easing: 'easeOutQuad' });
    };
    const run = () => {
      steps.forEach(p => p.classList.remove('lit'));
      light(0);
      arrows.forEach((a, i) => later(() => {
        const y = a.y + a.h / 2 - 26;
        const d = el('circle', { cx: a.x, cy: y, r: 10, fill: C.accent, class: 'glow' }, svg);
        anime({ targets: d, cx: [a.x, a.x + a.w], duration: 600, easing: 'easeInOutSine', complete: () => { d.remove(); light(i + 1); } });
      }, 700 + i * 900));
      later(() => { const c = center(box(steps[steps.length - 1])); burst(c.x, c.y, { particleCount: 60, spread: 80, startVelocity: 32 }); }, 700 + arrows.length * 900);
    };
    later(() => { run(); every(run, 6000); }, 1400);
  },
};

hooks['s-lessons'] = {
  enter(s) { $$('.lesson-n', s).forEach((n, i) => later(() => annotate(n, { type: 'circle', pad: 10 }), 1100 + i * 450)); },
};

hooks['s-end'] = {
  quiet: true,
  enter(s) {
    anime({
      targets: $$('h2 .word', s), opacity: [0, 1], translateY: [-120, 0], rotate: () => [anime.random(-20, 20), 0],
      delay: anime.stagger(80, { start: 150 }), easing: 'spring(1, 80, 10, 0)',
    });
    later(() => {
      burst(80, 1080, { angle: 60, spread: 60, startVelocity: 70, particleCount: 140 });
      burst(1840, 1080, { angle: 120, spread: 60, startVelocity: 70, particleCount: 140 });
    }, 900);
    const crew = $$('svg.toonie', s);
    later(() => { wave(crew, 120); every(() => wave(crew, 120), 2600); }, 1400);
  },
};

/* ---------- progress ---------- */
function renderProgress() {
  const svg = $('#progress');
  svg.innerHTML = '';
  const n = slides.length, gap = 34, w = (n - 1) * gap + 40;
  svg.setAttribute('viewBox', `0 0 ${w} 40`);
  svg.setAttribute('width', w);
  el('line', { x1: 20, y1: 20, x2: w - 20, y2: 20, stroke: C.muted, 'stroke-width': 2, opacity: 0.4 }, svg);
  for (let k = 0; k < n; k++) {
    const isCur = k === cur;
    const c = el('circle', {
      cx: 20 + k * gap, cy: 20, r: isCur ? 12 : 7,
      fill: isCur ? C.terracotta : k < cur ? C.accent : C.field,
      stroke: isCur ? C.accent : C.muted, 'stroke-width': 2,
    }, svg);
    if (isCur) anime({ targets: c, r: [4, 12], duration: 700, easing: 'easeOutElastic(1, .5)' });
  }
}

/* ---------- timer ---------- */
const timerEl = $('#timer');
let t0 = null;
function startTimer() { if (t0 === null) t0 = Date.now(); }
setInterval(() => {
  if (t0 === null) { timerEl.textContent = '0:00'; return; }
  const sec = Math.floor((Date.now() - t0) / 1000);
  timerEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  timerEl.classList.toggle('warn', sec >= (TALK_MINUTES - 1) * 60);
}, 250);

/* ---------- input ---------- */
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(slides.length - 1);
  else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (k === 't' || k === 'T') timerEl.classList.toggle('show');
  else if (k === 'r' || k === 'R') t0 = null;
  else if (k === 'c' || k === 'C') burst(960, 540, { particleCount: 160, spread: 120 });
  else if (k === 'b' || k === 'B' || k === '.') $('#blank').classList.toggle('show');
  else if (k === 'h' || k === 'H' || k === '?') $('#help').classList.toggle('show');
});
stage.addEventListener('click', e => {
  if (e.target.closest('.interactive, a')) return;
  next();
});
stage.addEventListener('contextmenu', e => { e.preventDefault(); prev(); });

let idleT, mouse = null, mouseDirty = false;
addEventListener('mousemove', e => {
  document.body.classList.remove('idle');
  clearTimeout(idleT);
  idleT = setTimeout(() => document.body.classList.add('idle'), 2500);
  mouse = [e.clientX, e.clientY];
  mouseDirty = true;
});
(function eyeLoop() {
  if (mouseDirty && cur >= 0) {
    mouseDirty = false;
    $$('.eye', slides[cur]).forEach(eye => {
      const r = eye.getBoundingClientRect();
      const dx = mouse[0] - (r.left + r.width / 2), dy = mouse[1] - (r.top + r.height / 2);
      const L = Math.hypot(dx, dy) || 1;
      const p = eye.querySelector('.pupil'), m = Math.min(+p.dataset.max, L / 30);
      p.setAttribute('transform', `translate(${(dx / L * m).toFixed(2)},${(dy / L * m).toFixed(2)})`);
    });
  }
  requestAnimationFrame(eyeLoop);
})();

/* ---------- boot ---------- */
const start = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  go(start);
  const help = $('#help');
  help.classList.add('show');
  setTimeout(() => help.classList.remove('show'), 4500);
});
})();

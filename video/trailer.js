(() => {
'use strict';

/* ============ EDIT ME: scene order and length (seconds) ============ */
const SCENES = [
  ['s-open', 3.6], ['s-loud', 2.8], ['s-logo', 3.2], ['s-landing', 3.6], ['s-pins', 4.0], ['s-feed', 3.2],
  ['s-record', 4.0], ['s-ai', 4.0], ['s-live', 3.6], ['s-friends', 3.6], ['s-end', 4.4],
];
const FPS = 30;
/* =================================================================== */

/* Every frame is a pure function of time t, so the renderer can step through it frame by frame. */
const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PIN = 'M0,-46 C26,-46 40,-28 40,-8 C40,18 0,48 0,48 C0,48 -40,18 -40,-8 C-40,-28 -26,-46 0,-46 Z';
const C = { terracotta: '#C45C3E', accent: '#F0A58A', cream: '#FFF8F4', ink: '#1B2430', idle: '#C9D1DC' };

let acc = 0;
const timeline = SCENES.map(([id, dur]) => { const s = { id, el: document.getElementById(id), start: acc, dur }; acc += dur; return s; });
const DURATION = acc;

/* ---------- math ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const p = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  outCubic: x => 1 - (1 - x) ** 3,
  inOutCubic: x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  outBack: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; },
  outBounce: x => {
    const n = 7.5625, d = 2.75;
    if (x < 1 / d) return n * x * x;
    if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
    if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
    return n * (x -= 2.625 / d) * x + 0.984375;
  },
};
let seed = 11;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function css(e, { x = 0, y = 0, s = 1, sx, sy, r = 0, o } = {}) {
  e.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx ?? s},${sy ?? s})`;
  if (o !== undefined) e.style.opacity = o;
}
const pop = (e, t, a, b, { from = 0.4 } = {}) => {
  const k = E.outBack(p(t, a, b));
  css(e, { s: lerp(from, 1, k), y: (1 - k) * 40, o: p(t, a, a + (b - a) * 0.4) });
};

/* ---------- shared bits ---------- */
$$('svg.toonie').forEach(drawToonie);
$$('svg.pin').forEach(svg => {
  const onTerra = svg.closest('.terra');
  el('path', { d: PIN, fill: onTerra ? C.cream : C.terracotta }, svg);
  el('circle', { cy: -8, r: 14, fill: onTerra ? C.terracotta : C.cream }, svg);
});

$$('.stars').forEach(svg => {
  svg.setAttribute('viewBox', '0 0 2000 1160');
  for (let i = 0; i < 180; i++) {
    el('circle', { cx: rand() * 2000, cy: rand() * 1160, r: 0.6 + rand() * 1.7, fill: '#fff', opacity: 0.25 + rand() * 0.6 }, svg);
  }
});

function bars(svg, n, w, h, color, bw) {
  const gap = w / n;
  bw = bw ?? gap * 0.55;
  return [...Array(n)].map((_, i) => el('rect', { x: i * gap + (gap - bw) / 2, width: bw, rx: bw / 2, fill: typeof color === 'function' ? color(i / n) : color }, svg));
}
function setBar(b, hgt, h) { b.setAttribute('y', (h - hgt) / 2); b.setAttribute('height', Math.max(2, hgt)); }
const voice = (t, i) => Math.abs(Math.sin(t * 3.1 + i * 0.37) * Math.sin(t * 1.3 + i * 0.11) + 0.35 * Math.sin(t * 7 + i));

/* Squash, stretch, bounce. starts = times the hop begins. */
function hopAt(svg, t, starts, h = 40) {
  const j = $('.jump', svg);
  let u = -1;
  for (const s of starts) if (t >= s) u = t - s;
  if (u < 0 || u > 1) { j.style.transform = ''; return; }
  let y = 0, sx = 1, sy = 1;
  if (u < 0.12) { const k = u / 0.12; sy = lerp(1, 0.8, k); sx = lerp(1, 1.14, k); }
  else if (u < 0.38) { const k = E.outCubic((u - 0.12) / 0.26); y = -h * k; sy = lerp(0.8, 1.1, k); sx = lerp(1.14, 0.92, k); }
  else { const k = E.outBounce((u - 0.38) / 0.62); y = -h * (1 - k); sy = lerp(1.1, 1, k); sx = lerp(0.92, 1, k); }
  j.style.transform = `translateY(${y}px) scale(${sx},${sy})`;
}

/* ---------- scenes ---------- */
const R = {};

{ // 1 · Every place has a sound.
  const s = $('#s-open'), words = $$('h1 span', s), svg = $('.wave', s), stars = $('.stars', s);
  const n = 80, wb = bars(svg, n, 1500, 240, k => mixColor(C.terracotta, C.accent, k), 11);
  R['s-open'] = t => {
    stars.style.transform = `translateX(${-t * 25}px)`;
    words.forEach((w, i) => {
      const k = E.outCubic(p(t, 0.25 + i * 0.3, 0.85 + i * 0.3));
      w.style.opacity = k; w.style.filter = `blur(${(1 - k) * 14}px)`; w.style.transform = `translateY(${(1 - k) * 40}px)`;
    });
    const amp = E.outCubic(p(t, 1.7, 2.6));
    wb.forEach((b, i) => setBar(b, 6 + 220 * Math.sin(Math.PI * i / (n - 1)) * voice(t, i) * amp, 240));
  };
}

{ // 2 · THE WORLD, OUT LOUD
  const s = $('#s-loud'), box = $('.rows', s);
  const rows = [...Array(8)].map((_, i) => {
    const r = document.createElement('div');
    r.className = 'row' + (i === 3 || i === 5 ? ' solid' : '');
    r.textContent = 'THE WORLD, OUT LOUD · '.repeat(5);
    box.appendChild(r);
    return r;
  });
  R['s-loud'] = t => {
    rows.forEach((r, i) => {
      const dir = i % 2 ? 1 : -1, intro = E.outCubic(p(t, i * 0.05, 0.5 + i * 0.05));
      css(r, { x: dir * t * 260 - (i % 2 ? 700 : 0) + dir * (1 - intro) * -600, o: intro });
    });
    css(box, { s: 1 + t * 0.05 });
  };
}

{ // 3 · TOONES lockup
  const s = $('#s-logo'), pin = $('.pin', s), chars = $$('.word span', s), tag = $('.tag', s), crew = $$('.toonie', s), stars = $('.stars', s);
  R['s-logo'] = t => {
    stars.style.transform = `translateY(${t * 12}px)`;
    css(pin, { y: lerp(-700, 0, E.outBounce(p(t, 0, 0.9))) });
    chars.forEach((c, i) => pop(c, t, 0.45 + i * 0.07, 0.95 + i * 0.07, { from: 0 }));
    css(tag, { y: (1 - E.outCubic(p(t, 1.3, 1.8))) * 30, o: p(t, 1.3, 1.8) });
    crew.forEach((c, i) => {
      css(c, { y: (1 - E.outBack(p(t, 1.0 + i * 0.09, 1.6 + i * 0.09))) * 440 });
      hopAt(c, t, [2.25 + i * 0.09], 46);
    });
  };
}

{ // 4 · live site in a browser
  const s = $('#s-landing'), br = $('.browser', s), cur = $('.cursor', s), ring = $('.click-ring', s);
  const from = [1300, 800], to = [688, 390];
  R['s-landing'] = t => {
    const k = E.outCubic(p(t, 0, 1.0)), z = lerp(1, 1.05, E.inOutCubic(p(t, 1, 3.6)));
    br.style.transform = `translateY(${(1 - k) * 560}px) rotateX(${(1 - k) * 28}deg) scale(${z})`;
    br.style.opacity = p(t, 0, 0.3);
    const m = E.inOutCubic(p(t, 1.2, 2.3)), press = 1 - 0.18 * Math.sin(Math.PI * p(t, 2.35, 2.55));
    cur.style.left = lerp(from[0], to[0], m) + 'px'; cur.style.top = lerp(from[1], to[1], m) + 'px';
    css(cur, { s: press, o: p(t, 1.0, 1.2) });
    const rk = p(t, 2.4, 3.1);
    ring.style.left = to[0] + 'px'; ring.style.top = to[1] + 'px';
    css(ring, { s: 1 + rk * 8, o: rk > 0 && rk < 1 ? 1 - rk : 0 });
  };
}

{ // 5 · Every pin is a sound.
  const s = $('#s-pins'), zoom = $('.zoomer', s), svg = $('.zoomer svg', s), label = $('.label-block', s), player = $('.player', s);
  const pins = [[1421, 414], [1041, 549], [838, 193], [859, 178]];
  const rings = pins.flatMap(([x, y], i) => [0, 0.7].map(o => ({ c: el('circle', { cx: x, cy: y - 8, fill: 'none', stroke: C.terracotta, 'stroke-width': 4 }, svg), o: o + i * 0.3 })));
  const pb = bars($('svg', player), 44, 400, 70, C.idle, 5);
  const heights = pb.map(() => 14 + rand() * 52);
  R['s-pins'] = t => {
    css(zoom, { s: lerp(1, 1.22, E.inOutCubic(p(t, 0, 4))) });
    rings.forEach(({ c, o }) => {
      const k = t < 0.3 ? 0 : ((t - 0.3 + o) % 1.4) / 1.4;
      c.setAttribute('r', 8 + 70 * k); c.setAttribute('opacity', t < 0.3 ? 0 : 1 - k);
    });
    const lk = E.outBack(p(t, 0.15, 0.55));
    css(label, { s: lerp(1.3, 1, lk), x: (1 - lk) * -60, o: p(t, 0.15, 0.3) });
    const pk = E.outCubic(p(t, 1.4, 2.0));
    css(player, { y: (1 - pk) * 280, o: pk });
    const prog = p(t, 2.0, 4.6);
    pb.forEach((b, i) => {
      const played = i / pb.length < prog;
      setBar(b, heights[i] * (played ? 1 + 0.12 * Math.sin(t * 12 + i) : 1), 70);
      b.setAttribute('fill', played ? C.terracotta : C.idle);
    });
  };
}

{ // 6 · A feed you listen to.
  const s = $('#s-feed'), img = $('img', s), lines = $$('.lines div', s);
  R['s-feed'] = t => {
    const k = E.outCubic(p(t, 0.1, 1.0));
    css(img, { x: (1 - k) * 520, r: (1 - k) * 10, s: lerp(1, 1.04, p(t, 1, 3.2)), o: p(t, 0.1, 0.4) });
    lines.forEach((l, i) => {
      const a = 0.25 + i * 0.28, lk = E.outBack(p(t, a, a + 0.35));
      css(l, { x: (1 - lk) * -140, s: lerp(1.15, 1, lk), o: p(t, a, a + 0.12) });
    });
  };
}

{ // 7 · Heard something good? → RECORD IT.
  const s = $('#s-record'), a = $('.part-a', s), b = $('.part-b', s), mic = $('.mic', s), q = $('.q', s);
  const shot = $('.shot', s), label = $('.label-block', s);
  const L = bars($('.bars.left', s), 26, 520, 160, C.accent, 8), Rr = bars($('.bars.right', s), 26, 520, 160, C.accent, 8);
  R['s-record'] = t => {
    const inA = t < 1.9;
    a.style.display = inA ? 'block' : 'none';
    b.style.display = inA ? 'none' : 'block';
    if (inA) {
      const k = E.outBack(p(t, 0, 0.45)), pulse = 1 + 0.06 * Math.sin(t * 9) * p(t, 0.3, 0.6);
      css(mic, { s: k * pulse });
      const amp = E.outCubic(p(t, 0.3, 1.0));
      L.forEach((bar, i) => setBar(bar, 6 + 150 * voice(t, 25 - i) * amp * (i / 25), 160));
      Rr.forEach((bar, i) => setBar(bar, 6 + 150 * voice(t, i) * amp * (1 - i / 25), 160));
      css(q, { y: (1 - E.outCubic(p(t, 0.5, 0.9))) * 40, o: p(t, 0.5, 0.9) });
    } else {
      const u = t - 1.9;
      css(shot, { s: lerp(1.02, 1.14, E.outCubic(p(u, 0, 2.1))) });
      const lk = E.outBack(p(u, 0.1, 0.45));
      css(label, { s: lerp(1.3, 1, lk), x: (1 - lk) * -60, o: p(u, 0.1, 0.25) });
    }
  };
}

{ // 8 · AI tags every sound.
  const s = $('#s-ai'), left = $$('.left > *', s), card = $('.ai-card', s), chip = $('.ai-chip', s);
  const fills = $$('.fillbar', s), top = $('.ai-row.top span', s), stars = $('.stars', s);
  const hb = bars($('.head svg', s), 30, 300, 60, C.accent, 5);
  R['s-ai'] = t => {
    stars.style.transform = `translateX(${t * 15}px)`;
    left.forEach((e, i) => css(e, { y: (1 - E.outCubic(p(t, i * 0.3, 0.5 + i * 0.3))) * 40, o: p(t, i * 0.3, 0.5 + i * 0.3) }));
    const ck = E.outCubic(p(t, 0.3, 0.9));
    css(card, { x: (1 - ck) * 300, o: ck });
    const listening = 1 - p(t, 2.3, 2.6);
    hb.forEach((b, i) => setBar(b, 4 + 52 * voice(t, i) * Math.max(0.08, listening), 60));
    fills.forEach((f, i) => {
      const v = +f.dataset.v, k = E.outCubic(p(t, 1.0 + i * 0.12, 2.2 + i * 0.12));
      f.style.width = clamp(v * k + 0.04 * Math.sin(t * 18 + i) * listening * k) * 100 + '%';
    });
    top.style.color = t > 2.6 ? C.accent : '';
    pop(chip, t, 2.6, 3.0, { from: 0 });
  };
}

{ // 9 · IT'S LIVE.
  const s = $('#s-live'), zoom = $('.zoomer', s), drop = $('.dropper svg', s), label = $('.label-block', s);
  const toast = $('.toast', s), lvl = $('.lvl', s), lvlN = $('.lvl span', s), lvlS = $('.lvl small', s);
  el('path', { d: PIN, fill: C.terracotta }, drop); el('circle', { cy: -8, r: 14, fill: C.cream }, drop);
  const ring = document.createElement('div');
  ring.style.cssText = 'position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%;border:5px solid #C45C3E';
  $('.dropper', s).appendChild(ring);
  R['s-live'] = t => {
    css(zoom, { s: lerp(1.15, 1.0, E.outCubic(p(t, 0, 1.4))) });
    css(drop, { y: lerp(-650, 0, E.outBounce(p(t, 0.2, 1.0))) });
    const rk = p(t, 1.0, 1.8);
    css(ring, { s: 0.1 + rk * 1.6, o: rk > 0 && rk < 1 ? 1 - rk : 0 });
    const lk = E.outBack(p(t, 1.0, 1.35));
    css(label, { s: lerp(1.3, 1, lk), x: (1 - lk) * -60, o: p(t, 1.0, 1.15) });
    const tk = E.outBack(p(t, 1.3, 1.75));
    toast.style.transform = `translateX(-50%) translateY(${(1 - tk) * 220}px) scale(${lerp(0.85, 1, tk)})`;
    toast.style.opacity = p(t, 1.3, 1.45);
    const up = t > 2.6, bump = up ? 1 + 0.25 * (1 - E.outCubic(p(t, 2.6, 3.0))) : 1;
    css(lvl, { s: E.outBack(p(t, 2.0, 2.4)) * bump, o: p(t, 2.0, 2.1) });
    lvlN.textContent = up ? '2' : '1';
    lvlS.textContent = up ? 'LEVEL UP' : 'LEVEL';
    lvl.style.background = up ? C.terracotta : C.ink;
  };
}

{ // 10 · Bring your friends.
  const s = $('#s-friends'), h2 = $('h2', s), slots = $$('.slot', s), bubbles = $$('.bubble', s);
  const hearts = [...Array(9)].map((_, i) => {
    const h = document.createElement('div');
    h.className = 'heart'; h.textContent = '♥';
    h.style.left = 300 + i * 150 + 'px'; h.style.top = '0px';
    s.appendChild(h);
    return { h, start: 1.3 + i * 0.22, x: 300 + i * 150 };
  });
  R['s-friends'] = t => {
    const hk = E.outBack(p(t, 0, 0.5));
    css(h2, { y: (1 - hk) * -140, o: p(t, 0, 0.2) });
    slots.forEach((sl, i) => {
      css(sl, { y: (1 - E.outBack(p(t, 0.2 + i * 0.07, 0.8 + i * 0.07))) * 560 });
      hopAt($('.toonie', sl), t, [1.2 + i * 0.1, 2.5 + i * 0.1], 50);
    });
    bubbles.forEach((b, i) => {
      const a = 1.0 + i * 0.3, k = E.outBack(p(t, a, a + 0.4));
      css(b, { s: k, y: -8 * Math.sin(t * 3 + i), o: p(t, a, a + 0.1) });
    });
    hearts.forEach(({ h, start }, i) => {
      const u = p(t, start, start + 1.5);
      css(h, { x: 26 * Math.sin(u * 6 + i), y: 900 - 520 * u, s: 0.6 + 0.6 * u, o: u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0 });
    });
  };
}

{ // 11 · end card
  const s = $('#s-end'), pin = $('.pin', s), word = $('.word', s), tag = $('.tag', s), url = $('.url', s);
  R['s-end'] = t => {
    css(pin, { y: lerp(-700, 0, E.outBounce(p(t, 0, 0.8))) });
    pop(word, t, 0.3, 0.8, { from: 0.6 });
    css(tag, { y: (1 - E.outCubic(p(t, 0.8, 1.2))) * 30, o: p(t, 0.8, 1.2) });
    pop(url, t, 1.1, 1.5, { from: 0 });
  };
}

/* ---------- player ---------- */
const fade = $('#fade');
let shown = null;
function renderAt(T) {
  T = clamp(T, 0, DURATION - 1e-6);
  const sc = timeline.find(s => T >= s.start && T < s.start + s.dur) || timeline[timeline.length - 1];
  if (shown !== sc) { if (shown) shown.el.style.display = 'none'; sc.el.style.display = 'block'; shown = sc; }
  R[sc.id](T - sc.start, sc.dur);
  fade.style.opacity = p(T, DURATION - 0.7, DURATION);
}
window.TRAILER = { DURATION, FPS, renderAt };

const film = $('#film');
function fit() { film.style.transform = `translate(-50%, -50%) scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`; }
addEventListener('resize', fit);
fit();

if (new URLSearchParams(location.search).has('render')) {
  $('#hint').remove();
  renderAt(0);
} else {
  const music = $('#music');
  let t0 = performance.now() - (+new URLSearchParams(location.search).get('t') || 0) * 1000, paused = false, pausedAt = 0;
  const restart = () => { t0 = performance.now(); music.currentTime = 0; };
  addEventListener('click', () => { $('#hint').style.display = 'none'; paused = false; restart(); music.play(); });
  addEventListener('keydown', e => {
    if (e.key !== ' ') return;
    paused = !paused;
    if (paused) { pausedAt = performance.now(); music.pause(); } else { t0 += performance.now() - pausedAt; music.play(); }
  });
  (function loop() {
    if (!paused) {
      let T = (performance.now() - t0) / 1000;
      if (T >= DURATION) { restart(); T = 0; if (!music.paused) music.play(); }
      renderAt(T);
    }
    requestAnimationFrame(loop);
  })();
}
})();

/* Diagrams drawn from the real repos (toones-backend/src, toones-frontend/toones-app/src).
   Build once at load; deck.js animates them. Anything with data-step appears on the Nth click.
   To change a diagram, edit the data at the top of its builder. */
(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const COL = {
  ink: '#EAF0FA', muted: '#A5B2C6', field: '#10172B', panel: '#18213A', hair: 'rgba(255,255,255,.16)',
  accent: '#F0A58A', terracotta: '#C45C3E', cream: '#FFF8F4', mint: '#8FD1A8', blue: '#9DBCE8', gold: '#F2C46B',
};
const mk = (tag, attrs = {}, parent, text) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
};
const grp = (parent, attrs = {}) => mk('g', attrs, parent);
const rect = (p, x, y, w, h, o = {}) => mk('rect', { x, y, width: w, height: h, rx: o.rx ?? 18, fill: o.fill ?? COL.panel, stroke: o.stroke ?? COL.hair, 'stroke-width': o.sw ?? 2, ...(o.dash ? { 'stroke-dasharray': o.dash } : {}) }, p);
const txt = (p, x, y, s, o = {}) => mk('text', {
  x, y, fill: o.fill ?? COL.ink, 'font-size': o.size ?? 26, 'font-weight': o.weight ?? 600,
  'font-family': o.mono ? "'JetBrains Mono', Consolas, monospace" : "'DM Sans', system-ui, sans-serif",
  'text-anchor': o.anchor ?? 'start', 'letter-spacing': o.ls ?? 0,
}, p, s);

/* =====================================================================
   1. SYSTEM ARCHITECTURE (the "gitdiagram" view)
   Client → API → Database, plus the services around them.
   ===================================================================== */
function arch(svg) {
  svg.setAttribute('viewBox', '0 0 1680 770');
  const defs = mk('defs', {}, svg);
  const head = (id, c) => mk('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs)
    .appendChild(mk('path', { d: 'M0,0 L10,5 L0,10 z', fill: c }));
  head('ah-a', COL.accent); head('ah-m', COL.mint); head('ah-b', COL.blue);

  /* --- BROWSER (step 1) --- */
  const g1 = grp(svg, { 'data-step': 1, id: 'g-client' });
  rect(g1, 0, 20, 470, 600, { fill: 'rgba(24,33,58,.9)' });
  txt(g1, 28, 66, 'BROWSER', { size: 24, fill: COL.accent, weight: 800, ls: 4 });
  txt(g1, 442, 66, 'Vercel', { size: 24, fill: COL.muted, anchor: 'end' });
  const client = [
    ['React 19 + TypeScript', 'Vite build · Home, Feed, Games, Auth'],
    ['MapLibre globe', 'OpenFreeMap + OpenStreetMap tiles'],
    ['TensorFlow.js · YAMNet', 'tags a recording on-device'],
    ['Zustand stores + api.ts', 'one fetch client, JWT on every call'],
    ['Games engine', 'seeded rounds · Web Audio sounds'],
  ];
  client.forEach(([t, s], i) => {
    const y = 96 + i * 100;
    rect(g1, 24, y, 422, 86, { fill: COL.field, rx: 14 });
    txt(g1, 44, y + 38, t, { size: 28, weight: 700 });
    txt(g1, 44, y + 68, s, { size: 21, fill: COL.muted, weight: 500 });
  });

  /* --- the wire (step 2) --- */
  const g2 = grp(svg, { 'data-step': 2, id: 'g-wire' });
  mk('line', { id: 'w-req', x1: 478, y1: 270, x2: 604, y2: 270, stroke: COL.accent, 'stroke-width': 5, 'marker-end': 'url(#ah-a)' }, g2);
  mk('line', { id: 'w-res', x1: 604, y1: 360, x2: 478, y2: 360, stroke: COL.mint, 'stroke-width': 5, 'marker-end': 'url(#ah-m)' }, g2);
  txt(g2, 541, 236, 'HTTPS', { size: 22, anchor: 'middle', fill: COL.accent, weight: 800 });
  txt(g2, 541, 410, 'JSON', { size: 22, anchor: 'middle', fill: COL.mint, weight: 800 });
  txt(g2, 541, 450, 'JWT', { size: 22, anchor: 'middle', fill: COL.muted, weight: 700, mono: true });

  /* --- API (step 3) --- */
  const g3 = grp(svg, { 'data-step': 3, id: 'g-api' });
  rect(g3, 612, 20, 456, 600, { fill: 'rgba(24,33,58,.9)' });
  txt(g3, 640, 66, 'API', { size: 24, fill: COL.accent, weight: 800, ls: 4 });
  txt(g3, 1040, 66, 'Express on Node · Render', { size: 24, fill: COL.muted, anchor: 'end' });
  txt(g3, 640, 112, 'every request passes through', { size: 21, fill: COL.muted, weight: 500 });
  /* the middleware every request passes, in order */
  const chips = [['CORS', 62], ['JSON', 62], ['session', 90], ['rate limit', 112], ['auth', 58]];
  let cx = 640;
  chips.forEach(([c, w]) => {
    rect(g3, cx, 128, w, 44, { fill: COL.field, rx: 22, stroke: COL.accent, sw: 1.5 });
    txt(g3, cx + w / 2, 158, c, { size: 20, anchor: 'middle', fill: COL.accent, weight: 700 });
    cx += w + 6;
  });
  const routes = [
    ['/auth', 'sign-up · login · Google · reset'],
    ['/sounds', 'drops · audio · likes · listens'],
    ['/sounds/:id/comments', 'comments'],
    ['/friends', 'follow · search'],
    ['/games', 'scores · leaderboard · challenges'],
    ['/notifications', 'bell feed · read'],
    ['/users', 'profiles'],
    ['/health', 'uptime check'],
  ];
  routes.forEach(([r, s], i) => {
    const y = 200 + i * 46;
    rect(g3, 640, y, 400, 40, { fill: COL.field, rx: 12 });
    txt(g3, 656, y + 28, r, { size: 20, mono: true, weight: 700, fill: COL.cream });
    txt(g3, 1024, y + 27, s, { size: 17, anchor: 'end', fill: COL.muted, weight: 500 });
  });
  rect(g3, 640, 572, 400, 36, { fill: 'transparent', rx: 12, stroke: COL.hair, dash: '6 6' });
  txt(g3, 840, 597, 'lib: xp · notify · mailer · GridFS audio', { size: 18, anchor: 'middle', fill: COL.muted, weight: 600 });

  /* --- the data wire + database (step 4) --- */
  const g4 = grp(svg, { 'data-step': 4, id: 'g-db' });
  mk('line', { id: 'd-req', x1: 1076, y1: 270, x2: 1202, y2: 270, stroke: COL.accent, 'stroke-width': 5, 'marker-end': 'url(#ah-a)' }, g4);
  mk('line', { id: 'd-res', x1: 1202, y1: 360, x2: 1076, y2: 360, stroke: COL.mint, 'stroke-width': 5, 'marker-end': 'url(#ah-m)' }, g4);
  txt(g4, 1139, 236, 'Mongoose', { size: 20, anchor: 'middle', fill: COL.accent, weight: 800 });
  rect(g4, 1210, 20, 470, 600, { fill: 'rgba(24,33,58,.9)' });
  txt(g4, 1238, 66, 'DATABASE', { size: 24, fill: COL.accent, weight: 800, ls: 4 });
  txt(g4, 1652, 66, 'MongoDB Atlas', { size: 24, fill: COL.muted, anchor: 'end' });
  const cells = [
    ['users', 0, 0, 1], ['sounds', 1, 0, 1], ['likes', 0, 1, 1], ['listens', 1, 1, 1],
    ['comments', 0, 2, 1], ['follows', 1, 2, 1], ['gamescores', 0, 3, 1], ['notifications', 1, 3, 1],
    ['gamechallenges', 0, 4, 2], ['passwordresets · emailverifications', 0, 5, 2],
  ];
  cells.forEach(([c, col, row, span]) => {
    const x = 1234 + col * 214, y = 96 + row * 62, w = span === 2 ? 422 : 208;
    rect(g4, x, y, w, 50, { fill: COL.field, rx: 12 });
    txt(g4, x + 18, y + 33, c, { size: c.length > 22 ? 19 : 21, mono: true, weight: 600, fill: c === 'sounds' ? COL.accent : COL.cream });
  });
  rect(g4, 1234, 96 + 6 * 62, 422, 96, { fill: 'rgba(240,165,138,.08)', rx: 12, stroke: COL.accent, sw: 1.5 });
  txt(g4, 1256, 96 + 6 * 62 + 38, 'GridFS', { size: 24, weight: 800, fill: COL.accent });
  txt(g4, 1256, 96 + 6 * 62 + 70, 'audio + photos stored as chunks', { size: 20, fill: COL.muted, weight: 500 });

  /* --- the services around it (step 5) --- */
  const g5 = grp(svg, { 'data-step': 5, id: 'g-ext' });
  const ext = [
    [0, 'Google Sign-In', 'verifies the ID token', COL.blue],
    [1, 'Email (SMTP)', 'password reset · verify email', COL.gold],
    [2, 'GitHub Actions', 'lint · tests · build → deploy', COL.mint],
  ];
  ext.forEach(([i, t, s, c]) => {
    const x = i * 570, w = 540;
    rect(g5, x, 660, w, 96, { fill: COL.field, rx: 16, stroke: c, sw: 2, dash: '10 8' });
    txt(g5, x + 26, 706, t, { size: 28, weight: 800, fill: c });
    txt(g5, x + 26, 738, s, { size: 21, fill: COL.muted, weight: 500 });
  });
  /* connectors from the services up into the boxes they touch */
  mk('path', { d: 'M270,660 L270,626', stroke: COL.blue, 'stroke-width': 3, 'stroke-dasharray': '6 6', fill: 'none', 'marker-end': 'url(#ah-b)' }, g5);
  mk('path', { d: 'M840,660 L840,626', stroke: COL.gold, 'stroke-width': 3, 'stroke-dasharray': '6 6', fill: 'none' }, g5);
  mk('path', { d: 'M1410,660 L1410,626', stroke: COL.mint, 'stroke-width': 3, 'stroke-dasharray': '6 6', fill: 'none' }, g5);
  return { req: ['#w-req', '#d-req'], res: ['#w-res', '#d-res'] };
}

/* =====================================================================
   2. DATABASE SCHEMA (ER view)  — fields from toones-backend/src/models
   '→ x' marks a reference. flags: u unique pair · g 2dsphere · t TTL
   ===================================================================== */
const SCHEMA = [
  /* row 1: the product */
  { n: 'users', step: 1, f: ['email  (unique)', 'username  (unique)', 'displayName', 'passwordHash', 'googleId', 'xp', 'emailVerified', 'passwordChangedAt', 'bio · look'], tag: 'who' },
  { n: 'sounds', step: 1, f: ['userId  → users', 'title · description', 'category · tags[]', 'location  (GeoJSON)', 'placeName', 'audio  → GridFS', 'photos[]  → GridFS', 'playCount', 'like · comment counts'], flag: 'g', tag: 'drops' },
  { n: 'likes', step: 1, f: ['userId  → users', 'soundId  → sounds'], flag: 'u', tag: 'one per pair' },
  { n: 'listens', step: 1, f: ['userId  → users', 'soundId  → sounds'], flag: 'u', tag: 'drives XP' },
  { n: 'comments', step: 1, f: ['soundId  → sounds', 'userId  → users', 'text'], tag: '' },
  /* row 2: social, games, system */
  { n: 'follows', step: 2, f: ['followerId  → users', 'followingId  → users'], flag: 'u', tag: 'friends' },
  { n: 'gamescores', step: 2, f: ['userId  → users', 'game · mode', 'score', 'daily · day  (UTC)'], flag: 'u', tag: 'one daily per game' },
  { n: 'gamechallenges', step: 2, f: ['fromId  → users', 'toId  → users', 'game · mode', 'seed  (same 5 rounds)', 'fromScore · toScore'], tag: 'duels' },
  { n: 'notifications', step: 2, f: ['userId  → users', 'actorId  → users', 'type  (like, comment…)', 'soundId  → sounds', 'dedupeKey', 'readAt'], flag: 't', tag: 'expire in 60 days' },
  { n: 'auth tokens', step: 2, f: ['userId  → users', 'tokenHash  (sha-256)', 'expiresAt'], flag: 't', tag: 'one-time links' },
];
function er(svg) {
  const W = 310, GAP = 32, ROW = 31;
  const heights = SCHEMA.map(s => 78 + s.f.length * ROW + 16);
  const r1 = Math.max(...heights.slice(0, 5)), r2 = Math.max(...heights.slice(5));
  svg.setAttribute('viewBox', `0 0 1678 ${r1 + r2 + 56}`);
  const steps = { 1: grp(svg, { 'data-step': 1 }), 2: grp(svg, { 'data-step': 2 }) };
  SCHEMA.forEach((s, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const x = col * (W + GAP), y = row ? r1 + 56 : 0, h = row ? r2 : r1;
    const g = grp(steps[s.step]);
    rect(g, x, y, W, h, { fill: 'rgba(24,33,58,.92)', rx: 20 });
    rect(g, x, y, W, 58, { fill: s.n === 'sounds' ? COL.terracotta : COL.field, rx: 20 });
    rect(g, x, y + 30, W, 28, { fill: s.n === 'sounds' ? COL.terracotta : COL.field, rx: 0, stroke: 'transparent', sw: 0 });
    txt(g, x + 20, y + 40, s.n, { size: 26, weight: 800, mono: true, fill: s.n === 'sounds' ? COL.cream : COL.accent });
    const badge = { g: ['2dsphere', COL.mint], u: ['unique', COL.blue], t: ['TTL', COL.gold] }[s.flag];
    if (badge) txt(g, x + W - 18, y + 40, badge[0], { size: 17, anchor: 'end', fill: badge[1], weight: 800, mono: true });
    s.f.forEach((f, j) => {
      const ref = f.includes('→');
      const [name, rest] = f.split('→');
      txt(g, x + 20, y + 100 + j * ROW, name.trim(), { size: 21, mono: true, weight: 500, fill: COL.ink });
      if (ref) txt(g, x + W - 18, y + 100 + j * ROW, '→ ' + rest.trim(), { size: 18, anchor: 'end', fill: COL.accent, weight: 700, mono: true });
    });
  });
}

/* =====================================================================
   3. PROJECT TIMELINE — commits per week, both repos (git history)
   Week 0 = 28 Sep 2026.  frontend + backend, summed.
   ===================================================================== */
const WEEKS = [
  /* commits, label shown under the bar (merged PRs / commits that week) */
  [13, 'Kick-off', 'Sep 28'],
  [5, '', 'Oct 5'],
  [0, '', 'Oct 12'],
  [12, 'Sign-in ↔ API', 'Oct 19'],
  [38, 'Unit tests + CI', 'Oct 26'],
  [39, 'AI tagging · reset · verify', 'Nov 2'],
  [1, '', 'Nov 9'],
  [17, 'Likes', 'Nov 16'],
  [9, 'Comments · sign-in wall', 'Nov 23'],
  [8, 'Full AudioSet', 'Nov 30'],
  [40, 'Games · bell · UI revamp', 'Dec 7'],
  [6, 'Hardening', 'Dec 14'],
];
function timeline(svg) {
  const W = 1680, H = 640, base = 500, maxV = 40, SC = 400;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const n = WEEKS.length, slot = W / n, bw = 74;
  mk('line', { x1: 0, y1: base, x2: W, y2: base, stroke: COL.hair, 'stroke-width': 2 }, svg);
  [10, 20, 30, 40].forEach(v => {
    const y = base - (v / maxV) * SC;
    mk('line', { x1: 0, y1: y, x2: W, y2: y, stroke: COL.hair, 'stroke-width': 1, 'stroke-dasharray': '4 10' }, svg);
    txt(svg, 4, y - 8, String(v), { size: 18, fill: COL.muted, weight: 500 });
  });
  WEEKS.forEach(([v, label, date], i) => {
    const cx = slot * i + slot / 2, h = (v / maxV) * SC;
    const g = grp(svg, { class: 'wk' });
    const bar = rect(g, cx - bw / 2, base - h, bw, Math.max(h, 3), { fill: v >= 30 ? COL.terracotta : COL.accent, rx: 12, stroke: 'transparent', sw: 0 });
    bar.setAttribute('data-h', h); bar.setAttribute('data-y', base);
    if (v) txt(g, cx, base - h - 12, String(v), { size: 24, weight: 800, anchor: 'middle', fill: COL.cream });
    txt(g, cx, base + 34, date, { size: 20, anchor: 'middle', fill: COL.muted, weight: 600 });
    if (label) {
      const words = label.split(' · ');
      words.forEach((w, k) => txt(g, cx, base + 66 + k * 26, w, { size: 19, anchor: 'middle', fill: COL.cream, weight: 600 }));
    }
  });
}

window.Diagrams = { arch, er, timeline };
const run = (sel, fn) => { const e = document.querySelector(sel); if (e) fn(e); };
run('#d-arch', arch);
run('#d-er', er);
run('#d-time', timeline);
})();

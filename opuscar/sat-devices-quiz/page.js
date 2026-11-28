// "Do you own…?" — LynxFlow Health Saturday short in Sketchnote (Lemo-Opuscar). 1080×1920, 24 fps.
// The engine (pen, marker, lettering, parts) is engine.part.js, copied from the library's Sketchnote demo.
// Every stroke is timed to the ElevenLabs take's word times (vo/take1_edit_words.json, film time, offset 0.15 s).

// ---------- cue times (film seconds, from the take) ----------
const CUE = {
  q1: 0.15, tick1: 1.5, q2: 2.3, tick2: 2.9, q3: 3.6, tick3: 3.95, q4: 4.6, tick4: 5.62,
  covered: 6.2, talk: 8.3, never: 10.81, more: 11.9, lynx: 14.6, timeline: 15.79, whole: 16.77,
  logo: 17.35, cta1: 18.33, cta2: 19.73, end: 21.0,
};
const DUR = 21.0;
const ROWS = [
  { y: 290, label: 'fitness tracker', q: CUE.q1, tick: CUE.tick1, draw: tracker },
  { y: 445, label: 'smart scale', q: CUE.q2, tick: CUE.tick2, draw: scaleIcon },
  { y: 600, label: 'watch', q: CUE.q3, tick: CUE.tick3, draw: watchIcon },
  { y: 755, label: 'BP cuff', q: CUE.q4, tick: CUE.tick4, draw: cuffIcon },
];
const DX = 270;          // device doodle column
const THREAD_X = 340;    // the yellow thread runs down here

// ---------- device doodles (pen + grey marker), each about 100 px ----------
function tracker(cx, cy, t0) {
  const strap = rrect(cx - 17, cy - 52, 34, 104, 14), face = rrect(cx - 30, cy - 22, 60, 44, 10);
  INK_(strap, { closed: true, w: 2.6, amp: 0.8 }, t0, 0.18); FILL(face, t0 + 0.16);
  MRK([face], { col: GRY, w: 12 }, t0 + 0.3, 0.12);
  INK_(face, { closed: true, w: 3, amp: 0.7 }, t0 + 0.16, 0.16);
  return INK_([[cx - 22, cy + 2], [cx - 9, cy + 2], [cx - 4, cy - 10], [cx + 3, cy + 12], [cx + 8, cy + 2], [cx + 22, cy + 2]], { w: 2.2, amp: 0.3, passes: 1 }, t0 + 0.34, 0.12);
}
function scaleIcon(cx, cy, t0) {
  const body = rrect(cx - 50, cy - 46, 100, 92, 18), disp = rrect(cx - 22, cy - 36, 44, 18, 4);
  FILL(body, t0); INK_(body, { closed: true, w: 3, amp: 0.9 }, t0, 0.2);
  dropShadow(body, 6, 7, t0 + 0.2, 0.08, { w: 10 });
  INK_(disp, { closed: true, w: 2.2, amp: 0.4, passes: 1 }, t0 + 0.2, 0.08);
  for (const s of [-1, 1]) { const f = ell(cx + s * 22, cy + 18, 12, 18, 0, TAU, 30); MRK([f], { col: GRY2, w: 8 }, t0 + 0.3, 0.06); INK_(f, { closed: true, w: 2, amp: 0.3, passes: 1 }, t0 + 0.26, 0.06); }
  return t0 + 0.4;
}
function watchIcon(cx, cy, t0) {
  const face = ell(cx, cy, 34, 34, 0, TAU, 60);
  INK_(rrect(cx - 18, cy - 56, 36, 26, 6), { closed: true, w: 2.4, amp: 0.5 }, t0, 0.08);
  INK_(rrect(cx - 18, cy + 30, 36, 26, 6), { closed: true, w: 2.4, amp: 0.5 }, t0 + 0.06, 0.08);
  FILL(face, t0 + 0.12); MRK([face, ell(cx - 6, cy - 6, 30, 30, 0, TAU, 50)], { col: GRY, w: 10 }, t0 + 0.3, 0.08);
  INK_(face, { closed: true, w: 3.2, amp: 0.7 }, t0 + 0.12, 0.16);
  INK_([[cx, cy - 20], [cx, cy], [cx + 14, cy + 8]], { w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.3, 0.08);
  return t0 + 0.4;
}
function cuffIcon(cx, cy, t0) {
  const cuff = rrect(cx - 52, cy - 26, 78, 52, 12);
  FILL(cuff, t0); MRK([cuff], { col: GRY, w: 12 }, t0 + 0.22, 0.1);
  INK_(cuff, { closed: true, w: 3, amp: 0.8 }, t0, 0.16);
  INK_(bez([cx + 26, cy], [cx + 50, cy], [cx + 40, cy + 40], [cx + 58, cy + 44]), { w: 2.4, amp: 0.4, passes: 1 }, t0 + 0.16, 0.1);
  INK_(ell(cx + 62, cy + 54, 11, 13, 0, TAU, 30), { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.24, 0.06);
  INK_(ell(cx + 40, cy - 40, 16, 16, 0, TAU, 30), { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.28, 0.06);
  return INK_([[cx + 40, cy - 40], [cx + 49, cy - 49]], { w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.32, 0.05);
}
function checkbox(x, y, t0) { const b = rrect(x - 30, y - 30, 60, 60, 9); FILL(b, t0); return INK_(b, { closed: true, w: 3, amp: 0.8 }, t0, 0.14); }
function tick(x, y, t0) {
  const p = [[x - 20, y + 2], [x - 4, y + 20], [x + 30, y - 32]];
  MST(p, { col: YEL, w: 16 }, t0, 0.1);
  return INK_(p, { w: 4, amp: 0.4, passes: 1 }, t0 + 0.02, 0.12);
}
function cross(x, y, s, t0) { MST([[x - s, y - s], [x + s, y + s]], { col: GRYD, w: 9 }, t0, 0.06); return MST([[x + s, y - s], [x - s, y + s]], { col: GRYD, w: 9 }, t0 + 0.05, 0.06); }

// ---------- the page ----------
let THREAD = null;
function buildPage() {
  // banner: the question
  ribbon(540, 130, 560, 92, 'Do you own...?', 60, 0.05, { d: 0.3, td: 0.45 });
  // the checklist, one row per question, ticked on each answer
  for (const R of ROWS) {
    checkbox(120, R.y, R.q + 0.02);
    R.draw(DX, R.y, R.q + 0.08);
    TXT(R.label, 380, R.y + 16, 50, { f: 'KB', align: 'left' }, R.q + 0.25, 0.55);
    tick(120, R.y, R.tick);
    TXT('yes!', 990, R.y + 14, 42, { f: 'KB', align: 'right', jit: 0.8 }, R.tick + 0.05, 0.25);
  }
  // "So you're covered... right?"
  INK_(bez([1010, 230], [1040, 300], [1040, 760], [1010, 830]), { w: 2.6, amp: 0.6, passes: 1 }, CUE.covered, 0.25);
  TXT('4 for 4... covered, right?', 540, 900, 46, { f: 'PH', align: 'center', col: INK2 }, CUE.covered + 0.15, 0.9);
  // "How often do they talk to each other?" — dashed arcs between the devices on the left margin, a "?" on each
  const arcs = [];
  for (let i = 0; i < 3; i++) {
    const a = ROWS[i].y + 50, b = ROWS[i + 1].y - 50, t0 = CUE.talk + i * 0.5;
    const pts = bez([200, a], [150, a + 20], [150, b - 20], [200, b]);
    INK_(pts, { w: 2.6, amp: 0.5, passes: 1, dash: [10, 9] }, t0, 0.35);
    TXT('?', 128, (a + b) / 2 + 14, 40, { f: 'KB', align: 'center' }, t0 + 0.3, 0.15);
    arcs.push([168, (a + b) / 2]);
  }
  // "Never." — a cross on every arc, NEVER lettered big
  arcs.forEach(([x, y], i) => cross(x + 22, y - 6, 16, CUE.never + i * 0.07));
  const nb = rrect(560, 950, 420, 128, 22); FILL(nb, CUE.never); dropShadow(nb, 9, 10, CUE.never + 0.3, 0.1);
  INK_(nb, { closed: true, w: 3.4, amp: 1.2 }, CUE.never, 0.18);
  TXT('NEVER.', 770, 1043, 104, { f: 'KB', align: 'center', jit: 0.6 }, CUE.never + 0.05, 0.34);
  // "More devices won't give you more answers."
  TXT('more devices', 260, 1180, 46, { f: 'PH', align: 'center' }, CUE.more + 0.1, 0.6);
  INK_([[490, 1162], [540, 1162]], { w: 3.4, amp: 0.3, passes: 1 }, CUE.more + 0.85, 0.06);
  INK_([[490, 1178], [540, 1178]], { w: 3.4, amp: 0.3, passes: 1 }, CUE.more + 0.9, 0.06);
  INK_([[530, 1150], [500, 1190]], { w: 3.4, amp: 0.3, passes: 1 }, CUE.more + 0.95, 0.06);
  TXT('more answers', 790, 1180, 46, { f: 'PH', align: 'center' }, CUE.more + 1.05, 0.6);
  // "LynxFlow puts them on one timeline": the one yellow thread, device to device, down into the timeline
  const pts = [];
  ROWS.forEach((R, i) => { if (i) pts.push(...bez([THREAD_X, ROWS[i - 1].y], [THREAD_X + 26, ROWS[i - 1].y + 50], [THREAD_X - 26, R.y - 50], [THREAD_X, R.y], 16).slice(1)); else pts.push([THREAD_X, R.y]); });
  pts.push(...bez([THREAD_X, ROWS[3].y], [THREAD_X - 120, 880], [180, 1140], [190, 1300], 30).slice(1));
  THREAD = { P: resample(pts, 4), t0: CUE.lynx, d: CUE.timeline - CUE.lynx };
  MST(pts, { col: YEL, w: 18, amp: 0.8 }, THREAD.t0, THREAD.d);
  ROWS.forEach((R, i) => bullet(THREAD_X, R.y, CUE.lynx + 0.05 + i * 0.28));
  // the timeline: a box, a hand-drawn line through the week, the days
  ribbon(540, 1262, 400, 62, 'ONE TIMELINE', 40, CUE.timeline - 0.05, { d: 0.26, td: 0.4 });
  const tb = rrect(110, 1300, 860, 160, 24); FILL(tb, CUE.timeline + 0.1);
  dropShadow(tb, 9, 10, CUE.timeline + 0.45, 0.1);
  INK_(tb, { closed: true, w: 3.2, amp: 1.2 }, CUE.timeline + 0.1, 0.35);
  const wave = []; for (let i = 0; i <= 60; i++) { const u = i / 60; wave.push([160 + 760 * u, 1385 - 22 * Math.sin(u * 9.5) - 14 * Math.sin(u * 3.1 + 1)]); }
  INK_(wave, { w: 3, amp: 0.5, passes: 1 }, CUE.timeline + 0.4, 0.55);
  'MTWTFSS'.split('').forEach((d, i) => TXT(d, 190 + i * 117, 1442, 28, { f: 'PH', align: 'center', col: INK2 }, CUE.timeline + 0.5 + i * 0.05, 0.1));
  [[3, 1376], [10, 1395], [17, 1380], [24, 1390]].forEach(([k, y], i) => bullet(160 + 760 * k / 27, y, CUE.timeline + 0.7 + i * 0.1));
  TXT('= the whole picture', 970, 1515, 42, { f: 'PH', align: 'right', col: INK2 }, CUE.whole, 0.6);
  // the LynxFlow label, taped onto the page
  addEl(CUE.logo, 0.2, 'fill', p => { if (!LOGO) return; const w = 430, h = LOGO.height * w / LOGO.width, x = 540 - w / 2, y = 1572; ctx.save(); ctx.globalAlpha = clamp(p * 1.6); ctx.fillStyle = PAPER; ctx.fillRect(x - 18, y - 14, w + 36, h + 28); ctx.drawImage(LOGO, x, y, w, h); ctx.restore(); }, 540);
  MRK([rrect(320, 1556, 70, 26, 2)], { col: rgba(PL.shd, 0.22), w: 10, ang: 0.2, edge: false }, CUE.logo + 0.15, 0.08);
  MRK([rrect(692, 1610, 70, 26, 2)], { col: rgba(PL.shd, 0.22), w: 10, ang: 0.2, edge: false }, CUE.logo + 0.2, 0.08);
  // the comment prompt
  TXT('How many do you own?', 540, 1720, 54, { f: 'KB', align: 'center' }, CUE.cta1 + 0.05, 0.7);
  TXT('Comment the number', 540, 1795, 50, { f: 'PH', align: 'center' }, CUE.cta2, 0.6);
  MST([[330, 1810], [750, 1806]], { col: YEL, w: 16 }, CUE.cta2 + 0.55, 0.2);
  inkArrow([[790, 1760], [820, 1790], [830, 1830]], { w: 3, amp: 0.4, passes: 1, head: 14 }, CUE.cta2 + 0.65, 0.2);
}

// ---------- camera ----------
const POSTER = [540, 1005, 0.95];
const CAM = [
  [0.0, 540, 380, 1.18], [1.9, 540, 400, 1.16],            // banner + first row
  [2.3, 540, 470, 1.14], [5.6, 540, 560, 1.14],            // pan down the list as rows are asked
  [6.2, 540, 600, 1.1], [8.1, 540, 610, 1.1],              // covered?
  [8.3, 540, 640, 1.12], [10.7, 540, 680, 1.14],           // the dashed arcs
  [10.81, 600, 820, 1.32, 'punch'], [11.7, 590, 840, 1.24], // NEVER: a punch-in
  [12.0, 540, 940, 1.15], [14.4, 540, 960, 1.16],          // more devices ≠ more answers
  ['follow', CUE.lynx, CUE.timeline, 1.12],                 // ride the yellow thread
  [16.0, 540, 1290, 1.18], [16.8, 540, 1320, 1.16],        // the timeline
  [18.0, ...POSTER], [21.0, 540, 1000, 0.97],               // pull back to the poster
];
const toScreen = (c, x, y) => [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2];
function keyCam(t) {
  const K = CAM.filter(k => k[0] !== 'follow');
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1];
  if (b[0] <= a[0]) return { x: b[1], y: b[2], z: b[3] };
  let u = clamp((t - a[0]) / (b[0] - a[0]));
  if (b[4] === 'punch') u = 1; else u = eio(u);
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)) };
}
function cam(t) {
  const base = keyCam(t), F = CAM.find(k => k[0] === 'follow');
  // punch on NEVER: decays from the punch key toward the next key
  const IN = 0.35, OUT = 0.6;
  if (!THREAD || t < F[1] - IN || t > F[2] + OUT) return base;
  const tc = Math.min(t, F[2]), p = clamp((tc - THREAD.t0) / THREAD.d), P = THREAD.P, i = Math.min(P.length - 1, Math.floor(p * (P.length - 1)));
  const tip = { x: 540, y: P[i][1] + 60, z: F[3] };
  const w = t <= F[2] ? eio(clamp((t - (F[1] - IN)) / IN)) : 1 - eio((t - F[2]) / OUT);
  return { x: lerp(base.x, tip.x, w), y: lerp(base.y, tip.y, w), z: Math.exp(lerp(Math.log(base.z), Math.log(tip.z), w)) };
}

// ---------- paper ----------
let GRAIN = null; const GX0 = -300, GY0 = -300, GS = 1.4;
function makeGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(1700 * GS); GRAIN.height = Math.round(2600 * GS);
  const g = GRAIN.getContext('2d'); SEED = 9;
  for (let i = 0; i < 70000; i++) { g.fillStyle = `rgba(90,80,60,${rr(0.015, 0.05)})`; g.fillRect(rr(0, GRAIN.width), rr(0, GRAIN.height), rr(0.8, 2.6), rr(0.8, 2.6)); }
}
function paper(c) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
  ctx.drawImage(GRAIN, GX0, GY0, GRAIN.width / GS, GRAIN.height / GS);
  const x0 = c.x - W / 2 / c.z, x1 = c.x + W / 2 / c.z, y0 = c.y - H / 2 / c.z, y1 = c.y + H / 2 / c.z;
  ctx.fillStyle = DOT; const st = 26;
  for (let y = Math.floor((y0 - 13) / st) * st + 13; y < y1 + st; y += st) for (let x = Math.floor((x0 - 13) / st) * st + 13; x < x1 + st; x += st) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, TAU); ctx.fill(); }
}

// ---------- subtitles: a paper slip with washi tape, one English line, above the platform UI ----------
let SUBS = [];
const QS = new URLSearchParams(location.search), NOSUB = !!QS.get('nosub');
function subtitles(t) {
  if (NOSUB) return;
  const L = SUBS.find(l => t >= l.c0 && t < l.c1); if (!L) return;
  const a = clamp(Math.min((t - L.c0) / 0.2, (L.c1 - t) / 0.2)), rise = (1 - eo(clamp((t - L.c0) / 0.3))) * 6;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  ctx.font = '52px PH';
  const rows = ['']; for (const w of L.en.split(' ')) { const tr = rows.at(-1) ? rows.at(-1) + ' ' + w : w; if (ctx.measureText(tr).width > 940 && rows.at(-1)) rows.push(w); else rows[rows.length - 1] = tr; }
  const we = Math.max(...rows.map(r => ctx.measureText(r).width));
  const cw = Math.min(W - 40, we + 70), ch = 30 + rows.length * 60, x0 = W / 2 - cw / 2, y0 = 1545 + rise - (rows.length - 1) * 60;
  ctx.fillStyle = 'rgba(80,80,92,0.12)'; ctx.fill(pathOf(rrect(x0 + 4, y0 + 5, cw, ch, 10)));
  ctx.fillStyle = PAPER; ctx.globalAlpha = a * 0.96; ctx.fill(pathOf(rrect(x0, y0, cw, ch, 10)));
  ctx.globalAlpha = a; ctx.save(); ctx.translate(x0 + 30, y0 + 2); ctx.rotate(-0.16); ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = rgba(PL.shd, 0.22); ctx.fillRect(-34, -11, 68, 22); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK; ctx.font = '52px PH'; rows.forEach((r, k) => ctx.fillText(r, W / 2, y0 + 62 + k * 60));
  ctx.restore();
}
window.TEXTS = t => {
  const c = cam(t), out = [];
  PAGE_TEXTS.forEach(({ T, t0 }, i) => {
    if (t < t0) return;
    const x0 = T.x + T.chars[0].ox, x1 = x0 + T.tot, y0 = T.y - T.size * 0.85, y1 = T.y + T.size * 0.3;
    const [a0, b0] = toScreen(c, x0, y0), [a1, b1] = toScreen(c, x1, y1);
    out.push({ id: 'p' + i, text: T.s, x0: a0, y0: b0, x1: a1, y1: b1 });
  });
  return out;
};

// ---------- render ----------
let LOGO = null;
window.DUR = DUR;
window.render = function (t) {
  const f = Math.round(t * FPS); BOIL = Math.floor(f / 2) % 3;
  const c = cam(t);
  paper(c);
  for (const e of EL) { if (t < e.t0) continue; SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); }
  subtitles(t);
};
async function boot() {
  GLY = await (await fetch('glyphs.json')).json();
  const lines = await (await fetch('lines.json')).json(), tm = await (await fetch('vo/timing.json')).json();
  // one slip per spoken line; the last line (the CTA) is written on the page itself, so it gets no slip
  SUBS = lines.slice(0, -1).map((L, i) => ({ en: L.text, c0: tm[L.id].t - 0.05, c1: Math.min(tm[L.id].t + tm[L.id].d + 0.5, tm[lines[i + 1].id].t - 0.08) }));
  window.SUBS = SUBS.map(s => ({ t0: s.c0, t1: s.c1, text: s.en }));
  LOGO = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'img/lynxflow-wordmark.png'; });
  await Promise.all(['KB', 'PH'].map(f => document.fonts.load(`40px ${f}`, 'Ag')));
  makeGrain();
  buildPage();
  window.EV = EL.filter(e => e.kind !== 'fill').map(e => { const c = cam(e.t0 + e.d / 2), x = toScreen(c, e.wx, 0)[0]; return { t: +e.t0.toFixed(4), type: e.kind, d: +e.d.toFixed(4), pan: +clamp((x / W) * 2 - 1, -1, 1).toFixed(3) }; });
  for (const [k, v] of Object.entries(CUE)) window.EV.push({ t: v, type: 'cue', name: k });
  window.render(0);
  window.READY = true;
}
boot();

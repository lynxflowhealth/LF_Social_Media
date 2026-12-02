// "Your memory is not a medical record" — LynxFlow Health midday advocacy 4, Sketchnote (Lemo-Opuscar). 1080×1920, 24 fps.
// The engine (pen, marker, lettering, parts) is engine.part.js, copied from the library's Sketchnote demo via sat-devices-quiz.
// Every stroke is timed to the ElevenLabs take's word times (vo/words.json, film time). Example rows in the timeline are illustrative.

const CUE = {
  hook: 0.15, record: 1.9, tue: 3.05, q: 4.5, months: 5.81, visit: 8.5, keep: 9.83, tl: 10.6,
  date: 12.3, noticed: 13.45, number: 14.45, changed: 16.6, med: 17.7, sleep: 18.95, stress: 19.85,
  order: 21.45, back: 23.23, tlis: 25.15, end: 28.6,
};
const DUR = 28.6;

function cloud(cx, cy, rx, ry, t0) {
  const pts = []; const n = 9;
  for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = (a0 + a1) / 2;
    const p0 = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry], p1 = [cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry], pm = [cx + Math.cos(am) * rx * 1.28, cy + Math.sin(am) * ry * 1.28];
    pts.push(...bez(p0, [lerp(p0[0], pm[0], .8), lerp(p0[1], pm[1], .8)], [lerp(p1[0], pm[0], .8), lerp(p1[1], pm[1], .8)], p1, 14).slice(i ? 1 : 0)); }
  FILL(pts, t0); dropShadow(pts, 8, 9, t0 + .35, .1);
  INK_(pts, { closed: true, w: 3.2, amp: 1.2 }, t0, .4);
  INK_(ell(cx - rx * .55, cy + ry * 1.45, 18, 14, 0, TAU, 24), { closed: true, w: 2.6, amp: .4, passes: 1 }, t0 + .35, .06);
  return INK_(ell(cx - rx * .75, cy + ry * 1.8, 10, 8, 0, TAU, 20), { closed: true, w: 2.4, amp: .3, passes: 1 }, t0 + .4, .05);
}
function clockIcon(cx, cy, r, t0) {
  const f = ell(cx, cy, r, r, 0, TAU, 50); FILL(f, t0); MRK([f], { col: GRY, w: 10 }, t0 + .18, .08);
  INK_(f, { closed: true, w: 3, amp: .6 }, t0, .16);
  return INK_([[cx, cy - r * .6], [cx, cy], [cx + r * .45, cy + r * .2]], { w: 3, amp: .3, passes: 1 }, t0 + .16, .08);
}
function scribble(x0, y0, w, h, t0, d) {   // three months of half-remembered symptoms: a tangle
  SEED = 77; const p = []; for (let i = 0; i < 46; i++) p.push([x0 + rr(0, w), y0 + rr(0, h)]);
  return INK_(bez(p[0], p[1], p[2], p[3], 6).concat(...[...Array(14)].map((_, k) => bez(p[3 * k + 3], p[3 * k + 4], p[3 * k + 5], p[3 * k + 6], 8))), { w: 2.2, amp: .8, passes: 1, col: INK2 }, t0, d);
}

function buildPage() {
  // 1 · the hook: a ribbon, the claim, a strike through "memory" happens only at the end
  ribbon(540, 130, 520, 92, 'Your memory', 64, CUE.hook, { d: .3, td: .4 });
  TXT('is not a medical record.', 540, 262, 66, { f: 'KB', align: 'center' }, CUE.hook + .75, .95);
  MST([[180, 282], [900, 278]], { col: YEL, w: 16 }, CUE.record + .1, .3);
  // 2 · last Tuesday? a thought cloud
  cloud(540, 520, 250, 105, CUE.tue);
  TXT('what did I eat', 540, 505, 44, { f: 'PH', align: 'center' }, CUE.tue + .35, .55);
  TXT('last Tuesday?', 540, 560, 44, { f: 'PH', align: 'center' }, CUE.tue + .9, .5);
  ['?', '?', '?'].forEach((q, i) => TXT(q, [240, 840, 870][i], [430, 440, 600][i], 70, { f: 'KB', align: 'center' }, CUE.q + i * .18, .15));
  // 3 · three months of symptoms → one short visit: a tangle funnelling into a small box with a clock
  TXT('3 months of symptoms', 300, 770, 40, { f: 'KB', align: 'center' }, CUE.months + .6, .6);
  scribble(110, 800, 380, 200, CUE.months + .8, 1.3);
  fatArrow(520, 900, 660, CUE.visit - .6, { d: .25 });
  box(690, 820, 280, 170, CUE.visit - .2, .3);
  clockIcon(760, 905, 38, CUE.visit + .05);
  TXT('1 short', 880, 892, 38, { f: 'PH', align: 'center' }, CUE.visit + .15, .3);
  TXT('visit', 880, 938, 38, { f: 'PH', align: 'center' }, CUE.visit + .4, .2);
  // 4 · keep a simple health timeline: a ribbon, then a table written column by column on the voice
  ribbon(540, 1120, 600, 86, 'HEALTH TIMELINE', 54, CUE.keep + .4, { d: .3, td: .45 });
  const tb = rrect(70, 1190, 940, 560, 24); FILL(tb, CUE.date - .3); dropShadow(tb, 9, 10, CUE.date, .1);
  INK_(tb, { closed: true, w: 3.2, amp: 1.2 }, CUE.date - .3, .35);
  const COLS = [[100, 'date', CUE.date], [270, 'what I noticed', CUE.noticed], [610, 'number', CUE.number], [790, 'what changed', CUE.changed]];
  COLS.forEach(([x, h, t0]) => TXT(h, x, 1252, 36, { f: 'KB', align: 'left' }, t0, .4));
  INK_([[90, 1278], [990, 1274]], { w: 2.6, amp: .5, passes: 1 }, CUE.date + .2, .3);
  const ROWS = [
    ['Mar 3', 'dizzy standing', '104/66', 'new med', CUE.med],
    ['Mar 9', 'woke at 3 am', 'pulse 88', 'poor sleep', CUE.sleep],
    ['Mar 14', 'headache', '138/88', 'stressful wk', CUE.stress],
  ];
  ROWS.forEach(([d, n, v, ch, tc], i) => {
    const y = 1360 + i * 120;
    TXT(d, 100, y, 34, { f: 'PH', align: 'left' }, CUE.date + .5 + i * .2, .3);
    TXT(n, 270, y, 34, { f: 'PH', align: 'left' }, CUE.noticed + .35 + i * .2, .45);
    TXT(v, 610, y, 34, { f: 'PH', align: 'left' }, CUE.number + .35 + i * .2, .35);
    MRK([rrect(780, y - 36, 205, 50, 10)], { col: YEL, w: 20 }, tc - .05, .2);
    TXT(ch, 790, y, 34, { f: 'PH', align: 'left' }, tc, .35);
    if (i < 2) INK_([[90, y + 46], [990, y + 44]], { w: 1.6, amp: .3, passes: 1, col: INK2, dash: [8, 8] }, CUE.date + .6 + i * .2, .25);
  });
  TXT('example entries', 960, 1730, 28, { f: 'PH', align: 'right', col: INK2 }, CUE.date + 1.0, .3);
  // short notes, in order: a yellow arrow down the date column
  MST([[150, 1310], [150, 1640]], { col: YEL, w: 18 }, CUE.order, .45);
  arrowHead(150, 1650, Math.PI / 2, 22, { w: 3.4 }, CUE.order + .45);
  TXT('in order', 220, 1700, 40, { f: 'KB', align: 'left' }, CUE.order + .3, .4);
  // 5 · the hook again: memory is not a medical record. A timeline is. (+ the wordmark)
  TXT('Your memory is not a medical record.', 540, 1880, 46, { f: 'KB', align: 'center' }, CUE.back + .05, 1.2);
  TXT('A timeline is.', 540, 1990, 84, { f: 'KB', align: 'center' }, CUE.tlis, .6);
  MST([[300, 2010], [790, 2006]], { col: YEL, w: 18 }, CUE.tlis + .6, .25);
  addEl(CUE.tlis + .9, .2, 'fill', p => { if (!LOGO) return; const w = 430, h = LOGO.height * w / LOGO.width, x = 540 - w / 2, y = 2075; ctx.save(); ctx.globalAlpha = clamp(p * 1.6); ctx.fillStyle = PAPER; ctx.fillRect(x - 18, y - 14, w + 36, h + 28); ctx.drawImage(LOGO, x, y, w, h); ctx.restore(); }, 540);
}

const CAM = [
  [0.0, 540, 420, 1.12], [2.9, 540, 440, 1.12],
  [3.05, 540, 520, 1.08], [5.6, 540, 560, 1.08],
  [5.81, 540, 760, 1.04], [9.6, 540, 790, 1.04],
  [9.83, 540, 1260, .98], [12.1, 540, 1290, .98],
  [12.3, 540, 1440, 1.0], [21.3, 540, 1460, 1.0],
  [21.45, 540, 1500, 1.0], [23.0, 540, 1510, 1.0],
  [23.23, 540, 1640, .98], [DUR, 540, 1660, .97],
];
const toScreen = (c, x, y) => [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2];
function cam(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1], u = eio(clamp((t - a[0]) / (b[0] - a[0] || 1)));
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)) };
}

let GRAIN = null; const GX0 = -300, GY0 = -300, GS = 1.4;
function makeGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(1700 * GS); GRAIN.height = Math.round(2800 * GS);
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
window.TEXTS = t => [];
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
  SUBS = lines.map((L, i) => ({ en: L.text, c0: tm[L.id].t - 0.05, c1: i + 1 < lines.length ? Math.min(tm[L.id].t + tm[L.id].d + 0.5, tm[lines[i + 1].id].t - 0.08) : tm[L.id].t + tm[L.id].d + 0.6 }));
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

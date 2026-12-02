// "Three questions before you leave" (LynxFlow midday advocacy 7), style Blueprint, Canvas 2D, vertical 1080x1920. Built from opuscar/eve5-pulse-ox.
// One cyanotype sheet: FIG. 1 the way out (the distance to the door dimensioned as "3 questions"), FIG. 2 the three questions,
// FIG. 3 repeat it back, then the title block with the LynxFlow wordmark. Blue and white only, plus one warm element: the lit EXIT sign
// and the ticks that answer it.
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
const LINE = '#E7F0F9', SW = 1100, SH = 2500;
const HAND = s => `${s}px Arch`, TECH = (s, b) => `${b ? 'bold ' : ''}${s}px B612`;

// ───────── voice
let WORDS = [], LINES = {};
const SAY = { l1: 'Before you leave the doctor’s office, ask three questions.', l2: 'One: what’s my next step?', l3: 'Two: what should I watch for at home?', l4: 'Three: when should I call you, and how?', l5: 'Then repeat back what you heard, in your own words, so nothing gets lost on the drive home.', l6: 'Next step. What to watch. When to call.', l7: 'Before you leave, ask three questions.' };
const DUR = 25.2; window.DUR = DUR;
// ───────── the sheet (procedural cyanotype, baked once at half resolution)
function bakeSheet() {
  const S = .5, w = SW * S, h = SH * S, o = new OffscreenCanvas(w, h), x = o.getContext('2d'), img = x.createImageData(w, h);
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lat = (n) => { const a = new Float32Array((n + 1) * (n + 1)); for (let i = 0; i < a.length; i++) a[i] = R(); return a; };
  const L = [[lat(8), 8, .5], [lat(24), 24, .3], [lat(90), 90, .2]];
  const vn = (a, n, u, v) => { const X = u * n, Y = v * n, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, s = f * f * (3 - 2 * f), r = g * g * (3 - 2 * g), A = (p, q) => a[Math.min(n, q) * (n + 1) + Math.min(n, p)]; return lerp(lerp(A(i, j), A(i + 1, j), s), lerp(A(i, j + 1), A(i + 1, j + 1), s), r); };
  const c0 = [24, 51, 107], c1 = [42, 88, 166];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w, v = j / h; let n = 0; for (const [a, k, wt] of L) n += vn(a, k, u, v * (SH / SW)) * wt;
    const streak = .06 * Math.sin(v * 90 + Math.sin(u * 7) * 3), edge = Math.min(u, 1 - u, v * SH / SW, (1 - v) * SH / SW), bleach = Math.max(0, 1 - edge / .025) * .35;
    let m = clamp(n * .9 + streak + .05); const q = 4 * (j * w + i);
    for (let k = 0; k < 3; k++) img.data[q + k] = lerp(c0[k], c1[k], m) + bleach * (200 - c0[k]) + (R() - .5) * 6;
    img.data[q + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  x.strokeStyle = 'rgba(231,240,249,.05)'; x.lineWidth = 1; for (let k = 0; k < 900; k++) { const a = R() * w, b = R() * h, an = R() * 6.28, l = 4 + R() * 10; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(an) * l, b + Math.sin(an) * l); x.stroke(); }
  for (const [xx, yy, vert] of [[w * .52, 0, 1], [0, h * .47, 0]]) {   // two fold creases
    x.fillStyle = 'rgba(231,240,249,.07)'; vert ? x.fillRect(xx, 0, 1.5, h) : x.fillRect(0, yy, w, 1.5);
    x.fillStyle = 'rgba(0,10,30,.12)'; vert ? x.fillRect(xx + 1.5, 0, 2, h) : x.fillRect(0, yy + 1.5, w, 2);
  }
  return o;
}

// ───────── drafting primitives (world units; widths scale as zoom^0.65 on screen)
let CAM = { cx: 0, cy: 0, s: 1 }, T_ = 0, NIB = [];
const PENS = [];
const lw = w => w * Math.pow(CAM.s, .65) / CAM.s;
const circ = (x, y, r, n = 64, a0 = 0, a1 = 6.2832) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const rrect = (x0, y0, x1, y1, r) => [...circ(x1 - r, y0 + r, r, 8, -Math.PI / 2, 0), ...circ(x1 - r, y1 - r, r, 8, 0, Math.PI / 2), ...circ(x0 + r, y1 - r, r, 8, Math.PI / 2, Math.PI), ...circ(x0 + r, y0 + r, r, 8, Math.PI, 1.5 * Math.PI), [x1 - r, y0]];
const DASH = { centre: [28, 6, 4, 6], hidden: [10, 7], phantom: [30, 6, 5, 6, 5, 6] };
function P(pts, t0, d, o = {}) {   // a polyline drawn on by arc length
  if (o.ev !== false) PENS.push({ t: t0, d, len: pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0), w: o.w || 2 });
  return { kind: 'P', pts, t0, d, o };
}
function drawP(e) {
  const u = e.d > 0 ? seg(T_, e.t0, e.t0 + e.d) : (T_ >= e.t0 ? 1 : 0); if (u <= 0) return;
  const { pts, o } = e; let tot = 0; const L = [0]; for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot); }
  const end = tot * u; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); let head = pts[0];
  for (let i = 1; i < pts.length; i++) { if (L[i] <= end) { c.lineTo(pts[i][0], pts[i][1]); head = pts[i]; } else { const f = (end - L[i - 1]) / (L[i] - L[i - 1]); head = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; c.lineTo(head[0], head[1]); break; } }
  c.strokeStyle = o.col || LINE; c.globalAlpha = o.a ?? .95; c.lineWidth = lw(o.w || 2); c.lineCap = 'round'; c.lineJoin = 'round';
  c.setLineDash(o.dash ? DASH[o.dash].map(v => v * Math.pow(CAM.s, .65) / CAM.s * 1.4) : []); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  if (u < 1) NIB.push(head);
}
function TX(txt, x, y, size, t0, d, o = {}) { PENS.push({ t: t0, d, len: txt.length * size * .5, w: 1, write: 1 }); return { kind: 'T', txt, x, y, size, t0, d, o }; }
function drawT(e) {
  const u = seg(T_, e.t0, e.t0 + e.d); if (u <= 0) return;
  c.save(); c.font = e.o.font || HAND(e.size); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const w = c.measureText(e.txt).width, X = e.o.align === 'center' ? e.x - w / 2 : e.o.align === 'right' ? e.x - w : e.x;
  c.beginPath(); c.rect(X - 4, e.y - e.size * 1.2, (w + 8) * u, e.size * 1.6); c.clip(); c.fillStyle = e.o.col || LINE; c.globalAlpha = e.o.a ?? .95; c.fillText(e.txt, X, e.y); c.restore();
  if (u < 1) NIB.push([X + w * u, e.y - e.size * .3]);
}
function HATCH(poly, t0, d, sp = 12) { return { kind: 'H', poly, t0, d, sp }; }
function drawH(e) {
  const u = seg(T_, e.t0, e.t0 + e.d); if (u <= 0) return;
  const xs = e.poly.map(p => p[0]), ys = e.poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  c.save(); c.beginPath(); e.poly.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
  c.strokeStyle = LINE; c.globalAlpha = .55; c.lineWidth = lw(1);
  const span = (x1 - x0) + (y1 - y0); for (let k = -(y1 - y0); k < (x1 - x0) * u + 0; k += e.sp) { c.beginPath(); c.moveTo(x0 + k, y1); c.lineTo(x0 + k + (y1 - y0), y0); c.stroke(); }
  c.restore();
}
function BALLOON(n, x, y, tx, ty, t0) { return [P([[x, y], [tx, ty]], t0, .15, { w: 1.2 }), P(circ(tx, ty, 26, 40), t0 + .12, .2, { w: 1.6 }), TX(String(n), tx, ty + 10, 30, t0 + .3, .1, { align: 'center', font: TECH(28, 1) })]; }
// ───────── the drawing, in drafting order, timed to the voice
const D = [];
const add = (...a) => a.flat().forEach(e => D.push(e));
const arrow = (x0, y0, x1, y1, t0, d, o = {}) => { const a = Math.atan2(y1 - y0, x1 - x0); return [P([[x0, y0], [x1, y1]], t0, d, o), P([[x1 - 24 * Math.cos(a - .35), y1 - 24 * Math.sin(a - .35)], [x1, y1], [x1 - 24 * Math.cos(a + .35), y1 - 24 * Math.sin(a + .35)]], t0 + d, .1, { w: o.w })]; };
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
add(P(box(30, 30, SW - 30, SH - 30), -1, 0, { w: 3, ev: false }), P(box(46, 46, SW - 46, SH - 46), -1, 0, { w: 1, ev: false }));
// the hook: the sheet header, the door, and the distance to it, dimensioned as "3 questions"
add(TX('BEFORE YOU LEAVE', 90, 170, 86, .1, .9), TX('ask three questions', 92, 240, 46, 1.6, .7), P([[90, 265], [1010, 265]], 1.9, .3, { w: 1.5 }));
const DR = { x0: 780, y0: 360, x1: 1000, y1: 760 };
add(TX('FIG. 1 · THE WAY OUT', 90, 330, 30, .4, .4, { font: TECH(28, 1) }));
add(P(box(DR.x0, DR.y0, DR.x1, DR.y1), .5, .6, { w: 3.2 }), P(box(DR.x0 + 24, DR.y0 + 24, DR.x1 - 24, DR.y1), .9, .5, { w: 1.6 }));
add(P(circ(DR.x0 + 52, 570, 10, 20), 1.2, .15, { w: 2 }), P(circ(DR.x0 + 24, DR.y1, 196, 24, -Math.PI / 2, -Math.PI).map(p => p), 1.3, .5, { w: 1, dash: 'hidden' }));
add(P(rrect(830, 300, 950, 345, 6), .9, .3, { w: 2 }), TX('EXIT', 890, 335, 30, 1.1, .2, { align: 'center', font: TECH(30, 1) }));
add(P([[200, 760], [1060, 760]], .4, .4, { w: 1.6 }));     // the floor line
const DIM = 700;
add(P([[180, DIM - 30], [180, DIM + 30]], 2.0, .1, { w: 1.2 }), P([[DR.x0 - 20, DIM - 30], [DR.x0 - 20, DIM + 30]], 2.0, .1, { w: 1.2 }), arrow(470, DIM, 190, DIM, 2.1, .25, { w: 1.6 }), arrow(490, DIM, DR.x0 - 30, DIM, 2.1, .25, { w: 1.6 }));
add(TX('3 QUESTIONS', 480, DIM - 22, 34, 2.35, .4, { align: 'center', font: TECH(34, 1) }));
add(P(circ(240, 600, 30, 30), 2.5, .25, { w: 2.2 }), P([[240, 630], [240, 700 - 6]], 2.7, .15, { w: 2.2 }));  // you, a stick figure at the near end
// FIG. 2 · the three questions, a row each: check box, number, the question, a symbol
const ROWS = [
  { y: 860, q: 'What’s my next step?', tq: 4.3, ti: 5.1, tk: 18.13 },
  { y: 1070, q: 'What should I watch for at home?', tq: 6.5, ti: 7.6, tk: 19.05 },
  { y: 1280, q: 'When should I call you, and how?', tq: 9.3, ti: 10.5, tk: 20.33 },
];
add(TX('FIG. 2 · ASK', 90, 830, 30, 2.6, .3, { font: TECH(28, 1) }));
ROWS.forEach((r, i) => {
  add(P(box(70, r.y + 20, 1030, r.y + 190), 2.7 + i * .2, .45, { w: 2.4 }), P(rrect(100, r.y + 70, 160, r.y + 130, 6), 2.9 + i * .2, .2, { w: 2.4 }));
  add(TX('Q' + (i + 1), 190, r.y + 70, 26, 3.0 + i * .2, .15, { font: TECH(26, 1) }));
  add(TX(r.q, 190, r.y + 140, 42, r.tq, 1.1));
  add(P([[100, r.y + 100], [122, r.y + 124], [168, r.y + 62]], r.tk, .25, { w: 4, col: '#FF6A5C' }));   // the tick, the one warm line
});
// symbols: a footprint path (next step), a house with an eye (watch at home), a phone and a clock (when / how to call)
const SX = 950, sy = y => y + 105;
add(arrow(SX - 70, sy(860) + 30, SX - 10, sy(860) - 10, ROWS[0].ti, .3, { w: 2.2 }), P(circ(SX + 30, sy(860) - 30, 22, 24), ROWS[0].ti + .3, .2, { w: 2.2 }));
add(P([[SX - 60, sy(1070) + 40], [SX - 60, sy(1070) - 10], [SX, sy(1070) - 60], [SX + 60, sy(1070) - 10], [SX + 60, sy(1070) + 40], [SX - 60, sy(1070) + 40]], ROWS[1].ti, .45, { w: 2.2 }));
add(P([...circ(SX, sy(1070) + 10, 26, 16, Math.PI, 2 * Math.PI), ...circ(SX, sy(1070) - 30, 26, 16, Math.PI * .25, Math.PI * .75)], ROWS[1].ti + .4, .25, { w: 1.8 }), P(circ(SX, sy(1070) + 2, 7, 12), ROWS[1].ti + .6, .1, { w: 2 }));
add(P(rrect(SX - 80, sy(1280) - 50, SX - 30, sy(1280) + 50, 8), ROWS[2].ti, .3, { w: 2.2 }), P(circ(SX + 35, sy(1280), 40, 36), ROWS[2].ti + .6, .3, { w: 2.2 }), P([[SX + 35, sy(1280) - 26], [SX + 35, sy(1280)], [SX + 55, sy(1280) + 12]], ROWS[2].ti + .9, .15, { w: 2.2 }));
// FIG. 3 · repeat it back: what you heard -> in your own words; then the drive home, nothing lost
const F3 = 1560;
add(TX('FIG. 3 · REPEAT IT BACK', 90, F3, 30, 12.5, .4, { font: TECH(28, 1) }), P([[90, F3 + 16], [620, F3 + 16]], 12.8, .2, { w: 1 }));
const bubble = (x0, y0, x1, y1, tailx, dir) => [...box(x0, y0, x1, y1).slice(0, 3), [tailx + 40 * dir, y1], [tailx, y1 + 50], [tailx, y1], [x0, y1], [x0, y0]];
add(P(bubble(80, F3 + 60, 480, F3 + 260, 160, -1), 12.8, .6, { w: 2.6 }), TX('what you heard', 100, F3 + 320, 28, 13.3, .4, { a: .8 }));
for (let k = 0; k < 3; k++) add(P([[120, F3 + 110 + k * 50], [440 - k * 40, F3 + 110 + k * 50]], 13.0 + k * .15, .2, { w: 1.6 }));
add(P(bubble(620, F3 + 60, 1020, F3 + 260, 940, 1), 13.6, .6, { w: 2.6 }));
add(TX('next step', 650, F3 + 125, 36, 14.0, .4), TX('what to watch', 650, F3 + 180, 36, 14.4, .4), TX('when to call', 650, F3 + 235, 36, 14.8, .4));
add(arrow(490, F3 + 130, 610, F3 + 130, 13.4, .3, { w: 2.4 }), TX('in your own words', 820, F3 + 320, 30, 15.2, .5, { align: 'center' }));
const RD = F3 + 470;
add(P([[90, RD], [820, RD]], 16.2, .6, { w: 1.6, dash: 'hidden' }), P([[860, RD + 20], [860, RD - 40], [920, RD - 90], [980, RD - 40], [980, RD + 20], [860, RD + 20]], 16.7, .4, { w: 2.2 }));
add(P(rrect(130, RD - 50, 240, RD - 10, 10), 16.3, .3, { w: 2 }), P(circ(155, RD - 6, 10, 16), 16.5, .1, { w: 2 }), P(circ(215, RD - 6, 10, 16), 16.5, .1, { w: 2 }));
add(TX('the drive home: nothing lost', 90, RD + 60, 30, 16.8, .5));
// title block, with the LynxFlow wordmark
const TB = { x0: 70, y0: 2250, x1: 1030, y1: 2430 };
add(P(box(TB.x0, TB.y0, TB.x1, TB.y1), 20.8, .5, { w: 2.6 }), P([[560, TB.y0], [560, TB.y1]], 21.1, .15, { w: 1.2 }), P([[560, 2340], [TB.x1, 2340]], 21.2, .15, { w: 1.2 }));
add(TX('TITLE', 575, 2278, 18, 21.3, .1, { font: TECH(18) }), TX('3 QUESTIONS, BEFORE YOU LEAVE', 575, 2318, 24, 21.4, .4, { font: TECH(24, 1) }));
add(TX('STATUS', 575, 2368, 18, 21.6, .1, { font: TECH(18) }), TX('GENERAL EDUCATION', 575, 2408, 24, 21.7, .3, { font: TECH(24, 1) }));
const LOGO_T = 21.9;
add(P([[90, 2405], [940, 2405]], 22.2, .5, { w: 3, col: '#FF6A5C' }));

// ───────── camera
const SHOTS = [
  [0, [[0, 550, 930, 1.0], [4.0, 550, 930, 1.02]], 1740],
  [4.0, [[4.0, 550, 1040, 1.05], [12.3, 550, 1110, 1.08]], 1740],
  [12.3, [[12.3, 550, 1560, 1.04], [17.9, 550, 1590, 1.07]], 1740],
  [17.9, [[17.9, 550, 1090, 1.05], [21.3, 550, 1100, 1.07]], 1740],
  [21.3, [[21.3, 550, 1250, .76], [DUR, 550, 1250, .74]], 1460],
];
function cam(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; const K_ = SHOTS[i][1]; let k = 0; while (k + 1 < K_.length - 1 && t > K_[k + 1][0]) k++; const a = K_[k], b = K_[Math.min(K_.length - 1, k + 1)], u = b[0] > a[0] ? eio(seg(t, a[0], b[0])) : 1; return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i, subY: SHOTS[i][2] }; }

let SHEET = null, LOGO = null;
function frame(t) {
  T_ = t; NIB = []; CAM = cam(t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0D1116'; c.fillRect(0, 0, W, H);
  const s = CAM.s * K; c.setTransform(s, 0, 0, s, W / 2 - CAM.cx * s, H / 2 - CAM.cy * s);
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40 * s; c.shadowOffsetY = 12 * s; c.fillStyle = '#1d3f80'; c.fillRect(0, 0, SW, SH); c.restore();
  c.imageSmoothingQuality = 'high'; c.drawImage(SHEET, 0, 0, SW, SH);
  // the one real thing: the EXIT sign is lit (from the first second)
  const glow = seg(t, 1.0, 1.4) * (.9 + .1 * Math.sin(t * 5));
  if (glow > 0) { const g = c.createRadialGradient(890, 322, 4, 890, 340, 220); g.addColorStop(0, `rgba(255,80,70,${.7 * glow})`); g.addColorStop(.3, `rgba(255,60,60,${.25 * glow})`); g.addColorStop(1, 'rgba(255,50,50,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(660, 120, 460, 440); c.restore(); }
  c.save(); c.shadowColor = 'rgba(231,240,249,.5)'; c.shadowBlur = 1.5 * s;
  for (const e of D) e.kind === 'P' ? drawP(e) : e.kind === 'T' ? drawT(e) : drawH(e);
  c.restore();
  const lg = seg(t, LOGO_T, LOGO_T + .5); if (lg > 0 && LOGO) { const w = 400, h = w * LOGO.height / LOGO.width; c.save(); c.globalAlpha = lg; c.fillStyle = '#f4f1ea'; c.fillRect(100, 2290, w + 30, h + 24); c.drawImage(LOGO, 115, 2302, w, h); c.restore(); }
  for (const [x, y] of NIB) { const g = c.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, 'rgba(240,248,255,.95)'); g.addColorStop(.3, 'rgba(200,225,255,.35)'); g.addColorStop(1, 'rgba(200,225,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  const vg = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  note(t);
}
// ───────── subtitles as drawing notes: a translucent box with double rules, a NOTE / n cell, lettered on
function note(t) {
  const ids = Object.keys(LINES), i = ids.findIndex(k => t >= LINES[k].t - .05 && t < Math.max(LINES[k].t + LINES[k].d + .6, LINES[k].t + 1.8) && !(ids[ids.indexOf(k) + 1] && t >= LINES[ids[ids.indexOf(k) + 1]].t - .05));
  if (i < 0) return; const id = ids[i], L = LINES[id];
  const u = seg(t, L.t - .05, L.t + .3), a = Math.min(1, (t - L.t + .05) / .12);
  c.save(); c.font = HAND(42 * K); const words = SAY[id].split(' '), out = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > 760 * K && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur);
  const x0 = 70 * K, bw = 940 * K, lh = 52 * K, bh = out.length * lh + 34 * K, y0 = CAM.subY * K - bh / 2;
  c.globalAlpha = a; c.fillStyle = 'rgba(12,32,74,.72)'; c.fillRect(x0, y0, bw, bh);
  c.strokeStyle = LINE; c.lineWidth = 1.5 * K; c.strokeRect(x0, y0, bw, bh); c.strokeRect(x0 + 6 * K, y0 + 6 * K, bw - 12 * K, bh - 12 * K);
  c.beginPath(); c.moveTo(x0 + 130 * K, y0 + 6 * K); c.lineTo(x0 + 130 * K, y0 + bh - 6 * K); c.stroke();
  c.fillStyle = LINE; c.font = TECH(20 * K, 1); c.fillText('NOTE', x0 + 26 * K, y0 + 38 * K); c.font = TECH(30 * K, 1); c.fillText('/ ' + (i + 1), x0 + 30 * K, y0 + 78 * K);
  c.font = HAND(42 * K); c.beginPath(); c.rect(x0 + 140 * K, y0, (bw - 140 * K) * u, bh); c.clip();
  out.forEach((l, k) => c.fillText(l, x0 + 158 * K, y0 + 50 * K + k * lh)); c.restore();
}

const ready = Promise.all([
  fetch('vo/words.json').then(r => r.json()).then(j => { WORDS = j; }), fetch('vo/timing.json').then(r => r.json()).then(j => { LINES = j; }),
  new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; }),
  document.fonts.load('40px Arch'), document.fonts.load('40px B612'), document.fonts.load('bold 40px B612'),
]);
await ready; SHEET = bakeSheet();
window.render = frame;
const EV = [{ t: .15, type: 'vo' }, ...PENS.filter(p => p.t >= 0 && p.d > 0).map(p => ({ t: +p.t.toFixed(3), type: p.write ? 'write' : 'pen', d: +p.d.toFixed(3), len: Math.round(p.len) }))];
for (const [t, name] of [[1.0, 'led'], [4.0, 'cut'], [12.3, 'cut'], [17.9, 'cut'], [21.3, 'wide'], [18.13, 'tick'], [19.05, 'tick'], [20.33, 'tick'], [21.59, 'number']]) EV.push({ t, type: name });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => (t > 1.2 && t < 4 ? [{ id: 'header', text: 'BEFORE YOU LEAVE', x0: 80, y0: 90, x1: 1000, y1: 260 }] : []);
frame(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

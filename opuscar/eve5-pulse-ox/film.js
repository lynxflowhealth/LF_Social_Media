// "Light that sees oxygen" (LynxFlow evening lesson 5), style Blueprint, Canvas 2D, vertical 1080x1920.
// One sheet of cyanotype paper on a dark drafting table; white line work drawn in drafting order with a glowing nib;
// FIG. 1 the finger clip in section, FIG. 2 what each blood absorbs, FIG. 3 every pulse -> one number; notes and title block.
// Colour: blue and white only, plus ONE non-blue element used once: the red LED's light (the one real thing).
// Infrared is invisible, so its ray is drawn as a phantom line (long-short-short), the drawing convention for "not there".
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
const LINE = '#E7F0F9', SW = 1500, SH = 2700;
const HAND = s => `${s}px Arch`, TECH = (s, b) => `${b ? 'bold ' : ''}${s}px B612`;

// ───────── voice
let WORDS = [], LINES = {};
const SAY = { l1: 'Look at this red light.', l2: 'It’s reading the oxygen in your blood… without a single drop.', l3: 'Here’s how.', l4: 'The clip shines red and infrared light through your fingertip.', l5: 'Blood rich in oxygen absorbs more infrared.', l6: 'Blood low in oxygen absorbs more red.', l7: 'A sensor on the other side compares the two with every pulse, and turns it into one number: your SpO₂.', l8: 'Cold fingers, nail polish and movement can throw it off.', l9: 'Follow to learn how your devices really work.' };
const DUR = 30.6; window.DUR = DUR;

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
// border and header (the title is the sheet header: the text hook)
add(P([[40, 40], [SW - 40, 40], [SW - 40, SH - 40], [40, SH - 40], [40, 40]], -1, 0, { w: 3, ev: false }), P([[60, 60], [SW - 60, 60], [SW - 60, SH - 60], [60, SH - 60], [60, 60]], -1, 0, { w: 1, ev: false }));
add(TX('LIGHT THAT SEES OXYGEN', 110, 175, 82, .1, .9), TX('Pulse oximeter: how a clip reads the oxygen in your blood', 112, 232, 34, .9, .7), P([[110, 255], [1390, 255]], 1.4, .3, { w: 1.5 }));
// FIG. 1 · the clip in section
const F1 = { lx: 650, ix: 735, sx: 692 };
add(TX('FIG. 1 · SECTION THROUGH THE CLIP', 110, 330, 34, .4, .5));
add(P([[200, 765], [1300, 765]], .5, .4, { w: 1, dash: 'centre' }), P([[F1.sx, 380], [F1.sx, 1160]], .6, .4, { w: 1, dash: 'centre' }));
add(P(rrect(250, 420, 1040, 610, 30), .8, .7, { w: 3.2 }), P(rrect(250, 920, 1040, 1110, 30), 1.1, .7, { w: 3.2 }));                       // jaws
add(P(circ(200, 765, 44), 1.5, .3, { w: 3.2 }), P([[244, 610], [200, 721]], 1.7, .15, { w: 2.4 }), P([[244, 920], [200, 809]], 1.8, .15, { w: 2.4 }));   // hinge
add(P([[178, 765], [222, 765]], 1.9, .1, { w: 1.5 }), P([[200, 743], [200, 787]], 1.95, .1, { w: 1.5 }));
// the fingertip: outline, nail, bone (hatched) entering from the right
const finger = [[1360, 640], [520, 640], ...circ(520, 765, 125, 32, -Math.PI / 2, -1.5 * Math.PI).slice(1), [1360, 890]];
add(P(finger, 2.2, 1.1, { w: 3.2 }), P([[560, 640], [560, 628], [820, 628], [830, 640]], 3.2, .3, { w: 2 }));
const bone = circ(760, 765, 0, 1).length ? [...circ(700, 765, 48, 24, Math.PI / 2, 1.5 * Math.PI), ...circ(900, 765, 48, 24, -Math.PI / 2, Math.PI / 2), [700, 813]] : [];
add(P(bone, 3.3, .5, { w: 2 }), HATCH(bone, 3.7, .5, 11));
for (const [x, y] of [[620, 700], [640, 840], [980, 700], [1000, 835], [1180, 705], [1200, 830]]) add(P(circ(x, y, 9, 20), 3.9, .12, { w: 1.4 }));   // small vessels
// LEDs in the upper jaw, the sensor in the lower jaw
add(P([[F1.lx - 26, 610], [F1.lx - 26, 588], ...circ(F1.lx, 588, 26, 16, Math.PI, 2 * Math.PI).slice(1), [F1.lx + 26, 610]], .55, .3, { w: 2.4 }));
add(P([[F1.ix - 26, 610], [F1.ix - 26, 588], ...circ(F1.ix, 588, 26, 16, Math.PI, 2 * Math.PI).slice(1), [F1.ix + 26, 610]], 2.0, .3, { w: 2.4 }));
add(P(rrect(F1.sx - 46, 920, F1.sx + 46, 958, 6), 2.4, .3, { w: 2.4 }), HATCH(rrect(F1.sx - 46, 920, F1.sx + 46, 958, 6), 2.7, .3, 9));
// rays (FIG. 1, on "red and infrared light through your fingertip")
const arrow = (x0, y0, x1, y1, t0, d, o) => { const a = Math.atan2(y1 - y0, x1 - x0); return [P([[x0, y0], [x1, y1]], t0, d, o), P([[x1 - 24 * Math.cos(a - .35), y1 - 24 * Math.sin(a - .35)], [x1, y1], [x1 - 24 * Math.cos(a + .35), y1 - 24 * Math.sin(a + .35)]], t0 + d, .1, { w: o.w })]; };
add(arrow(F1.lx, 616, F1.sx - 14, 910, 7.65, .55, { w: 2.4 }), arrow(F1.ix, 616, F1.sx + 14, 910, 8.35, .55, { w: 2.4, dash: 'phantom' }));
add(BALLOON(1, F1.lx - 18, 570, 440, 480, 7.8), TX('red light', 380, 395, 34, 8.0, .35), TX('660 nm', 380, 432, 26, 8.2, .25, { a: .75 }));
add(BALLOON(2, F1.ix + 18, 570, 900, 480, 8.5), TX('infrared', 900, 395, 34, 8.7, .35), TX('940 nm · invisible', 900, 432, 26, 8.9, .3, { a: .75 }));
add(BALLOON(3, 1250, 700, 1300, 560, 9.45), TX('fingertip', 1240, 500, 30, 9.6, .3));
add(BALLOON(4, F1.sx + 46, 940, 960, 1180, 16.35), TX('sensor (other side)', 1000, 1190, 30, 16.5, .4));
// FIG. 2 · what each blood absorbs
const F2 = { y1: 1500, y2: 1730, vx0: 560, vx1: 860 };
add(TX('FIG. 2 · WHAT EACH BLOOD ABSORBS', 110, 1390, 34, 10.3, .5), P([[110, 1408], [800, 1408]], 10.7, .2, { w: 1 }));
for (const [y, t0, rich] of [[F2.y1, 10.5, 1], [F2.y2, 13.7, 0]]) {
  const tube = [[F2.vx0, y - 50], [F2.vx1, y - 50], [F2.vx1, y + 50], [F2.vx0, y + 50], [F2.vx0, y - 50]];
  add(TX(rich ? 'OXYGEN-RICH' : 'OXYGEN-POOR', 110, y - 70, 32, t0, .35, { font: TECH(30, 1) }), P(tube, t0 + .1, .45, { w: 2.6 }), HATCH(tube, t0 + .4, .4, rich ? 26 : 13));
  // red (solid) and infrared (phantom) arriving; what passes runs on, what is absorbed stops inside with a cross
  const passR = rich, passI = !rich;
  for (const [dy, pass, dash, lab] of [[-22, passR, null, 'red'], [22, passI, 'phantom', 'IR']]) {
    const yy = y + dy, ta = t0 + .6 + (dy > 0 ? .25 : 0);
    add(P([[160, yy], [F2.vx0 - 4, yy]], ta, .35, { w: 2.4, dash }), TX(lab, 110, yy + 10, 26, ta, .2, { font: TECH(24) }));
    if (pass) add(arrow(F2.vx1 + 4, yy, 1230, yy, ta + .9, .4, { w: 2.4, dash }), TX('passes', 1250, yy + 10, 28, ta + 1.3, .3));
    else add(P([[F2.vx0, yy], [F2.vx0 + 110, yy]], ta + .35, .3, { w: 2.4, dash }), P([[F2.vx0 + 112, yy - 14], [F2.vx0 + 140, yy + 14]], ta + .65, .1, { w: 2.6 }), P([[F2.vx0 + 140, yy - 14], [F2.vx0 + 112, yy + 14]], ta + .72, .1, { w: 2.6 }), TX('absorbed more', 920, yy + 10, 28, ta + .9, .4));
  }
}
// FIG. 3 · every pulse -> one number
const F3 = { x0: 300, x1: 880, yr: 2090, yi: 2210 };
add(TX('FIG. 3 · EVERY PULSE, ONE NUMBER', 110, 1920, 34, 16.2, .5), P([[110, 1938], [820, 1938]], 16.6, .2, { w: 1 }));
add(P(rrect(110, 2100, 220, 2200, 8), 16.6, .3, { w: 2.4 }), HATCH(rrect(110, 2100, 220, 2200, 8), 16.9, .3, 9), TX('sensor', 112, 2245, 26, 17.0, .2, { font: TECH(24) }));
const wave = (y, amp, ph) => Array.from({ length: 120 }, (_, i) => { const x = F3.x0 + (F3.x1 - F3.x0) * i / 119, p = (i / 119 * 4 + ph) % 1; return [x, y - amp * (Math.exp(-((p - .25) ** 2) / .006) + .35 * Math.exp(-((p - .5) ** 2) / .01))]; });
add(P([[220, 2150], [F3.x0 - 10, F3.yr - 20]], 17.2, .2, { w: 1.4 }), P([[220, 2150], [F3.x0 - 10, F3.yi - 20]], 17.25, .2, { w: 1.4, dash: 'phantom' }));
add(P(wave(F3.yr, 60, 0), 17.4, 1.3, { w: 2.6 }), P(wave(F3.yi, 75, 0), 17.6, 1.3, { w: 2.6, dash: 'phantom' }));
add(TX('red', F3.x0, F3.yr - 80, 26, 17.5, .2, { font: TECH(24) }), TX('IR', F3.x0, F3.yi - 92, 26, 17.7, .2, { font: TECH(24) }));
add(P([[640, F3.yr - 64], [640, F3.yr + 4]], 18.55, .15, { w: 1.4 }), P([[652, F3.yi - 78], [652, F3.yi + 4]], 18.65, .15, { w: 1.4 }), TX('the pulse in each', 560, 2310, 28, 18.8, .35));
add(arrow(900, 2150, 990, 2150, 19.3, .25, { w: 2.4 }), TX('compare', 900, 2120, 26, 19.4, .25));
add(P(rrect(1000, 2040, 1400, 2270, 14), 19.9, .5, { w: 3.2 }), TX('SpO₂', 1030, 2100, 40, 20.5, .3), TX('98 %', 1040, 2225, 110, 21.25, .45, { font: TECH(100, 1) }), TX('example reading', 1205, 2300, 26, 21.6, .3, { a: .75, align: 'center' }));
// notes and title block
add(TX('NOTES', 110, 2440, 32, 23.0, .25, { font: TECH(30, 1) }), P([[110, 2455], [700, 2455]], 23.1, .2, { w: 1 }));
add(TX('1. Cold fingers,', 110, 2505, 34, 23.2, .45), TX('2. nail polish,', 110, 2555, 34, 24.0, .45), TX('3. movement', 110, 2605, 34, 24.8, .4), TX('can throw the reading off.', 360, 2605, 30, 25.3, .5, { a: .85 }));
const cloud = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.2832; return [400 + Math.cos(a) * 330 + Math.cos(a * 15) * 12, 2560 + Math.sin(a) * 95 + Math.sin(a * 15) * 10]; }); cloud.push(cloud[0]);
add(P(cloud, 25.5, .7, { w: 2 }));
const TB = { x0: 780, y0: 2380, x1: 1440, y1: 2640 };
add(P([[TB.x0, TB.y0], [TB.x1, TB.y0], [TB.x1, TB.y1], [TB.x0, TB.y1], [TB.x0, TB.y0]], 22.8, .5, { w: 2.6 }), P([[TB.x0, 2450], [TB.x1, 2450]], 23.2, .2, { w: 1.2 }), P([[TB.x0, 2560], [TB.x1, 2560]], 23.3, .2, { w: 1.2 }), P([[1180, 2560], [1180, TB.y1]], 23.4, .1, { w: 1.2 }));
add(TX('TITLE', 795, 2412, 18, 23.3, .1, { font: TECH(18) }), TX('PULSE OXIMETER', 795, 2440, 26, 23.4, .3, { font: TECH(26, 1) }));
add(TX('DRAWN FOR', 795, 2478, 18, 23.6, .1, { font: TECH(18) }), TX('SHEET', 1195, 2590, 18, 23.7, .1, { font: TECH(18) }), TX('1 OF 1', 1195, 2625, 26, 23.8, .2, { font: TECH(26, 1) }), TX('STATUS', 795, 2590, 18, 23.7, .1, { font: TECH(18) }), TX('HOW IT WORKS', 795, 2625, 26, 23.9, .3, { font: TECH(26, 1) }));

// ───────── camera: shots cut on downbeats; continuous moves inside a shot
const SHOTS = [
  [0, [[0, 755, 760, .78], [6.0, 755, 770, .82]], 1450],
  [6.0, [[6.0, 760, 790, 1.15], [10.2, 760, 780, 1.22]], 1500],
  [10.2, [[10.2, 755, 1610, .78], [16.1, 755, 1615, .8]], 1330],
  [16.1, [[16.1, 755, 2150, .78], [22.7, 755, 2155, .8]], 1290],
  [22.7, [[22.7, 765, 2480, .76], [26.2, 765, 2485, .78]], 1330],
  [26.2, [[26.2, 750, 1350, .37], [28.0, 750, 1350, .38]], 1600],
  [28.0, [[28.0, 1080, 2510, 1.05], [DUR, 1080, 2510, 1.1]], 1470],
];
function cam(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; const K_ = SHOTS[i][1]; let k = 0; while (k + 1 < K_.length - 1 && t > K_[k + 1][0]) k++; const a = K_[k], b = K_[Math.min(K_.length - 1, k + 1)], u = b[0] > a[0] ? eio(seg(t, a[0], b[0])) : 1; return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i, subY: SHOTS[i][2] }; }

let SHEET = null, LOGO = null;
function frame(t) {
  T_ = t; NIB = []; CAM = cam(t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0D1116'; c.fillRect(0, 0, W, H);
  const s = CAM.s * K; c.setTransform(s, 0, 0, s, W / 2 - CAM.cx * s, H / 2 - CAM.cy * s);
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40 * s; c.shadowOffsetY = 12 * s; c.fillStyle = '#1d3f80'; c.fillRect(0, 0, SW, SH); c.restore();
  c.imageSmoothingQuality = 'high'; c.drawImage(SHEET, 0, 0, SW, SH);
  // the one real thing: the red LED's light, glowing into the finger and lighting its ray (from "red light")
  const glow = seg(t, .55, .9) * (.85 + .15 * Math.sin(t * 9));
  if (glow > 0) { const g = c.createRadialGradient(F1.lx, 600, 4, F1.lx, 640, 330); g.addColorStop(0, `rgba(255,70,60,${.85 * glow})`); g.addColorStop(.25, `rgba(255,50,50,${.35 * glow})`); g.addColorStop(1, 'rgba(255,40,40,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(F1.lx - 340, 300, 680, 700); c.restore(); }
  c.save(); c.shadowColor = 'rgba(231,240,249,.5)'; c.shadowBlur = 1.5 * s;
  for (const e of D) e.kind === 'P' ? drawP(e) : e.kind === 'T' ? drawT(e) : drawH(e);
  c.restore();
  if (glow > 0) { c.save(); c.fillStyle = `rgba(255,90,80,${glow})`; c.beginPath(); c.arc(F1.lx, 592, 14, 0, 7); c.fill(); c.restore(); }
  // the LynxFlow wordmark, pasted into the title block's DRAWN FOR field
  const lg = seg(t, 24.0, 24.5); if (lg > 0 && LOGO) { const w = 330, h = w * LOGO.height / LOGO.width; c.save(); c.globalAlpha = lg; c.fillStyle = '#f4f1ea'; c.fillRect(795, 2488, w + 24, h + 20); c.drawImage(LOGO, 807, 2498, w, h); c.restore(); }
  // nib glow at every pen head
  for (const [x, y] of NIB) { const g = c.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, 'rgba(240,248,255,.95)'); g.addColorStop(.3, 'rgba(200,225,255,.35)'); g.addColorStop(1, 'rgba(200,225,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  // light vignette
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
for (const [t, name] of [[.6, 'led'], [6.0, 'cut'], [10.2, 'cut'], [16.1, 'cut'], [21.25, 'number'], [22.7, 'cut'], [25.5, 'cloud'], [26.2, 'wide'], [28.0, 'cut'], [24.0, 'logo']]) EV.push({ t, type: name });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => (t > 1.2 && t < 6 ? [{ id: 'header', text: 'LIGHT THAT SEES OXYGEN', x0: 100, y0: 100, x1: 1000, y1: 260 }] : []);
frame(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

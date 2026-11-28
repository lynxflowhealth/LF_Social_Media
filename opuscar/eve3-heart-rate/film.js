// "What heart rate really tells you" (LynxFlow evening lesson 3), style Oscilloscope Math, written in Canvas 2D for a vertical
// 1080x1920 frame (the library demo is Manim; this is the same grammar: a vector beam on phosphor, light layers + bloom,
// a dotted graticule, live readouts computed from the drawn signal, amber for measurement only).
// Every number on screen comes from the values that draw the picture: HR is 60 / RR between the last two drawn R peaks;
// the 7-day average is computed from the plotted points. The six weeks of daily readings are illustrative and labelled so.
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const out = cv.getContext('2d');
const mk = () => { const c = new OffscreenCanvas(W, H); return [c, c.getContext('2d')]; };
const [beamC, bx] = mk(), [textC, tx] = mk(), [hotC, hx] = mk(), [ambC, ax] = mk(), [blurC, blx] = mk();
const COL = { bg: '#010402', amb: '#0B2412', beam: '#4DFF88', text: '#8DFFB0', hot: '#E6FFEC', amber: '#FFB547' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a)), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
const MONO = s => `${s * K}px JBM`, SERIF = (s, it) => `${it ? 'italic ' : ''}${s * K}px ${it ? 'STIXi' : 'STIX'}`;

// ───────── voice (film time) and subtitles
const VO = { l1: [0.15, 3.28], l2: [3.99, 3.76], l3: [8.39, 4.34], l4: [13.31, 2.66], l5: [16.89, 3.08], l6: [20.49, 2.2], l7: [23.29, 1.5] };
const SAY = {
  l1: 'Your heart rate is simple: how many times your heart beats in a minute.', l2: 'But the number your watch flashes all day isn’t the one that tells the story.',
  l3: 'The one to watch is your resting heart rate, taken sitting still, first thing in the morning.', l4: 'For most adults, it sits between 60 and 100.',
  l5: 'Fitness, sleep, stress and caffeine all move it.', l6: 'Watch the trend over weeks, not one reading.', l7: 'Save this for tomorrow morning.',
};
const DUR = 27.9; window.DUR = DUR;
const S = { cursor: 2.05, day: 4.0, calm: 8.0, rest: 9.4, scale: 13.2, move: 16.9, trend: 20.3, end: 23.2 };

// ───────── the signal: heart rate over film time (illustrative), integrated into a beat phase
const HRK = [[0, 72], [4.0, 72], [4.7, 96], [5.4, 118], [6.2, 88], [6.9, 106], [7.6, 84], [9.2, 62], [16.9, 62], [17.4, 58], [17.9, 58], [18.2, 66], [18.6, 66], [18.9, 71], [19.3, 71], [19.6, 75], [20.0, 75], [20.6, 62], [99, 62]];
const hrAt = t => { for (let i = 1; i < HRK.length; i++) if (t <= HRK[i][0]) { const [a, va] = HRK[i - 1], [b, vb] = HRK[i]; return lerp(va, vb, (t - a) / (b - a)); } return 62; };
const DT = 1 / 1000, PH = new Float32Array(Math.ceil((DUR + 1) / DT));
for (let i = 1; i < PH.length; i++) PH[i] = PH[i - 1] + hrAt(i * DT) / 60 * DT;
const phase = t => PH[clamp(Math.round(t / DT), 0, PH.length - 1)];
const g = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
const ecg = p => { const x = p - Math.floor(p); return .12 * g(x, .16, .025) - .12 * g(x, .37, .008) + 1.0 * g(x, .4, .011) - .26 * g(x, .435, .011) + .3 * g(x, .66, .045); };
const sig = t => ecg(phase(t));
// R peaks (phase k + 0.4): film times, found once
const RPK = []; { let k = 0; for (let i = 1; i < PH.length; i++) if (PH[i] >= k + .4) { RPK.push(i * DT); k++; } }
const hrRead = t => { const p = RPK.filter(x => x <= t); if (p.length < 2) return null; const rr = p[p.length - 1] - p[p.length - 2]; return { rr, hr: 60 / rr }; };

// ───────── layout (screen px at 1080 wide)
const TRACE = { y: 900, amp: 320, x0: 0, x1: 1080 };
const DIVX = 135, DIVY = 135;
const SWEEP = 4.0;                         // seconds per sweep: TIME/DIV 0.50 s over 8 divisions

// ───────── drawing helpers
function graticule(c, a) {
  c.save(); c.globalAlpha = a; c.fillStyle = COL.text;
  for (let x = 0; x <= 1080; x += DIVX) for (let y = 0; y <= 1920; y += 27) c.fillRect((x - 1) * K, y * K, 2 * K, 2 * K);
  for (let y = TRACE.y % DIVY; y <= 1920; y += DIVY) for (let x = 0; x <= 1080; x += 27) c.fillRect(x * K, (y - 1) * K, 2 * K, 2 * K);
  c.globalAlpha = a * 1.4; c.fillRect(0, (TRACE.y - 1) * K, W, 2 * K);
  for (let x = 0; x <= 1080; x += 27) c.fillRect((x - .5) * K, (TRACE.y - 7) * K, 1.5 * K, 14 * K);
  c.restore();
}
function writeText(c, txt, x, y, font, t0, t, dur, col = COL.text, align = 'left') {   // the beam writes text: a clip runs left to right with a hot edge
  const u = seg(t, t0, t0 + dur); if (u <= 0) return 0;
  c.save(); c.font = font; c.textAlign = align; c.textBaseline = 'alphabetic'; const w = c.measureText(txt).width, X = align === 'center' ? x - w / 2 : x;
  c.beginPath(); c.rect(X - 4, y - 200 * K, (w + 8) * u, 260 * K); c.clip(); c.fillStyle = col; c.fillText(txt, x, y); c.restore();
  if (u < 1) { hx.save(); hx.fillStyle = COL.hot; hx.globalAlpha = .9; hx.fillRect(X + w * u - 2 * K, y - 60 * K, 4 * K, 70 * K); hx.restore(); }
  else if (t - t0 - dur < .25) { hx.save(); hx.globalAlpha = (1 - (t - t0 - dur) / .25) * .6; hx.font = font; hx.textAlign = align; hx.fillStyle = COL.hot; hx.fillText(txt, x, y); hx.restore(); }
  return w;
}
const R2 = n => n.toFixed(0);

// ───────── scenes
function traceScene(t, a) {
  // sweep mode: the beam crosses the screen in SWEEP seconds; each x keeps the value it was last drawn with, fading with age
  const s0 = Math.floor(t / SWEEP) * SWEEP, bxp = (t - s0) / SWEEP * 1080, step = 2;
  bx.save(); bx.lineWidth = 2.6 * K; bx.lineJoin = 'round'; bx.strokeStyle = COL.beam;
  let prev = null;
  for (let x = 0; x <= 1080; x += step) {
    const cur = x <= bxp, tt = cur ? s0 + x / 1080 * SWEEP : s0 - SWEEP + x / 1080 * SWEEP;
    if (tt < 0) { prev = null; continue; }
    const age = t - tt, A = a * Math.pow(clamp(1 - age / 3.2), 1.6);
    const y = TRACE.y - sig(tt) * TRACE.amp;
    if (prev && A > .02 && Math.abs(x - bxp) > step) { const steep = Math.abs(y - prev[1]) / step > 6 ? .58 : 1; bx.globalAlpha = A * steep; bx.beginPath(); bx.moveTo(prev[0] * K, prev[1] * K); bx.lineTo(x * K, y * K); bx.stroke(); }
    prev = [x, y];
  }
  bx.restore();
  // the writing point, white-hot, with a short sub-frame afterglow
  for (let k = 0; k < 9; k++) {
    const tt = t - k * .004, x = (tt - s0) / SWEEP * 1080; if (x < 0) break;
    hx.globalAlpha = a * Math.pow(1 - k / 9, 2); hx.fillStyle = COL.hot; hx.beginPath(); hx.arc(x * K, (TRACE.y - sig(tt) * TRACE.amp) * K, 5 * K, 0, 7); hx.fill();
  }
  hx.globalAlpha = 1;
  return { s0 };
}
function readouts(t, a, label) {
  const r = hrRead(t); if (!r) return;
  const flash = S.day <= t && t < S.calm + .5 && RPK.some(p => t >= p && t - p < .12);
  tx.save(); tx.globalAlpha = a; tx.font = MONO(34); tx.textAlign = 'left'; tx.fillStyle = COL.text;
  tx.fillText('CH1  PULSE', 590 * K, 140 * K);
  tx.fillText('TIME/DIV = 0.50 s', 590 * K, 186 * K);
  tx.fillText('HR       = ' + R2(r.hr).padStart(3) + ' bpm', 590 * K, 232 * K);
  if (label) { tx.fillStyle = COL.text; tx.globalAlpha = a * .8; tx.font = MONO(28); tx.fillText(label, 590 * K, 274 * K); }
  tx.restore();
  if (flash) { hx.save(); hx.globalAlpha = .7 * a; hx.font = MONO(34); hx.fillStyle = COL.hot; hx.fillText('HR       = ' + R2(r.hr).padStart(3) + ' bpm', 590 * K, 232 * K); hx.restore(); }
}
function rrCursor(t) {   // amber: the time between two drawn R peaks, and what it means per minute
  const a = seg(t, S.cursor, S.cursor + .3) * (1 - seg(t, S.day - .2, S.day)); if (a <= 0) return;
  const p = RPK.filter(x => x <= S.cursor); const r1 = p[p.length - 1], r0 = p[p.length - 2], s0 = Math.floor(S.cursor / SWEEP) * SWEEP;
  const x0 = (r0 - s0) / SWEEP * 1080, x1 = (r1 - s0) / SWEEP * 1080, rr = r1 - r0, yT = TRACE.y - 330, yB = TRACE.y + 150;
  ax.save(); ax.globalAlpha = a; ax.strokeStyle = COL.amber; ax.fillStyle = COL.amber; ax.lineWidth = 2 * K; ax.setLineDash([10 * K, 8 * K]);
  for (const x of [x0, x1]) { ax.beginPath(); ax.moveTo(x * K, yT * K); ax.lineTo(x * K, yB * K); ax.stroke(); }
  ax.setLineDash([]); const ya = yB - 20; ax.beginPath(); ax.moveTo(x0 * K, ya * K); ax.lineTo(x1 * K, ya * K); ax.stroke();
  for (const [x, d] of [[x0, 1], [x1, -1]]) { ax.beginPath(); ax.moveTo(x * K, ya * K); ax.lineTo((x + 16 * d) * K, (ya - 8) * K); ax.lineTo((x + 16 * d) * K, (ya + 8) * K); ax.fill(); }
  ax.font = MONO(36); ax.textAlign = 'center'; const xm = (x0 + x1) / 2;
  ax.fillText('RR = ' + rr.toFixed(3) + ' s', xm * K, (yB + 30) * K);
  const b = seg(t, S.cursor + .5, S.cursor + .8); ax.globalAlpha = a * b; ax.fillText('60 / RR = ' + (60 / rr).toFixed(0) + ' beats a minute', 540 * K, (yB + 90) * K);
  ax.restore();
  window.__rr = rr;
}

// BPM scale: the live HR as a dot on a 40–140 axis, amber cursors at 60 and 100 (the usual adult resting range)
const SC = { y: 1250, x0: 110, x1: 970, lo: 40, hi: 140 }, sx = v => SC.x0 + (v - SC.lo) / (SC.hi - SC.lo) * (SC.x1 - SC.x0);
function scaleScene(t) {
  const a = seg(t, S.scale, S.scale + .5) * (1 - seg(t, S.trend - .3, S.trend)); if (a <= 0) return;
  const u = eo(seg(t, S.scale, S.scale + .6));
  bx.save(); bx.globalAlpha = a; bx.strokeStyle = COL.beam; bx.lineWidth = 2.6 * K; bx.beginPath(); bx.moveTo(SC.x0 * K, SC.y * K); bx.lineTo(lerp(SC.x0, SC.x1, u) * K, SC.y * K); bx.stroke(); bx.restore();
  tx.save(); tx.globalAlpha = a; tx.fillStyle = COL.text; tx.font = MONO(24); tx.textAlign = 'center';
  for (let v = SC.lo; v <= SC.hi; v += 10) { const x = sx(v); if (x > lerp(SC.x0, SC.x1, u)) break; tx.fillRect((x - 1) * K, (SC.y - (v % 20 ? 8 : 14)) * K, 2 * K, (v % 20 ? 16 : 28) * K); if (v % 20 === 0) tx.fillText(String(v), x * K, (SC.y + 50) * K); }
  tx.textAlign = 'left'; tx.fillText('beats per minute', SC.x0 * K, (SC.y + 92) * K); tx.restore();
  // amber cursors at 60 and 100
  const c = seg(t, 14.4, 14.8);
  if (c > 0) {
    ax.save(); ax.globalAlpha = a * c; ax.strokeStyle = COL.amber; ax.fillStyle = COL.amber; ax.lineWidth = 2 * K; ax.setLineDash([10 * K, 8 * K]);
    for (const v of [60, 100]) { ax.beginPath(); ax.moveTo(sx(v) * K, (SC.y - 150) * K); ax.lineTo(sx(v) * K, (SC.y + 20) * K); ax.stroke(); }
    ax.setLineDash([]); ax.globalAlpha = a * c * .12; ax.fillRect(sx(60) * K, (SC.y - 150) * K, (sx(100) - sx(60)) * K, 150 * K);
    ax.globalAlpha = a * c; ax.font = MONO(28); ax.textAlign = 'center'; ax.fillText('most adults: 60–100', (sx(60) + sx(100)) / 2 * K, (SC.y - 170) * K);
    ax.restore();
  }
  // the live resting HR as a dot riding the scale
  const r = hrRead(t); if (!r) return; const x = sx(r.hr), d = seg(t, S.scale + .4, S.scale + .7);
  hx.save(); hx.globalAlpha = a * d; hx.fillStyle = COL.hot; hx.beginPath(); hx.arc(x * K, (SC.y - 60) * K, 11 * K, 0, 7); hx.fill(); hx.restore();
  bx.save(); bx.globalAlpha = a * d; bx.strokeStyle = COL.beam; bx.lineWidth = 2.6 * K; bx.beginPath(); bx.arc(x * K, (SC.y - 60) * K, 20 * K, 0, 7); bx.stroke(); bx.restore();
  tx.save(); tx.globalAlpha = a * d; tx.font = MONO(30); tx.fillStyle = COL.text; tx.textAlign = 'center'; tx.fillText(R2(r.hr), x * K, (SC.y - 92) * K); tx.restore();
  // what moves it: four labels lit in turn as the voice names them, the dot moving with the live signal
  const L = [['fitness', 17.3], ['sleep', 17.9], ['stress', 18.5], ['caffeine', 19.1]];
  L.forEach(([w, t0], i) => {
    const v = seg(t, t0 - .15, t0 + .1); if (v <= 0) return;
    const px = 180 + i * 240, py = SC.y + 180, hot = t >= t0 - .15 && t < t0 + .55;
    tx.save(); tx.globalAlpha = a * v * (hot ? 1 : .7); tx.font = MONO(32); tx.textAlign = 'center'; tx.fillStyle = COL.text; tx.fillText(w, px * K, py * K);
    tx.font = MONO(30); tx.fillText('↕', px * K, (py + 44) * K); tx.restore();
  });
}

// six weeks of daily resting HR (illustrative): a seeded series, its 7-day average, and one high reading in amber
const DAYS = 42, PL = { x0: 120, x1: 960, y0: 560, y1: 1180, lo: 54, hi: 76 };
const RNG = (() => { let a = 20261202; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
const SER = Array.from({ length: DAYS }, (_, d) => 66.5 - d * 0.11 + (RNG() + RNG() + RNG() - 1.5) * 3.2); SER[30] = 72.0;
const AVG = SER.map((_, d) => d < 6 ? null : SER.slice(d - 6, d + 1).reduce((p, q) => p + q, 0) / 7);
const px = d => PL.x0 + d / (DAYS - 1) * (PL.x1 - PL.x0), py = v => PL.y1 - (v - PL.lo) / (PL.hi - PL.lo) * (PL.y1 - PL.y0);
function trendScene(t) {
  const a = seg(t, S.trend, S.trend + .3) * (1 - seg(t, S.end - .1, S.end + .2)); if (a <= 0) return;
  const u = eo(seg(t, S.trend, S.trend + .5));
  bx.save(); bx.globalAlpha = a * .8; bx.strokeStyle = COL.beam; bx.lineWidth = 2 * K;
  bx.beginPath(); bx.moveTo(PL.x0 * K, PL.y1 * K); bx.lineTo(lerp(PL.x0, PL.x1, u) * K, PL.y1 * K); bx.moveTo(PL.x0 * K, PL.y1 * K); bx.lineTo(PL.x0 * K, lerp(PL.y1, PL.y0, u) * K); bx.stroke(); bx.restore();
  tx.save(); tx.globalAlpha = a; tx.fillStyle = COL.text; tx.font = MONO(28); tx.textAlign = 'center';
  for (let w = 1; w <= 6; w++) tx.fillText('wk ' + w, px((w - .5) * 7) * K, (PL.y1 + 44) * K);
  tx.textAlign = 'right'; for (let v = 56; v <= 76; v += 4) tx.fillText(String(v), (PL.x0 - 14) * K, (py(v) + 8) * K);
  tx.textAlign = 'left'; tx.fillText('resting HR, one reading a morning', PL.x0 * K, (PL.y0 - 60) * K);
  tx.globalAlpha = a * .7; tx.fillText('ILLUSTRATIVE DATA', PL.x0 * K, (PL.y0 - 26) * K); tx.restore();
  // daily dots, lit by the beam one by one
  const dt0 = S.trend + .35, dd = .02;
  for (let d = 0; d < DAYS; d++) { const k = t - (dt0 + d * dd); if (k < 0) break;
    const hot = k < .12; (hot ? hx : tx).save(); const c = hot ? hx : tx; c.globalAlpha = a * (hot ? 1 : .75); c.fillStyle = hot ? COL.hot : COL.text; c.beginPath(); c.arc(px(d) * K, py(SER[d]) * K, 5 * K, 0, 7); c.fill(); c.restore(); }
  // the 7-day average traced by the beam
  const lu = seg(t, 21.1, 22.0);
  if (lu > 0) { bx.save(); bx.globalAlpha = a; bx.strokeStyle = COL.beam; bx.lineWidth = 3.2 * K; bx.beginPath(); let first = true; const dEnd = 6 + (DAYS - 7) * lu;
    for (let d = 6; d <= dEnd; d += .25) { const i = Math.floor(d), f = d - i, v = i + 1 < DAYS ? lerp(AVG[i], AVG[Math.min(DAYS - 1, i + 1)] ?? AVG[i], f) : AVG[i]; first ? bx.moveTo(px(d) * K, py(v) * K) : bx.lineTo(px(d) * K, py(v) * K); first = false; }
    bx.stroke(); bx.restore();
    tx.save(); tx.globalAlpha = a * seg(t, 21.6, 21.9); tx.font = MONO(36); tx.fillStyle = COL.text; tx.fillText('7-DAY AVG = ' + AVG[DAYS - 1].toFixed(1) + ' bpm', 120 * K, 1300 * K); tx.restore(); }
  // one reading, in amber
  const am = seg(t, 21.9, 22.2);
  if (am > 0) { ax.save(); ax.globalAlpha = a * am; ax.strokeStyle = COL.amber; ax.fillStyle = COL.amber; ax.lineWidth = 2 * K; ax.beginPath(); ax.arc(px(30) * K, py(SER[30]) * K, 18 * K, 0, 7); ax.stroke();
    ax.font = MONO(36); ax.textAlign = 'left'; ax.fillText('1 READING = ' + SER[30].toFixed(0) + ' bpm', 120 * K, 1356 * K);
    ax.beginPath(); ax.moveTo(px(30) * K, (py(SER[30]) - 22) * K); ax.lineTo(px(30) * K, (py(SER[30]) - 90) * K); ax.stroke(); ax.textAlign = 'center'; ax.fillText('not this', px(30) * K, (py(SER[30]) - 102) * K); ax.restore(); }
}

// ───────── titles (the formula slot, top left): the hook, then the name of what to watch
function titles(t) {
  const a1 = 1 - seg(t, S.rest - .35, S.rest - .05);
  if (a1 > 0) { tx.save(); tx.globalAlpha = a1;
    const w = writeText(tx, 'Not that', 70 * K, 170 * K, SERIF(80), .1, t, .5);
    writeText(tx, 'heart rate', 70 * K, 262 * K, SERIF(84, true), .55, t, .7); tx.restore();
    if (t > S.rest - .35) { const u = seg(t, S.rest - .35, S.rest - .05); hx.save(); hx.globalAlpha = 1 - u; hx.fillStyle = COL.hot; hx.fillRect(70 * K, (220 - 4) * K, 420 * K * (1 - u), 6 * K); hx.restore(); } }   // collapses to a line
  if (t >= S.rest) { tx.save(); writeText(tx, 'resting', 70 * K, 170 * K, SERIF(80, true), S.rest, t, .45); writeText(tx, 'heart rate', 70 * K, 262 * K, SERIF(84), S.rest + .4, t, .6); tx.restore();
    const lab = seg(t, 10.4, 10.8); if (lab > 0 && t < S.trend) { tx.save(); tx.globalAlpha = lab * .85; tx.font = MONO(30); tx.fillStyle = COL.text; tx.fillText('sitting still · first thing in the morning', 70 * K, 320 * K); tx.restore(); } }
}
// end card: the beam writes the reminder; the LynxFlow wordmark on the glass
let LOGO = null; const logoReady = new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; });
function endCard(t) {
  if (t < S.end) return;
  writeText(tx, 'Check it tomorrow,', 540 * K, 760 * K, SERIF(72), S.end + .1, t, .6, COL.text, 'center');
  writeText(tx, 'first thing.', 540 * K, 850 * K, SERIF(72, true), S.end + .6, t, .5, COL.text, 'center');
  const r = hrRead(t); if (r) { tx.save(); tx.globalAlpha = seg(t, S.end + 1, S.end + 1.3); tx.font = MONO(30); tx.fillStyle = COL.text; tx.textAlign = 'center'; tx.fillText('resting HR · same time · same position', 540 * K, 930 * K); tx.restore(); }
}
function logoGlass(c, t) {
  const a = seg(t, S.end + .9, S.end + 1.4); if (a <= 0 || !LOGO) return;
  const w = 560 * K, h = w * LOGO.height / LOGO.width; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(242,238,229,.96)'; c.beginPath(); c.roundRect(W / 2 - w / 2 - 34 * K, 1040 * K - 26 * K, w + 68 * K, h + 52 * K, 14 * K); c.fill();
  c.drawImage(LOGO, W / 2 - w / 2, 1040 * K, w, h); c.restore();
}

// ───────── subtitles: bottom left on the glass, a thin light bar, serif italic on a soft scrim, above the platform UI
function subtitle(c, t) {
  const id = Object.keys(VO).find(k => t >= VO[k][0] - .05 && t < VO[k][0] + VO[k][1] + .25); if (!id) return;
  const [t0, d] = VO[id], a = Math.min(1, (t - t0 + .05) / .12, (t0 + d + .25 - t) / .12);
  c.save(); c.font = SERIF(44, true); const words = SAY[id].split(' '), L = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > 860 * K && cur) { L.push(cur); cur = w; } else cur = n; } L.push(cur);
  const lh = 54 * K, base = 1600 * K, top = base - (L.length - 1) * lh - 44 * K, bw = Math.max(...L.map(l => c.measureText(l).width));
  c.globalAlpha = a * .72; c.fillStyle = '#000'; c.filter = `blur(${10 * K}px)`; c.fillRect(56 * K, top - 18 * K, bw + 70 * K, base - top + 40 * K); c.filter = 'none';
  c.globalAlpha = a; c.fillStyle = COL.text; c.fillRect(70 * K, top - 4 * K, 3 * K, base - top + 16 * K);
  c.fillStyle = '#d8ffe4'; c.textAlign = 'left'; L.forEach((l, i) => c.fillText(l, 92 * K, base - (L.length - 1 - i) * lh)); c.restore();
}

// ───────── phosphor composite: each light layer + blurred copies added back, then grade
function bloom(src, strength) {
  out.globalCompositeOperation = 'lighter';
  out.globalAlpha = 1; out.drawImage(src, 0, 0);
  for (const [r, a] of [[3, .55], [9, .4], [24, .3], [56, .2]]) { blx.clearRect(0, 0, W, H); blx.filter = `blur(${r * K}px)`; blx.drawImage(src, 0, 0); blx.filter = 'none'; out.globalAlpha = a * strength; out.drawImage(blurC, 0, 0); }
  out.globalAlpha = 1; out.globalCompositeOperation = 'source-over';
}
window.render = t => {
  for (const c of [bx, tx, hx, ax]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; }
  // the trace collapses to a line before the trend chart is drawn (a retrace, not a crossfade)
  const col = seg(t, S.trend - .3, S.trend), trA = 1 - col, showTrace = t < S.trend && t < S.end;
  const gA = .16 * (1 - seg(t, S.end - .2, S.end + .3));
  graticule(tx, gA);
  if (showTrace) {
    bx.save(); if (col > 0) { bx.translate(0, TRACE.y * K); bx.scale(1, 1 - col); bx.translate(0, -TRACE.y * K); }
    traceScene(t, trA); bx.restore();
    readouts(t, trA, t >= S.rest ? 'RESTING' : t >= S.day ? 'ALL DAY (WATCH)' : null);
    rrCursor(t);
  }
  scaleScene(t); trendScene(t); if (t < S.end) titles(t); endCard(t);
  out.globalCompositeOperation = 'source-over'; out.globalAlpha = 1; out.fillStyle = COL.bg; out.fillRect(0, 0, W, H);
  const gr = out.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .7); gr.addColorStop(0, 'rgba(11,36,18,.9)'); gr.addColorStop(1, 'rgba(11,36,18,0)'); out.fillStyle = gr; out.fillRect(0, 0, W, H);
  bloom(beamC, 1.0); bloom(ambC, .8); bloom(hotC, 1.1); bloom(textC, .25);
  const vg = out.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); out.fillStyle = vg; out.fillRect(0, 0, W, H);
  logoGlass(out, t); subtitle(out, t);
};

// ───────── events for the sound and the reading-time check
const EV = [{ t: 0.15, type: 'vo' }];
for (const p of RPK) if (p < DUR) EV.push({ t: +p.toFixed(3), type: 'beat', hr: +hrAt(p).toFixed(1), on: p < S.trend - .3 ? 1 : 0 });
for (const [k, v] of Object.entries(S)) EV.push({ t: v, type: k });
for (const [id, [t0, d]] of Object.entries(VO)) EV.push({ t: t0 - .05, type: 'sub', t1: +(t0 + d + .25).toFixed(3), en: SAY[id] });
[['fitness', 17.3], ['sleep', 17.9], ['stress', 18.5], ['caffeine', 19.1]].forEach(([w, t]) => EV.push({ t, type: 'label', w }));
EV.push({ t: 14.4, type: 'cursors' }, { t: 21.9, type: 'mark' }, { t: 21.1, type: 'avg' });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => {
  const o = [];
  if (t < S.rest - .4 && t > .8) o.push({ id: 'hook', text: 'Not that heart rate', x0: 70 * K, y0: 100 * K, x1: 520 * K, y1: 280 * K });
  if (t >= S.rest + 1 && t < S.end) o.push({ id: 'title2', text: 'resting heart rate', x0: 70 * K, y0: 100 * K, x1: 520 * K, y1: 280 * K });
  if (t >= S.cursor + .8 && t < S.day - .2) o.push({ id: 'rr', text: '60 / RR = beats a minute', x0: 140 * K, y0: 990 * K, x1: 940 * K, y1: 1060 * K });
  if (t >= 14.8 && t < S.trend - .3) o.push({ id: 'range', text: 'most adults: 60-100', x0: 300 * K, y0: 1050 * K, x1: 780 * K, y1: 1090 * K });
  if (t >= S.end + 1.2) o.push({ id: 'end', text: 'Check it tomorrow, first thing.', x0: 200 * K, y0: 690 * K, x1: 880 * K, y1: 870 * K });
  return o;
};
await Promise.all([document.fonts.load(MONO(30)), document.fonts.load(SERIF(80)), document.fonts.load(SERIF(80, true)), logoReady]);
window.render(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

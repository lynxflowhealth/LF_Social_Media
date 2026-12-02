// "3, 6, 12 months vs every hour" (LynxFlow midday advocacy 3), style Oscilloscope Math in Canvas 2D (see opuscar/eve3-heart-rate).
// A year drawn by the beam as one continuous trace (you, every hour); the doctor's visits are amber cursors (snapshots).
// Every number shown is computed: hours = 24 x days elapsed of the drawn year; 24 x 365 = 8,760.
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const out = cv.getContext('2d');
const mk = () => { const c = new OffscreenCanvas(W, H); return [c, c.getContext('2d')]; };
const [beamC, bx] = mk(), [textC, tx] = mk(), [hotC, hx] = mk(), [ambC, ax] = mk(), [blurC, blx] = mk();
const COL = { bg: '#010402', amb: '#0B2412', beam: '#4DFF88', text: '#8DFFB0', hot: '#E6FFEC', amber: '#FFB547' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a)), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
const MONO = s => `${s * K}px JBM`, SERIF = (s, it) => `${it ? 'italic ' : ''}${s * K}px ${it ? 'STIXi' : 'STIX'}`;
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
let LOGO = null; const logoReady = new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; });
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

function bloom(src, strength) {
  out.globalCompositeOperation = 'lighter';
  out.globalAlpha = 1; out.drawImage(src, 0, 0);
  for (const [r, a] of [[3, .55], [9, .4], [24, .3], [56, .2]]) { blx.clearRect(0, 0, W, H); blx.filter = `blur(${r * K}px)`; blx.drawImage(src, 0, 0); blx.filter = 'none'; out.globalAlpha = a * strength; out.drawImage(blurC, 0, 0); }
  out.globalAlpha = 1; out.globalCompositeOperation = 'source-over';
}
// ───────── voice (film time) and subtitles
const VO = { l1: [0.15, 3.16], l2: [4.11, 2.02], l3: [6.75, 2.92], l4: [10.29, 2.22], l5: [13.13, 4.62], l6: [18.57, 3.42], l7: [22.55, 1.52] };
const SAY = {
  l1: 'Your doctor sees you every 3, 6 or 12 months.', l2: 'You’re with your body every single hour.', l3: 'That’s 24 hours a day, every day of the year.',
  l4: 'Nobody has more insight into you than you.', l5: 'But insight needs evidence: regular readings, and dated notes about what you noticed.',
  l6: 'Every 3, 6 or 12 months, your doctor gets a snapshot.', l7: 'You can bring the whole story.',
};
const DUR = 26.4; window.DUR = DUR;
const S = { m3: 1.35, m6: 2.05, m12: 2.7, you: 4.1, hour: 5.3, h24: 6.9, insight: 10.3, ev: 13.13, readings: 15.1, notes: 16.25, snap: 18.57, snap2: 21.7, whole: 22.55 };
const TRACE = { y: 980, amp: 150 }; const DIVX = 135, DIVY = 135;
const YX0 = 100, YX1 = 980, MX = m => YX0 + (YX1 - YX0) * m / 12;     // a year across the screen, months 0..12

// your body's signal over a year: a slow living trace (daily rhythm + weekly drift + beats), drawn left to right by the beam
const life = m => { const d = m * 30.4; return .45 * Math.sin(d * 2 * Math.PI) * .25 + .35 * Math.sin(d / 7 * 2 * Math.PI + 1) + .2 * Math.sin(m * 1.7) + .12 * Math.sin(d * 13.7) ; };
const VISITS = [[3, S.m3], [6, S.m6], [12, S.m12]];
const NOTES = [[1.3, '01/10 dizzy AM'], [4.4, '04/12 new med'], [8.2, '08/06 poor sleep'], [10.6, '10/21 headaches']];

function axis(t, a) {
  bx.save(); bx.globalAlpha = a; bx.strokeStyle = COL.beam; bx.lineWidth = 2 * K; bx.beginPath(); bx.moveTo(YX0 * K, (TRACE.y + 230) * K); bx.lineTo(YX1 * K, (TRACE.y + 230) * K); bx.stroke(); bx.restore();
  tx.save(); tx.globalAlpha = a; tx.font = MONO(26); tx.fillStyle = COL.text; tx.textAlign = 'center';
  for (let m = 0; m <= 12; m++) { const x = MX(m); tx.fillRect((x - 1) * K, (TRACE.y + 222) * K, 2 * K, (m % 3 ? 10 : 18) * K); if (m % 3 === 0) tx.fillText(m === 0 ? 'month 0' : String(m), x * K, (TRACE.y + 268) * K); }
  tx.restore();
}
function traceYear(t, upto, a) {     // the continuous trace from month 0 to `upto`, with a white-hot head
  if (upto <= 0) return; bx.save(); bx.globalAlpha = a; bx.strokeStyle = COL.beam; bx.lineWidth = 2.4 * K; bx.beginPath();
  const n = 900; let first = true, hx0 = 0, hy0 = 0;
  for (let i = 0; i <= n; i++) { const m = 12 * i / n; if (m > upto) break; const x = MX(m), y = TRACE.y - life(m) * TRACE.amp; first ? bx.moveTo(x * K, y * K) : bx.lineTo(x * K, y * K); first = false; hx0 = x; hy0 = y; }
  bx.stroke(); bx.restore();
  if (upto < 12) { hx.save(); hx.globalAlpha = a; hx.fillStyle = COL.hot; hx.beginPath(); hx.arc(hx0 * K, hy0 * K, 7 * K, 0, 7); hx.fill(); hx.restore(); }
}
function visitCursors(t, a, label) {   // amber: the doctor's snapshots at 3, 6 and 12 months
  VISITS.forEach(([m, t0], i) => {
    const u = seg(t, t0, t0 + .25) * a; if (u <= 0) return; const x = MX(m);
    ax.save(); ax.globalAlpha = u; ax.strokeStyle = COL.amber; ax.fillStyle = COL.amber; ax.lineWidth = 2.4 * K; ax.setLineDash([10 * K, 8 * K]);
    ax.beginPath(); ax.moveTo(x * K, (TRACE.y - 200) * K); ax.lineTo(x * K, (TRACE.y + 160) * K); ax.stroke(); ax.setLineDash([]);
    ax.font = MONO(30); ax.textAlign = 'center'; ax.fillText(m + ' mo', x * K, (TRACE.y + 196) * K);
    if (label) { ax.strokeRect((x - 34) * K, (TRACE.y - 200) * K, 68 * K, 400 * K); }
    ax.restore();
  });
}
function hoursCounter(t, a) {      // HOURS WITH YOU, computed: 24 × days elapsed of the drawn year
  const m = clamp((t - S.you) / (S.h24 + 1.6 - S.you)) * 12, days = Math.round(m / 12 * 365), hrs = 24 * days;
  tx.save(); tx.globalAlpha = a; tx.font = MONO(36); tx.fillStyle = COL.text; tx.textAlign = 'left';
  tx.fillText('HOURS WITH YOU = ' + hrs.toLocaleString('en-US').padStart(5), 100 * K, 560 * K);
  tx.fillText('DOCTOR VISITS  = ' + VISITS.filter(v => t >= v[1]).length, 100 * K, 610 * K);
  if (t > S.h24 + .2) { tx.globalAlpha = a * seg(t, S.h24 + .2, S.h24 + .6); tx.fillText('24 h × 365 d = 8,760 h', 100 * K, 660 * K); }
  tx.restore();
}
function evidence(t, a) {          // regular readings (dots) and dated notes (tags) on the trace
  const r = seg(t, S.readings - .2, S.readings + 1.2); if (r > 0) for (let w = 0; w < 52; w++) { const m = w * 12 / 52 + .1; if (w / 52 > r) break;
    const x = MX(m), y = TRACE.y - life(m) * TRACE.amp; tx.save(); tx.globalAlpha = a; tx.fillStyle = COL.text; tx.beginPath(); tx.arc(x * K, y * K, 4.5 * K, 0, 7); tx.fill(); tx.restore(); }
  NOTES.forEach(([m, s], i) => {
    const u = seg(t, S.notes + i * .3, S.notes + i * .3 + .2) * a; if (u <= 0) return; const x = MX(m), y = TRACE.y - life(m) * TRACE.amp, ty = TRACE.y - 235 - (i % 2) * 48;
    tx.save(); tx.globalAlpha = u; tx.strokeStyle = COL.text; tx.lineWidth = 1.5 * K; tx.beginPath(); tx.moveTo(x * K, (y - 8) * K); tx.lineTo(x * K, (ty + 10) * K); tx.stroke();
    tx.font = MONO(24); tx.fillStyle = COL.text; tx.textAlign = x > 700 ? 'right' : 'left'; tx.fillText(s, (x + (x > 700 ? 8 : -8)) * K, ty * K); tx.restore();
  });
}
function hookTitle(t) {            // the hook, written by the beam: "3, 6, 12 months" / "vs every hour"
  tx.save(); writeText(tx, '3, 6, 12 months', 100 * K, 230 * K, SERIF(84), .1, t, .9); writeText(tx, 'vs. every hour', 100 * K, 330 * K, SERIF(84, true), S.hour - .5, t, .6); tx.restore();
}
function wholeStory(t) {
  const u = seg(t, S.whole, S.whole + .5); if (u <= 0) return;
  ax.save(); ax.globalAlpha = u; ax.strokeStyle = COL.amber; ax.fillStyle = COL.amber; ax.lineWidth = 3 * K;
  const y = TRACE.y + 320; ax.beginPath(); ax.moveTo(YX0 * K, (y - 20) * K); ax.lineTo(YX0 * K, y * K); ax.lineTo(lerp(YX0, YX1, eo(u)) * K, y * K); if (u >= 1) ax.lineTo(YX1 * K, (y - 20) * K); ax.stroke();
  ax.font = MONO(36); ax.textAlign = 'center'; ax.fillText('THE WHOLE STORY = 12 mo', 540 * K, (y + 54) * K); ax.restore();
}
function logoGlass2(c, t) {
  const a = seg(t, S.whole + .8, S.whole + 1.3); if (a <= 0 || !LOGO) return;
  const w = 480 * K, h = w * LOGO.height / LOGO.width; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(242,238,229,.96)'; c.beginPath(); c.roundRect(100 * K - 28 * K, 470 * K - 22 * K, w + 56 * K, h + 44 * K, 12 * K); c.fill();
  c.drawImage(LOGO, 100 * K, 470 * K, w, h); c.restore();
}
window.render = t => {
  for (const c of [bx, tx, hx, ax]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; }
  graticule(tx, .14);
  hookTitle(t);
  axis(t, seg(t, .2, .6));
  const upto = t < S.you ? 0 : 12 * eo(seg(t, S.you, S.h24 + 1.6));
  traceYear(t, upto, 1);
  visitCursors(t, 1, t >= S.snap && t < S.whole);
  if (t < S.insight) hoursCounter(t, 1 - seg(t, S.insight - .3, S.insight));   // cleared before the insight line is written in its place
  if (t >= S.insight && t < S.ev) { tx.save(); writeText(tx, 'nobody has more insight', 100 * K, 600 * K, MONO(40), S.insight + .1, t, .6); tx.restore(); }
  if (t >= S.ev) { tx.save(); tx.globalAlpha = 1 - seg(t, S.snap - .3, S.snap); writeText(tx, 'insight needs evidence', 100 * K, 560 * K, MONO(40), S.ev + .1, t, .6); tx.restore(); evidence(t, 1); }
  if (t >= S.snap && t < S.whole) { ax.save(); writeText(ax, 'doctor: 3 snapshots a year', 100 * K, 560 * K, MONO(38), S.snap + .2, t, .6, COL.amber); ax.restore(); }
  wholeStory(t);
  out.globalCompositeOperation = 'source-over'; out.globalAlpha = 1; out.fillStyle = COL.bg; out.fillRect(0, 0, W, H);
  const gr = out.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .7); gr.addColorStop(0, 'rgba(11,36,18,.9)'); gr.addColorStop(1, 'rgba(11,36,18,0)'); out.fillStyle = gr; out.fillRect(0, 0, W, H);
  bloom(beamC, 1.0); bloom(ambC, .8); bloom(hotC, 1.1); bloom(textC, .25);
  const vg = out.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); out.fillStyle = vg; out.fillRect(0, 0, W, H);
  logoGlass2(out, t); subtitle(out, t);
};
const EV = [{ t: 0.15, type: 'vo' }];
for (const [k, v] of Object.entries(S)) EV.push({ t: v, type: k });
for (let w = 0; w < 52; w++) EV.push({ t: +(S.readings - .2 + 1.4 * w / 52).toFixed(3), type: 'dot' });
NOTES.forEach((n, i) => EV.push({ t: S.notes + i * .3, type: 'note' }));
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => (t > 1.2 ? [{ id: 'hook', text: '3, 6, 12 months', x0: 100 * K, y0: 150 * K, x1: 700 * K, y1: 250 * K }] : []);
await Promise.all([document.fonts.load(MONO(30)), document.fonts.load(SERIF(80)), document.fonts.load(SERIF(80, true)), logoReady]);
window.render(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

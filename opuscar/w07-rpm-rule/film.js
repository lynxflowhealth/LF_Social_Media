// W7 "Is home monitoring being compromised?" — Oscilloscope Math (vertical), from opuscar/eve3-heart-rate. Thu 10 Dec 2026, 12 PM ET. Voice: Roxie.
// One idea on the glass: the monitoring signal is GATED. For a new patient the trace is held flat until an amber VISIT marker
// (in person or by video), then the readings run. CH2 (already enrolled) never stops: exempt. Payment is a level that steps down
// (no amount: the rule's figures vary by code). Hook written on the glass from frame 1, beam-written end card, logo on the glass.
const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const out = cv.getContext('2d');
const mk = () => { const c = new OffscreenCanvas(W, H); return [c, c.getContext('2d')]; };
const [beamC, bx] = mk(), [textC, tx] = mk(), [hotC, hx] = mk(), [ambC, ax] = mk(), [blurC, blx] = mk();
const COL = { bg: '#010402', beam: '#4DFF88', text: '#8DFFB0', hot: '#E6FFEC', amber: '#FFB547' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a)), eo = u => 1 - Math.pow(1 - u, 3);
const MONO = s => `${s * K}px JBM`, SERIF = (s, it) => `${it ? 'italic ' : ''}${s * K}px ${it ? 'STIXi' : 'STIX'}`;
const WORDS = window.WORDS;
const at = (w, n = 1) => { let k = 0; for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
const T = { heres: at('heres'), jan: at('january'), if: at('if'), new: at('new'), first: at('first'), visit: at('visit'), person: at('person'), video: at('video'), set: at('set'),
  already: at('already'), exempt: at('exempt'), medicare: at('medicare', 2), lowered: at('lowered'), some: at('some'), is2: at('is', 2), know: at('know'), first2: at('first', 2), then: at('then'), end: WORDS[WORDS.length - 1][2] };
const DUR = +(T.end + 2.0).toFixed(2); window.DUR = DUR;
const S = { jan: T.heres - 0.15, gate: T.if - 0.1, open: T.set, enr: T.already - 0.15, pay: T.medicare - 0.15, hook2: T.is2 - 0.15, end: T.know - 0.15 };

// ───────── the signal: a pulse (ECG-shaped) at 68 bpm, gated: flat for the new patient between S.gate and the visit set-up
const g = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
const ecg = p => { const x = p - Math.floor(p); return .12 * g(x, .16, .025) - .12 * g(x, .37, .008) + 1.0 * g(x, .4, .011) - .26 * g(x, .435, .011) + .3 * g(x, .66, .045); };
const HR = 68, gate = t => 1 - seg(t, S.gate, S.gate + .35) + seg(t, S.open, S.open + .3);
const sig = t => ecg(t * HR / 60) * gate(t);
const sig2 = t => ecg(t * 64 / 60 + .3);
const RPK = []; for (let k = 0; (k + .4) * 60 / HR < DUR; k++) RPK.push((k + .4) * 60 / HR);
const TRACE = { y: 880, amp: 300 }, TR2 = { y: 1260, amp: 200 }, DIVX = 135, DIVY = 135, SWEEP = 4.0;

function graticule(c, a) {
  c.save(); c.globalAlpha = a; c.fillStyle = COL.text;
  for (let x = 0; x <= 1080; x += DIVX) for (let y = 0; y <= 1920; y += 27) c.fillRect((x - 1) * K, y * K, 2 * K, 2 * K);
  for (let y = TRACE.y % DIVY; y <= 1920; y += DIVY) for (let x = 0; x <= 1080; x += 27) c.fillRect(x * K, (y - 1) * K, 2 * K, 2 * K);
  c.globalAlpha = a * 1.4; c.fillRect(0, (TRACE.y - 1) * K, W, 2 * K); c.restore();
}
function writeText(c, txt, x, y, font, t0, t, dur, col = COL.text, align = 'left') {
  const u = t0 <= -1 ? 1 : seg(t, t0, t0 + dur); if (u <= 0) return 0;
  c.save(); c.font = font; c.textAlign = align; c.textBaseline = 'alphabetic'; const w = c.measureText(txt).width, X = align === 'center' ? x - w / 2 : x;
  c.beginPath(); c.rect(X - 4, y - 200 * K, (w + 8) * u, 260 * K); c.clip(); c.fillStyle = col; c.fillText(txt, x, y); c.restore();
  if (u < 1) { hx.save(); hx.fillStyle = COL.hot; hx.globalAlpha = .9; hx.fillRect(X + w * u - 2 * K, y - 60 * K, 4 * K, 70 * K); hx.restore(); }
  else if (t0 > -1 && t - t0 - dur < .25) { hx.save(); hx.globalAlpha = (1 - (t - t0 - dur) / .25) * .6; hx.font = font; hx.textAlign = align; hx.fillStyle = COL.hot; hx.fillText(txt, x, y); hx.restore(); }
  return w;
}
function sweep(t, a, f, TR, c = bx) {
  const s0 = Math.floor(t / SWEEP) * SWEEP, bxp = (t - s0) / SWEEP * 1080, step = 2;
  c.save(); c.lineWidth = 2.6 * K; c.lineJoin = 'round'; c.strokeStyle = COL.beam; let prev = null;
  for (let x = 0; x <= 1080; x += step) {
    const cur = x <= bxp, tt = cur ? s0 + x / 1080 * SWEEP : s0 - SWEEP + x / 1080 * SWEEP;
    if (tt < 0) { prev = null; continue; }
    const A = a * Math.pow(clamp(1 - (t - tt) / 3.2), 1.6), y = TR.y - f(tt) * TR.amp;
    if (prev && A > .02 && Math.abs(x - bxp) > step) { const steep = Math.abs(y - prev[1]) / step > 6 ? .58 : 1; c.globalAlpha = A * steep; c.beginPath(); c.moveTo(prev[0] * K, prev[1] * K); c.lineTo(x * K, y * K); c.stroke(); }
    prev = [x, y];
  }
  c.restore();
  for (let k = 0; k < 9; k++) { const tt = t - k * .004, x = (tt - s0) / SWEEP * 1080; if (x < 0) break; hx.globalAlpha = a * Math.pow(1 - k / 9, 2); hx.fillStyle = COL.hot; hx.beginPath(); hx.arc(x * K, (TR.y - f(tt) * TR.amp) * K, 5 * K, 0, 7); hx.fill(); }
  hx.globalAlpha = 1; return { s0, bxp };
}
function readout(t, a) {
  tx.save(); tx.globalAlpha = a; tx.font = MONO(30); tx.fillStyle = COL.text;
  const date = t < S.jan + .3 ? '2026-12' : '2027-01-01';
  tx.fillText('CH1  HOME READINGS', 600 * K, 350 * K);
  tx.fillText('DATE = ' + date, 600 * K, 392 * K);
  const st = t < S.gate + .2 ? 'RUNNING' : t < S.open ? 'GATED' : 'RUNNING';
  tx.fillText('STATE = ' + st, 600 * K, 434 * K); tx.restore();
  if (st === 'GATED') { ax.save(); ax.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 9)); ax.font = MONO(30); ax.fillStyle = COL.amber; ax.fillText('STATE = GATED', 600 * K, 434 * K); ax.restore(); }
}
// the amber gate: a held flat line and a VISIT marker the voice names, "in person" / "or video" as its two inputs
function gateMarks(t) {
  const a = seg(t, S.gate + .2, S.gate + .5) * (1 - seg(t, S.enr - .3, S.enr)); if (a <= 0) return;
  ax.save(); ax.globalAlpha = a; ax.strokeStyle = COL.amber; ax.fillStyle = COL.amber; ax.lineWidth = 2 * K;
  ax.font = MONO(34); ax.fillText('NEW TO REMOTE MONITORING', 70 * K, (TRACE.y + 150) * K);
  const v = seg(t, T.visit - .1, T.visit + .2);
  if (v > 0) { const x = 540; ax.setLineDash([10 * K, 8 * K]); ax.beginPath(); ax.moveTo(x * K, (TRACE.y - 340) * K); ax.lineTo(x * K, lerp(TRACE.y - 340, TRACE.y + 60, v) * K); ax.stroke(); ax.setLineDash([]);
    ax.font = MONO(40); ax.textAlign = 'center'; ax.fillText('1 · VISIT', x * K, (TRACE.y - 320) * K); }
  const ins = [['in person', T.person, 360], ['or by video', T.video, 720]];
  ins.forEach(([w, t0, x]) => { const u = seg(t, t0 - .1, t0 + .15); if (u <= 0) return; ax.globalAlpha = a * u; ax.font = MONO(34); ax.textAlign = 'center'; ax.fillText(w, x * K, (TRACE.y + 230) * K); ax.beginPath(); ax.roundRect((x - 130) * K, (TRACE.y + 190) * K, 260 * K, 56 * K, 8 * K); ax.stroke(); });
  const r = seg(t, S.open, S.open + .3); if (r > 0) { ax.globalAlpha = a * r; ax.font = MONO(40); ax.textAlign = 'left'; ax.fillText('2 · READINGS →', 600 * K, (TRACE.y - 320) * K); }
  ax.restore();
}
// CH2: already enrolled, never gated
function ch2(t) {
  const a = seg(t, S.enr, S.enr + .4) * (1 - seg(t, S.pay - .2, S.pay + .1)); if (a <= 0) return;
  sweep(t, a, sig2, TR2);
  tx.save(); tx.globalAlpha = a; tx.font = MONO(32); tx.fillStyle = COL.text; tx.fillText('CH2  ALREADY ENROLLED', 70 * K, (TR2.y - 230) * K); tx.restore();
  const e = seg(t, T.exempt - .1, T.exempt + .2); if (e > 0) { ax.save(); ax.globalAlpha = a * e; ax.font = MONO(40); ax.fillStyle = COL.amber; ax.fillText('EXEMPT · keeps running', 70 * K, (TR2.y + 200) * K); ax.restore(); }
}
// payment: a level that steps down (no figure: it differs by service)
function payment(t) {
  const a = seg(t, S.pay, S.pay + .3) * (1 - seg(t, S.hook2 - .2, S.hook2 + .1)); if (a <= 0) return;
  const x0 = 120, x1 = 960, y = 1250, step = eo(seg(t, T.lowered, T.lowered + .5));
  tx.save(); tx.globalAlpha = a; tx.font = MONO(32); tx.fillStyle = COL.text; tx.fillText('MEDICARE PAYMENT · SOME MONITORING SERVICES', 70 * K, (y - 200) * K); tx.restore();
  bx.save(); bx.globalAlpha = a; bx.strokeStyle = COL.beam; bx.lineWidth = 3 * K; bx.beginPath();
  const xm = 540, hi = y - 120, lo = lerp(hi, y - 40, step);
  bx.moveTo(x0 * K, hi * K); bx.lineTo(xm * K, hi * K); bx.lineTo(xm * K, lo * K); bx.lineTo(lerp(xm, x1, seg(t, T.lowered, T.lowered + .6)) * K, lo * K); bx.stroke(); bx.restore();
  tx.save(); tx.globalAlpha = a; tx.font = MONO(28); tx.fillStyle = COL.text; tx.fillText('2026', 140 * K, (y + 40) * K); tx.fillText('2027', 580 * K, (y + 40) * K); tx.restore();
  if (step > 0) { ax.save(); ax.globalAlpha = a * step; ax.font = MONO(40); ax.fillStyle = COL.amber; ax.fillText('▼ LOWER', 600 * K, (y - 140) * K); ax.font = MONO(26); ax.fillText('amount varies by service', 600 * K, (y + 90) * K); ax.restore(); }
}
function titles(t) {
  const hook = (t0) => { writeText(tx, 'Is home monitoring', 70 * K, 180 * K, SERIF(96), t0, t, .5); writeText(tx, 'being compromised?', 70 * K, 290 * K, SERIF(104, true), t0 < 0 ? t0 : t0 + .45, t, .6, COL.hot); };
  if (t < S.jan) hook(-1);
  else if (t < S.gate) { writeText(tx, 'What changes', 70 * K, 170 * K, SERIF(76), S.jan, t, .4); writeText(tx, 'January 1, 2027', 70 * K, 262 * K, SERIF(80, true), T.jan - .1, t, .5); }
  else if (t < S.enr) { writeText(tx, 'New to it?', 70 * K, 170 * K, SERIF(76), S.gate, t, .4); writeText(tx, 'a visit comes first', 70 * K, 262 * K, SERIF(80, true), T.first - .1, t, .6); }
  else if (t < S.pay) { writeText(tx, 'Already enrolled?', 70 * K, 170 * K, SERIF(76), S.enr, t, .5); writeText(tx, "You're exempt.", 70 * K, 262 * K, SERIF(80, true), T.exempt - .1, t, .4); }
  else if (t < S.hook2) { writeText(tx, 'Also:', 70 * K, 170 * K, SERIF(76), S.pay, t, .3); writeText(tx, 'lower payment', 70 * K, 262 * K, SERIF(80, true), T.lowered - .1, t, .5); }
  else if (t < S.end) hook(S.hook2);
}
let LOGO = null; const logoReady = new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; });
function endCard(t) {
  if (t < S.end) return;
  writeText(tx, 'Know the rule:', 70 * K, 200 * K, SERIF(104), S.end + .05, t, .5, COL.hot);
  writeText(tx, 'first the visit,', 540 * K, 760 * K, SERIF(80, true), T.first2 - .1, t, .5, COL.amber, 'center');
  writeText(tx, 'then the readings.', 540 * K, 870 * K, SERIF(80, true), T.then - .1, t, .55, COL.text, 'center');
  const s = seg(t, T.then + .6, T.then + .9); if (s > 0) { tx.save(); tx.globalAlpha = s; tx.font = MONO(26); tx.fillStyle = COL.text; tx.textAlign = 'center'; tx.fillText('Sources: CMS CY2027 fee schedule final rule', 540 * K, 960 * K); tx.fillText('(telehealth.org · Holland & Knight)', 540 * K, 998 * K); tx.restore(); }
}
function logoGlass(c, t) {
  const a = seg(t, T.then + .3, T.then + .8); if (a <= 0 || !LOGO) return;
  const w = 560 * K, h = w * LOGO.height / LOGO.width; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(242,238,229,.96)'; c.beginPath(); c.roundRect(W / 2 - w / 2 - 34 * K, 1100 * K - 26 * K, w + 68 * K, h + 52 * K, 14 * K); c.fill();
  c.drawImage(LOGO, W / 2 - w / 2, 1100 * K, w, h); c.restore();
}
const CAPS = makeCaps(WORDS, { fix: { '1st.': '1st.' }, max: 30 });
function subtitle(c, t) {
  const cp = capAt(CAPS, t); if (!cp) return;
  const a = Math.min(1, (t - cp.t0 + .05) / .1);
  c.save(); c.font = SERIF(50, true); const w = c.measureText(cp.s).width, base = 1600 * K;
  c.globalAlpha = a * .72; c.fillStyle = '#000'; c.filter = `blur(${10 * K}px)`; c.fillRect(56 * K, base - 60 * K, w + 70 * K, 86 * K); c.filter = 'none';
  c.globalAlpha = a; c.fillStyle = COL.text; c.fillRect(70 * K, base - 48 * K, 3 * K, 62 * K);
  c.fillStyle = '#d8ffe4'; c.fillText(cp.s, 92 * K, base); c.restore();
}
function bloom(src, strength) {
  out.globalCompositeOperation = 'lighter'; out.globalAlpha = 1; out.drawImage(src, 0, 0);
  for (const [r, a] of [[3, .55], [9, .4], [24, .3], [56, .2]]) { blx.clearRect(0, 0, W, H); blx.filter = `blur(${r * K}px)`; blx.drawImage(src, 0, 0); blx.filter = 'none'; out.globalAlpha = a * strength; out.drawImage(blurC, 0, 0); }
  out.globalAlpha = 1; out.globalCompositeOperation = 'source-over';
}
window.render = t => {
  for (const c of [bx, tx, hx, ax]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; }
  const endA = 1 - seg(t, T.first2 - .45, T.first2 - .1);
  graticule(tx, .16 * (1 - seg(t, T.first2 - .3, T.first2 + .2)));
  if (endA > 0) { bx.save(); const col = 1 - endA; if (col > 0) { bx.translate(0, TRACE.y * K); bx.scale(1, endA); bx.translate(0, -TRACE.y * K); } sweep(t, endA, sig, TRACE); bx.restore(); readout(t, endA); }
  gateMarks(t); ch2(t); payment(t); titles(t); endCard(t);
  out.globalCompositeOperation = 'source-over'; out.globalAlpha = 1; out.fillStyle = COL.bg; out.fillRect(0, 0, W, H);
  const gr = out.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .7); gr.addColorStop(0, 'rgba(11,36,18,.9)'); gr.addColorStop(1, 'rgba(11,36,18,0)'); out.fillStyle = gr; out.fillRect(0, 0, W, H);
  bloom(beamC, 1.0); bloom(ambC, .8); bloom(hotC, 1.1); bloom(textC, .25);
  const vg = out.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); out.fillStyle = vg; out.fillRect(0, 0, W, H);
  logoGlass(out, t); subtitle(out, t);
};
const EV = [];
for (const p of RPK) if (p < T.first2 - .3) EV.push({ t: +p.toFixed(3), type: 'beat', on: gate(p) > .5 ? 1 : 0 });
for (const [k, v] of Object.entries(S)) EV.push({ t: +v.toFixed(3), type: k });
EV.push({ t: T.visit, type: 'mark' }, { t: T.person, type: 'blip' }, { t: T.video, type: 'blip' }, { t: T.exempt, type: 'mark' }, { t: T.lowered, type: 'drop' }, { t: T.first2, type: 'mark' }, { t: T.then + .3, type: 'logo' });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = () => [];
await Promise.all([document.fonts.load(MONO(30)), document.fonts.load(SERIF(80)), document.fonts.load(SERIF(80, true)), logoReady]);
window.render(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

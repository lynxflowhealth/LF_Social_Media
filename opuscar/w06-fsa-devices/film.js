// W6 "FSA money you didn't know you could spend" (v2, deeper script) — Circuit Board (vertical), palette from opuscar/tue-devices.
// Thu 10 Dec 2026, 7 PM ET. Voice: Mark. The board is the money path: a gold FSA/HSA pad feeds a bus. Row 1: U1 connected BP cuff,
// U2 pulse oximeter, U3 one-lead EKG light as named ("usually eligible"). Row 2: U4 body-composition scale ("often"), and W1 a
// smartwatch with ECG whose route has an OPEN jumper (IRS Q&A 15: usually not eligible) until the LMN jumper is placed on "letter".
// Then the plan's eligible list. Camera rides the board; hook silkscreened on frame 1; logo on the end.
(function () {
  const W = 1080, H = 1920, cv = document.getElementById('c'), c = cv.getContext('2d');
  const P = { bg: '#05190F', rim: '#4AA977', tr: '#2B8158', pad: '#D9B25B', padE: '#A07B30', hole: '#06130D', silk: '#F2EEE1', cur: '255,190,84', curH: '255,236,180', body: '#111513', no: '#FF6B5A' };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
  const eio = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const F = (w, s) => `${w} ${s}px Inter`;
  const at = (w, n = 1) => { let k = 0; for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
  const T = { a: at('a'), cuff: at('cuff'), pulse: at('pulse'), ekg: at('ekg'), usually: at('usually'), body: at('body'), scale: at('scale'), often: at('often'), but: at('but'), irs: at('irs'),
    smart: at('smartwatch'), ecg: at('ecg'), isnt: at('isnt'), unless: at('unless'), letter: at('letter'), medical: at('medical'), check: at('check'), list: at('list'), end: WORDS[WORDS.length - 1][2] };
  const DUR = +(T.end + 2.2).toFixed(2);
  const SRC = [540, 420], U1 = [200, 820], U2 = [540, 820], U3 = [880, 820], U4 = [300, 1220], WT = [780, 1220], LST = [540, 1600];
  const CAM = [[0, 540, 1060, .82], [T.a - .25, 540, 1060, .82], [T.a + .2, 540, 780, 1.04], [T.body - .3, 540, 780, 1.04], [T.body + .1, 320, 1160, 1.45], [T.but - .2, 320, 1160, 1.45], [T.but + .25, 740, 1160, 1.45],
    [T.check - .3, 740, 1160, 1.45], [T.check + .2, 540, 1060, .82], [99, 540, 1060, .82]];
  function cam(t) { for (let i = 1; i < CAM.length; i++) if (t <= CAM[i][0]) { const a = CAM[i - 1], b = CAM[i], u = eio(seg(t, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } return CAM[CAM.length - 1].slice(1); }
  const GAP = [[600, 1060], [700, 1060]];
  const R = [
    { p: [SRC, [540, 600], [200, 600], [200, U1[1] - 100]], t0: T.cuff - .45 },
    { p: [SRC, [540, U2[1] - 100]], t0: T.pulse - .2 },
    { p: [[540, 600], [880, 600], [880, U3[1] - 100]], t0: T.ekg - .45 },
    { p: [[540, 600], [70, 600], [70, 1060], [300, 1060], [300, U4[1] - 100]], t0: T.body - .1 },
    { p: [[70, 1060], [70, 1420], [540, 1420], [540, LST[1] - 120]], t0: T.check - .1 },
    { p: [[300, 1060], GAP[0]], t0: T.smart - .2 },
    { p: [GAP[1], [780, 1060], [780, WT[1] - 100]], t0: T.letter + .25 },
  ];
  const len = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  function ptAt(p, d) { for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= L) { const u = d / L; return [lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u)]; } d -= L; } return p[p.length - 1]; }
  function board() {
    c.fillStyle = P.bg; c.fillRect(-500, -500, W + 1000, H + 1000);
    c.strokeStyle = 'rgba(120,200,150,0.045)'; c.lineWidth = 1; for (let x = -500; x < W + 500; x += 14) { c.beginPath(); c.moveTo(x, -500); c.lineTo(x, H + 500); c.stroke(); }
    c.fillStyle = 'rgba(60,140,96,0.22)'; for (let i = 0; i < 26; i++) { const x = (i * 197) % 1000 + 40, y = (i * 331) % 1800 + 60; c.fillRect(x, y, 120 + (i % 3) * 60, 4); }
    for (const [x, y] of [[60, 60], [1020, 60], [60, 1860], [1020, 1860]]) { c.fillStyle = P.pad; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); c.fillStyle = P.hole; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); }
  }
  function trace(p, w = 18) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = P.rim; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); c.strokeStyle = P.tr; c.lineWidth = w - 6; c.stroke(); }
  function current(r, t) {
    if (t < r.t0) return; const L = len(r.p), head = Math.min(L, (t - r.t0) * 1100);
    c.save(); c.lineCap = 'round'; c.strokeStyle = `rgba(${P.cur},.85)`; c.lineWidth = 8; c.shadowColor = `rgba(${P.cur},1)`; c.shadowBlur = 18;
    c.beginPath(); for (let d = 0; d <= head; d += 6) { const q = ptAt(r.p, d); d ? c.lineTo(...q) : c.moveTo(...q); } c.stroke();
    for (let k = 0; k < 4; k++) { const d = ((t - r.t0) * 260 + k * L / 4) % L; if (d > head) continue; const q = ptAt(r.p, d); c.fillStyle = `rgba(${P.curH},1)`; c.beginPath(); c.arc(q[0], q[1], 7, 0, 7); c.fill(); }
    c.restore();
  }
  function pad(x, y, r, lit = 0) { c.fillStyle = P.padE; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill(); c.fillStyle = P.pad; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = P.hole; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill(); if (lit) { c.save(); c.globalAlpha = lit; c.shadowColor = `rgba(${P.cur},1)`; c.shadowBlur = 30; c.fillStyle = `rgba(${P.cur},.9)`; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill(); c.restore(); } }
  function silk(txt, x, y, s, w = 700, al = 'center', a = 1, col = P.silk) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = F(w, s); c.textAlign = al; c.fillStyle = col; c.fillText(txt, x, y); c.restore(); }
  function chip(x, y, w, h, des, name, lit, draw, dim = 0) {
    for (let i = 0; i < 5; i++) { const px = x - w / 2 + 24 + i * (w - 48) / 4; for (const py of [y - h / 2 - 14, y + h / 2 + 14]) { c.fillStyle = P.pad; c.fillRect(px - 9, py - 12, 18, 24); } }
    c.fillStyle = P.body; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 10); c.fill();
    c.strokeStyle = lit > 0 ? `rgba(${P.cur},${.4 + .6 * lit})` : `rgba(242,238,225,${.35 - dim * .2})`; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(x, y); c.globalAlpha = 1 - dim * .4; draw(lit); c.restore();
    silk(des, x - w / 2, y - h / 2 - 40, 24, 700, 'left'); silk(name, x, y + h / 2 + 58, 26, 800);
  }
  const ink = (lit) => (lit > .5 ? `rgba(${P.curH},1)` : P.silk);
  const icons = {
    cuff(lit) { c.strokeStyle = ink(lit); c.lineWidth = 7; c.beginPath(); c.arc(-34, 0, 38, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-34, 0); c.lineTo(-12, -20); c.stroke(); c.beginPath(); c.roundRect(24, -26, 50, 52, 9); c.stroke();
      c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(84, -30, 10 + i * 9, -1.2, -.3); c.stroke(); } },
    ox(lit) { c.strokeStyle = ink(lit); c.lineWidth = 7; c.beginPath(); c.roundRect(-70, -34, 140, 68, 30); c.stroke(); c.fillStyle = ink(lit); c.font = F(800, 30); c.textAlign = 'center'; c.fillText('SpO₂', -10, 11); c.beginPath(); c.arc(46, 0, 8, 0, 7); c.fill(); },
    ekg(lit) { c.strokeStyle = ink(lit); c.lineWidth = 6; c.beginPath(); const pts = [[-90, 0], [-40, 0], [-28, -10], [-16, 0], [-6, 0], [2, -46], [12, 30], [22, 0], [44, 0], [58, -14], [72, 0], [90, 0]]; pts.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); c.font = F(800, 20); c.fillStyle = ink(lit); c.textAlign = 'center'; c.fillText('1-LEAD', 0, 50); },
    scale(lit) { c.strokeStyle = ink(lit); c.lineWidth = 7; c.beginPath(); c.roundRect(-58, -48, 116, 96, 14); c.stroke(); c.beginPath(); c.arc(0, -10, 22, Math.PI, 0); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-30, 26); c.lineTo(-14, 26); c.moveTo(14, 26); c.lineTo(30, 26); c.stroke(); },
    watch(lit) { c.strokeStyle = ink(lit); c.lineWidth = 7; c.beginPath(); c.roundRect(-40, -50, 80, 100, 20); c.stroke(); c.beginPath(); c.moveTo(-26, -50); c.lineTo(-22, -78); c.lineTo(22, -78); c.lineTo(26, -50); c.moveTo(-26, 50); c.lineTo(-22, 78); c.lineTo(22, 78); c.lineTo(26, 50); c.stroke();
      c.lineWidth = 4; c.beginPath(); [[-26, 0], [-10, 0], [-4, -20], [4, 16], [10, 0], [26, 0]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); },
  };
  function verdict(x, y, txt, t0, t, ok = true) { const u = seg(t, t0, t0 + .25); silk((ok ? '✓ ' : '✕ ') + txt, x, y, 30, 900, 'center', u, ok ? `rgba(${P.curH},1)` : P.no); }
  function jumper(t) { // the open jumper on the smartwatch route; LMN cap drops on "letter"
    const [a, b] = GAP; pad(a[0], a[1], 20); pad(b[0], b[1], 20); 
    if (t >= T.smart && t < T.letter + .1) { const k = .5 + .5 * Math.sin(t * 22); c.save(); c.globalAlpha = k * seg(t, T.isnt - .1, T.isnt + .1); c.fillStyle = P.no; c.beginPath(); c.arc(650, 1060, 10, 0, 7); c.fill(); c.restore(); }
    const u = eio(seg(t, T.letter - .1, T.letter + .25)); if (u > 0) { const y = lerp(880, 1060, u); c.save(); c.globalAlpha = Math.min(1, u * 3); c.fillStyle = '#2A2F2C'; c.strokeStyle = `rgba(${P.cur},1)`; c.lineWidth = 3; c.beginPath(); c.roundRect(586, y - 26, 128, 52, 8); c.fill(); c.stroke(); c.restore(); silk('LMN', 650, y + 10, 26, 900, 'center', Math.min(1, u * 3), `rgba(${P.curH},1)`); }
  }
  function listChip(t) { const vis = t < T.a - .25 ? 1 : seg(t, T.check + .05, T.check + .35); if (vis <= 0) return; c.save(); c.globalAlpha *= vis; listChip0(t); c.restore(); }
  function listChip0(t) { const [x, y] = LST, lit = seg(t, T.check, T.check + .3);
    c.fillStyle = P.body; c.beginPath(); c.roundRect(x - 300, y - 110, 600, 220, 14); c.fill(); c.strokeStyle = lit > 0 ? `rgba(${P.cur},${.4 + .6 * lit})` : 'rgba(242,238,225,.35)'; c.lineWidth = 3; c.stroke();
    ['BP cuff · pulse ox · 1-lead EKG', 'body-composition scale', 'smartwatch: only with LMN'].forEach((r, i) => { const yy = y - 50 + i * 54, u = seg(t, T.list + i * .2, T.list + i * .2 + .2);
      c.strokeStyle = P.silk; c.lineWidth = 4; c.strokeRect(x - 270, yy - 18, 30, 30); if (u > 0) { c.strokeStyle = `rgba(${P.cur},1)`; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 266, yy - 2); c.lineTo(x - 256, yy + 8); c.lineTo(x - 238, yy - 16); c.stroke(); }
      silk(r, x - 220, yy + 10, 28, 600, 'left'); });
    silk('U5 · YOUR PLAN’S ELIGIBLE LIST', x - 300, y - 130, 24, 700, 'left'); }
  let CAPS = null;
  function captions(t) {
    const cp = capAt(CAPS, t); if (!cp) return; c.save(); c.font = F(800, 50); const w = c.measureText(cp.s).width;
    c.fillStyle = 'rgba(3,14,9,.9)'; c.beginPath(); c.roundRect(540 - w / 2 - 30, 1548, w + 60, 82, 10); c.fill(); c.strokeStyle = `rgba(${P.cur},.7)`; c.lineWidth = 2; c.stroke();
    c.fillStyle = P.silk; c.textAlign = 'center'; c.fillText(cp.s, 540, 1606); c.restore();
  }
  function hook(a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(3,14,9,.84)'; c.fillRect(0, 70, W, 330);
    silk('FSA MONEY', 540, 190, 120, 900); silk("YOU DIDN'T KNOW", 540, 280, 72, 800); silk('YOU COULD SPEND', 540, 360, 72, 800); c.restore(); }
  function banner(t) { const a = seg(t, T.irs - .1, T.irs + .15) * (1 - seg(t, T.check - .3, T.check - .1)); if (a <= 0) return; const second = t >= T.medical;
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(3,14,9,.88)'; c.fillRect(0, 90, W, 170); c.fillStyle = `rgba(${P.cur},1)`; c.fillRect(0, 90, W, 4); c.fillRect(0, 256, W, 4); c.restore();
    if (!second) { silk('NEW IRS GUIDANCE', 540, 165, 64, 900, 'center', a, `rgba(${P.curH},1)`); silk('Q&A 15 on wearables · Sept 2026', 540, 225, 40, 700, 'center', a); }
    else { const u = seg(t, T.medical, T.medical + .2); silk('LMN =', 540, 165, 64, 900, 'center', a * u, `rgba(${P.curH},1)`); silk('letter of medical necessity', 540, 225, 44, 700, 'center', a * u); } }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const [cx, cy, z] = cam(t); c.translate(540, 900); c.scale(z, z); c.translate(-cx, -cy);
    board();
    R.forEach((r) => trace(r.p)); R.forEach((r) => current(r, t));
    pad(SRC[0], SRC[1], 90, seg(t, T.cuff - .7, T.cuff - .45)); silk('$', SRC[0], SRC[1] + 24, 70, 900); silk('FSA · HSA', SRC[0], SRC[1] - 120, 34, 800); silk('J1', SRC[0] - 120, SRC[1] - 70, 26, 700);
    const L1 = seg(t, T.cuff - .05, T.cuff + .15), L2 = seg(t, T.pulse + .15, T.pulse + .35), L3 = seg(t, T.ekg - .05, T.ekg + .15);
    chip(U1[0], U1[1], 270, 150, 'U1', 'CONNECTED BP CUFF', L1, icons.cuff); chip(U2[0], U2[1], 270, 150, 'U2', 'PULSE OXIMETER', L2, icons.ox); chip(U3[0], U3[1], 270, 150, 'U3', 'ONE-LEAD EKG', L3, icons.ekg);
    [U1, U2, U3].forEach((u, i) => verdict(u[0], u[1] + 175, 'USUALLY', T.usually + i * .12, t));
    chip(U4[0], U4[1], 270, 150, 'U4', 'BODY-COMP SCALE', seg(t, T.scale, T.scale + .2), icons.scale); verdict(U4[0], U4[1] + 175, 'OFTEN', T.often, t);
    const wl = seg(t, T.letter + .45, T.letter + .65); chip(WT[0], WT[1], 270, 150, 'W1', 'SMARTWATCH · ECG', wl, icons.watch, 1 - wl);
    if (t < T.letter + .5) verdict(WT[0], WT[1] + 175, 'USUALLY NOT', T.isnt, t, false); else verdict(WT[0], WT[1] + 175, 'WITH A LETTER', T.letter + .5, t);
    jumper(t); listChip(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    hook(1 - seg(t, T.a - .35, T.a - .1));
    banner(t);
    const e = seg(t, T.check - .1, T.check + .3); hook(e * (1 - seg(t, T.list + .2, T.list + .5)));
    const L = window.LOGO, la = seg(t, T.end + .1, T.end + .6); if (L && L.naturalWidth && la > 0) { const lw = 460, lh = lw * L.naturalHeight / L.naturalWidth;
      c.save(); c.globalAlpha = la; c.fillStyle = 'rgba(242,238,225,.96)'; c.beginPath(); c.roundRect(540 - lw / 2 - 28, 1690, lw + 56, lh + 44, 10); c.fill(); c.drawImage(L, 540 - lw / 2, 1712, lw, lh); c.restore();
      silk('Sources: IRS · NFP · Lively · HSA Store', 540, 1820, 24, 600, 'center', la); }
    captions(t);
  }
  CAPS = makeCaps(WORDS, { fix: { 'one': '', '-lead': 'one-lead', 'body': '', 'composition': 'body-composition', 'plans': "plan's" }, max: 26 });
  window.render = render; window.DUR = DUR;
  const EV = [];
  R.forEach((r) => EV.push({ t: +r.t0.toFixed(3), type: 'whoosh' }));
  EV.push({ t: T.cuff, type: 'hit' }, { t: T.pulse + .2, type: 'hit' }, { t: T.ekg, type: 'hit' }, { t: T.usually, type: 'tick' }, { t: T.usually + .12, type: 'tick' }, { t: T.usually + .24, type: 'tick' },
    { t: T.often, type: 'tick' }, { t: T.isnt, type: 'knife' }, { t: T.letter + .2, type: 'hit' }, { t: T.list, type: 'tick' }, { t: T.list + .2, type: 'tick' }, { t: T.list + .4, type: 'tick' }, { t: T.end + .1, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

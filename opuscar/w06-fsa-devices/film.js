// W6 "FSA money you didn't know you could spend" — Circuit Board (vertical), palette from opuscar/tue-devices. Thu 10 Dec 2026, 7 PM ET. Voice: Mark.
// The board is the money path: a gold FSA/HSA pad at the top; amber current routes down copper to U1 (home BP monitor) and
// U2 (digital thermometer) as the voice names them; JP1 "your plan" gates the route through an eligible-list chip; C1 "balance"
// drains toward the DEADLINE pad. A camera rides the board between components. Hook silkscreened on frame 1; logo on the board.
(function () {
  const W = 1080, H = 1920, cv = document.getElementById('c'), c = cv.getContext('2d');
  const P = { bg: '#05190F', pour: '#1C6A44', rim: '#4AA977', tr: '#2B8158', pad: '#D9B25B', padE: '#A07B30', hole: '#06130D', silk: '#F2EEE1', cur: '255,190,84', curH: '255,236,180', body: '#111513' };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
  const eio = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const F = (w, s) => `${w} ${s}px Inter`;
  const at = (w, n = 1) => { let k = 0; for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
  const T = { a: at('a'), monitor: at('monitor'), eligible: at('eligible'), fsa2: at('fsa', 2), hsa: at('hsa'), so: at('so'), thermo: at('thermometer'), rules: at('rules'), plan: at('plan'),
    check: at('check'), list: at('list'), first: at('first'), then: at('then'), balance: at('balance'), deadline: at('deadline'), fsa3: at('fsa', 3), end: WORDS[WORDS.length - 1][2] };
  const DUR = +(T.end + 2.0).toFixed(2);
  // world layout
  const SRC = [540, 470], U1 = [290, 860], U2 = [790, 860], JP = [540, 1290], C1 = [400, 1640], DL = [800, 1640];
  const CAM = [[0, 540, 1100, .82], [T.a - .25, 540, 1100, .82], [T.a + .2, 330, 920, 1.5], [T.so - .25, 330, 920, 1.5], [T.so + .15, 760, 920, 1.5], [T.rules - .25, 760, 920, 1.5], [T.rules + .2, 540, 1300, 1.3],
    [T.then - .25, 540, 1300, 1.3], [T.then + .2, 600, 1660, 1.4], [T.fsa3 - .3, 600, 1660, 1.4], [T.fsa3 + .3, 540, 1100, .82], [99, 540, 1100, .82]];
  function cam(t) { for (let i = 1; i < CAM.length; i++) if (t <= CAM[i][0]) { const a = CAM[i - 1], b = CAM[i], u = eio(seg(t, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } return CAM[CAM.length - 1].slice(1); }
  // routes (Manhattan + 45°): each is a polyline and the time current starts flowing
  const R = [
    { p: [SRC, [540, 620], [400, 620], [290, 730], U1], t0: T.monitor - .2 },
    { p: [SRC, [540, 620], [680, 620], [790, 730], U2], t0: T.thermo - .2 },
    { p: [[540, 620], [540, JP[1] - 100]], t0: T.plan },
    { p: [[540, JP[1] + 100], [540, 1500], [400, 1500], C1], t0: T.balance - .2 },
    { p: [C1, [600, 1640], DL], t0: T.deadline - .2 },
  ];
  const len = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
  function ptAt(p, d) { for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= L) { const u = d / L; return [lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u)]; } d -= L; } return p[p.length - 1]; }
  function board() {
    c.fillStyle = P.bg; c.fillRect(-400, -400, W + 800, H + 800);
    c.strokeStyle = 'rgba(120,200,150,0.045)'; c.lineWidth = 1; for (let x = -400; x < W + 400; x += 14) { c.beginPath(); c.moveTo(x, -400); c.lineTo(x, H + 400); c.stroke(); }
    c.fillStyle = 'rgba(60,140,96,0.22)'; for (let i = 0; i < 26; i++) { const x = (i * 197) % 1000 + 40, y = (i * 331) % 1800 + 60; c.fillRect(x, y, 120 + (i % 3) * 60, 4); }
    // mounting holes + fiducials
    for (const [x, y] of [[60, 60], [1020, 60], [60, 1860], [1020, 1860]]) { c.fillStyle = P.pad; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); c.fillStyle = P.hole; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); }
  }
  function trace(p, w = 18) { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = P.rim; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); c.strokeStyle = P.tr; c.lineWidth = w - 6; c.stroke(); }
  function current(r, t) {
    if (t < r.t0) return; const L = len(r.p), sp = 900, head = Math.min(L, (t - r.t0) * sp);
    c.save(); c.lineCap = 'round'; c.strokeStyle = `rgba(${P.cur},.85)`; c.lineWidth = 8; c.shadowColor = `rgba(${P.cur},1)`; c.shadowBlur = 18;
    c.beginPath(); for (let d = 0; d <= head; d += 6) { const q = ptAt(r.p, d); d ? c.lineTo(...q) : c.moveTo(...q); } c.stroke();
    for (let k = 0; k < 4; k++) { const d = ((t - r.t0) * 260 + k * L / 4) % L; if (d > head) continue; const q = ptAt(r.p, d); c.fillStyle = `rgba(${P.curH},1)`; c.beginPath(); c.arc(q[0], q[1], 7, 0, 7); c.fill(); }
    c.restore();
  }
  function pad(x, y, r, lit = 0) { c.fillStyle = P.padE; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill(); c.fillStyle = P.pad; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = P.hole; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill(); if (lit) { c.save(); c.globalAlpha = lit; c.shadowColor = `rgba(${P.cur},1)`; c.shadowBlur = 30; c.fillStyle = `rgba(${P.cur},.9)`; c.beginPath(); c.arc(x, y, r * .42, 0, 7); c.fill(); c.restore(); } }
  function silk(txt, x, y, s, w = 700, al = 'center', a = 1) { c.save(); c.globalAlpha = a; c.font = F(w, s); c.textAlign = al; c.fillStyle = P.silk; c.fillText(txt, x, y); c.restore(); }
  function chip(x, y, w, h, des, name, lit, draw) {
    // pins
    for (let i = 0; i < 6; i++) { const px = x - w / 2 + 24 + i * (w - 48) / 5; for (const py of [y - h / 2 - 14, y + h / 2 + 14]) { c.fillStyle = P.pad; c.fillRect(px - 9, py - 12, 18, 24); } }
    c.fillStyle = P.body; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 10); c.fill();
    c.strokeStyle = lit > 0 ? `rgba(${P.cur},${.4 + .6 * lit})` : 'rgba(242,238,225,.35)'; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(x, y); draw(lit); c.restore();
    silk(des, x - w / 2, y - h / 2 - 40, 26, 700, 'left'); silk(name, x, y + h / 2 + 62, 30, 800);
  }
  const ink = (lit) => (lit > .5 ? `rgba(${P.curH},1)` : P.silk);
  function cuffIcon(lit) { c.strokeStyle = ink(lit); c.lineWidth = 7; c.beginPath(); c.arc(-30, 0, 44, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-30, 0); c.lineTo(-6, -24); c.stroke(); c.beginPath(); c.roundRect(34, -30, 56, 60, 10); c.stroke(); c.beginPath(); c.moveTo(14, 0); c.lineTo(34, 0); c.stroke(); }
  function thermoIcon(lit) { c.strokeStyle = ink(lit); c.lineWidth = 7; c.beginPath(); c.roundRect(-90, -24, 150, 48, 24); c.stroke(); c.fillStyle = ink(lit); c.fillRect(-70, -6, 70 * (.4 + .6 * lit), 12); c.beginPath(); c.roundRect(64, -14, 30, 28, 6); c.stroke(); }
  function listIcon(t) { const rows = ['BP monitor', 'thermometer', 'anything else']; rows.forEach((r, i) => { const y = -50 + i * 50, u = i < 2 ? seg(t, T.list + i * .25, T.list + i * .25 + .2) : 0; c.strokeStyle = P.silk; c.lineWidth = 4; c.strokeRect(-150, y - 16, 30, 30); if (u > 0) { c.strokeStyle = `rgba(${P.cur},1)`; c.lineWidth = 6; c.beginPath(); c.moveTo(-146, y); c.lineTo(-136, y + 10); c.lineTo(-118 , y - 14); c.stroke(); } c.font = F(600, 30); c.fillStyle = P.silk; c.textAlign = 'left'; c.fillText(r, -100, y + 10); }); }
  function cap(t) { // C1: a big electrolytic, its charge = the balance, draining toward the deadline
    const [x, y] = C1, drain = seg(t, T.balance + .2, T.deadline + .6), q = 1 - .75 * drain;
    c.fillStyle = P.body; c.beginPath(); c.arc(x, y, 110, 0, 7); c.fill(); c.strokeStyle = 'rgba(242,238,225,.5)'; c.lineWidth = 3; c.stroke();
    c.save(); c.beginPath(); c.arc(x, y, 100, 0, 7); c.clip(); c.fillStyle = `rgba(${P.cur},.75)`; c.fillRect(x - 100, y + 100 - 200 * q, 200, 200 * q); c.restore();
    c.fillStyle = P.bg; c.fillRect(x + 60, y - 110, 26, 220);
    silk('$', x, y + 22, 72, 900); silk('C1', x - 110, y - 130, 26, 700, 'left'); silk('BALANCE', x, y + 160, 30, 800);
  }
  function deadlinePad(t) { const [x, y] = DL, u = seg(t, T.deadline, T.deadline + .3); pad(x, y, 60, u * (.6 + .4 * Math.sin(t * 10))); silk('DEADLINE', x, y + 110, 30, 800); silk('TP2', x - 60, y - 80, 26, 700, 'left'); }
  function jumper(t) { const [x, y] = JP, u = eio(seg(t, T.check, T.check + .3));
    c.fillStyle = P.body; c.beginPath(); c.roundRect(x - 230, y - 100, 460, 200, 14); c.fill(); c.strokeStyle = u > 0 ? `rgba(${P.cur},${.4 + .6 * u})` : 'rgba(242,238,225,.35)'; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(x + 40, y + 8); listIcon(t); c.restore();
    silk('JP1 · YOUR PLAN', x - 230, y - 120, 26, 700, 'left'); silk('ELIGIBLE LIST', x, y + 150, 30, 800); }
  let CAPS = null;
  function captions(t) {
    const cp = capAt(CAPS, t); if (!cp) return; c.save(); c.font = F(800, 52); const w = c.measureText(cp.s).width;
    c.fillStyle = 'rgba(3,14,9,.88)'; c.beginPath(); c.roundRect(540 - w / 2 - 30, 1548, w + 60, 82, 10); c.fill(); c.strokeStyle = `rgba(${P.cur},.7)`; c.lineWidth = 2; c.stroke();
    c.fillStyle = P.silk; c.textAlign = 'center'; c.fillText(cp.s, 540, 1607); c.restore();
  }
  function hook(t, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(3,14,9,.82)'; c.fillRect(0, 70, W, 330);
    silk('FSA MONEY', 540, 190, 120, 900); silk("YOU DIDN'T KNOW", 540, 280, 72, 800); silk('YOU COULD SPEND', 540, 360, 72, 800); c.restore(); }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    const [cx, cy, z] = cam(t); c.translate(540, 900); c.scale(z, z); c.translate(-cx, -cy);
    board();
    R.forEach((r) => trace(r.p)); R.forEach((r) => current(r, t));
    pad(SRC[0], SRC[1], 90, seg(t, T.monitor - .3, T.monitor)); silk('$', SRC[0], SRC[1] + 24, 70, 900); silk('FSA · HSA', SRC[0], SRC[1] - 120, 34, 800); silk('J1', SRC[0] - 120, SRC[1] - 70, 26, 700);
    chip(U1[0], U1[1], 300, 170, 'U1', 'BP MONITOR', seg(t, T.monitor + .25, T.monitor + .45), cuffIcon);
    chip(U2[0], U2[1], 300, 170, 'U2', 'THERMOMETER', seg(t, T.thermo + .25, T.thermo + .45), thermoIcon);
    if (t >= T.eligible) { const u = seg(t, T.eligible, T.eligible + .25); silk('✓ ELIGIBLE*', U1[0], U1[1] + 205, 34, 900, 'center', u); }
    if (t >= T.thermo + .3) { const u = seg(t, T.thermo + .3, T.thermo + .55); silk('✓ ELIGIBLE*', U2[0], U2[1] + 205, 34, 900, 'center', u); }
    jumper(t); cap(t); deadlinePad(t);
    silk('* generally · rules vary by plan', 540, 1880, 26, 600, 'center', seg(t, T.rules, T.rules + .3) * (1 - seg(t, T.then - .2, T.then)));
    c.setTransform(1, 0, 0, 1, 0, 0);
    hook(t, 1 - seg(t, T.a - .35, T.a - .1));
    const e = seg(t, T.fsa3 - .1, T.fsa3 + .3); if (e > 0) { hook(t, e); }
    const L = window.LOGO, la = seg(t, T.fsa3 + .4, T.fsa3 + .9); if (L && L.naturalWidth && la > 0) { const lw = 460, lh = lw * L.naturalHeight / L.naturalWidth;
      c.save(); c.globalAlpha = la; c.fillStyle = 'rgba(242,238,225,.96)'; c.beginPath(); c.roundRect(540 - lw / 2 - 28, 1690, lw + 56, lh + 44, 10); c.fill(); c.drawImage(L, 540 - lw / 2, 1712, lw, lh); c.restore(); }
    captions(t);
  }
  CAPS = makeCaps(WORDS, { fix: {}, max: 26 });
  window.render = render; window.DUR = DUR;
  const EV = [];
  R.forEach((r) => EV.push({ t: +r.t0.toFixed(3), type: 'whoosh' }));
  EV.push({ t: T.monitor + .3, type: 'hit' }, { t: T.thermo + .3, type: 'hit' }, { t: T.eligible, type: 'tick' }, { t: T.thermo + .35, type: 'tick' }, { t: T.check, type: 'cut' },
    { t: T.list, type: 'tick' }, { t: T.list + .25, type: 'tick' }, { t: T.list + .5, type: 'tick' }, { t: T.deadline, type: 'knife' }, { t: T.fsa3, type: 'cut' }, { t: T.fsa3 + .6, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

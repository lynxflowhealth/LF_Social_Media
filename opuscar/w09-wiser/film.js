// W9 "Original Medicare now has prior authorization in six states" — Broadcast News Package (vertical, experimental). Fri 11 Dec 2026, 12 PM ET. Voice: Roxie.
// One package system: our own plate (bug, top right), a lower-third strap that carries the spoken line and flips, full-frame
// graphics: a split-flap board (NONE → 6 STATES), a tile-map of the US where the six WISeR states light in the order read,
// a request document whose boxes tick, an EXCLUDED stamp, a question card, then the rundown ticked off. Band wipes between items.
(function () {
  const { c, W, H, seg, lerp, back, eo, eio, ei, F, at, END, text, logo, shake } = B;
  const INK = '#121417', INK2 = '#1B1E23', INK3 = '#22262C', ACC = '#F2CF1D', ACCL = '#F8DE4A', GOLD = '#D4B064', PAPER = '#F4F1E8', OLIVE = '#6E5A1E';
  const T = { has: at('has'), six: at('six'), a: at('a'), wiser: at('wiser'), az: at('arizona'), nj: at('new'), oh: at('ohio'), ok: at('oklahoma'), tx: at('texas'), wa: at('washington'),
    for: at('for'), list: at('list'), provider: at('provider'), approval: at('approval'), procedure: at('procedure'), emergency: at('emergency'), excluded: at('excluded'), live: at('live'), ask: at('ask'),
    list2: at('list', 2), orig2: at('original', 2), prior2: at('prior', 2), six2: at('six', 2), end: END() };
  const DUR = +(T.end + 0.95).toFixed(2);
  const SC = [T.a - .25, T.for - .2, T.emergency - .2, T.live - .2, T.orig2 - .2];
  const CN = 'TallInterTight';
  const cond = (w, s) => F(w, s, 'InterTight');
  // ---- package parts
  function plate(x, y, w, h, label, small = false) { c.save(); c.translate(x, y); const sk = h * .32;
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, ACCL); g.addColorStop(1, '#D8B30C'); c.fillStyle = g; c.beginPath(); c.moveTo(sk, 0); c.lineTo(w, 0); c.lineTo(w - sk, h); c.lineTo(0, h); c.closePath(); c.fill();
    c.fillStyle = INK; c.fillRect(sk * .55, 0, h * .09, h); c.fillStyle = GOLD; c.fillRect(sk * .55 + h * .12, 0, h * .05, h);
    c.fillStyle = INK; c.font = cond(800, h * .44); c.textAlign = 'center'; c.fillText(label, w / 2 + sk * .3, h * .64); c.restore(); }
  function bug(t) { plate(760, 52, 270, 74, 'LF HEALTH'); text('MEDICARE DESK', 1030, 156, F(500, 20, 'DMMono'), GOLD, 'right'); }
  let CAPS = null; let lastCap = null;
  function strap(t) { const cp = capAt(CAPS, t) || lastCap; if (!cp) return; lastCap = cp;
    const y = 1440, u = seg(t, cp.t0 - .02, cp.t0 + .3); const tab = t < SC[0] ? 'MEDICARE · NEW RULE' : t < SC[1] ? 'PILOT · WISeR' : t < SC[2] ? 'HOW IT WORKS' : t < SC[3] ? 'EXCLUDED' : t < SC[4] ? 'WHAT TO DO' : 'RECAP';
    c.fillStyle = ACC; c.fillRect(48, y - 56, 420, 52); text(tab, 68, y - 19, cond(800, 32), INK);
    c.fillStyle = PAPER; c.fillRect(48, y, 860, 124); c.fillStyle = INK; c.fillRect(908, y, 124, 124); c.fillStyle = ACC; c.fillRect(940, y + 30, 60, 64);
    c.save(); c.beginPath(); c.rect(48, y, 860, 124); c.clip(); const dy = (1 - back(u, 1.2)) * 124;
    c.font = cond(800, 50); let s = cp.s; let px = 50; while (c.measureText(s).width > 810 && px > 30) { px -= 2; c.font = cond(800, px); }
    c.fillStyle = INK; c.fillText(s, 76, y + 80 + dy); c.restore();
    text('SOURCE: CMS WISeR FAQ · KFF', 1032, y + 160, F(500, 20, 'DMMono'), GOLD, 'right', .8); }
  function wipe(t) { for (const tc of SC) { const u = seg(t, tc - .15, tc + .15); if (u <= 0 || u >= 1) continue; const x = lerp(-140, W + 40, eio(u));
    c.fillStyle = ACC; c.fillRect(x, 0, 84, H); c.fillStyle = INK; c.fillRect(x + 84, 0, 5, H); c.fillStyle = GOLD; c.fillRect(x + 89, 0, 14, H); } }
  function stamp(s, x, y, px, t0, t, rot = -.14) { const u = seg(t, t0 - .16, t0); if (u <= 0) return; const sc = u < 1 ? lerp(1.9, 1, ei(u)) : 1; c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
    c.font = cond(900, px); const w = c.measureText(s).width; c.fillStyle = ACC; c.fillRect(-w / 2 - 30, -px * .85, w + 60, px * 1.3); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-w / 2 - 18, -px * .85 + 12, w + 36, px * 1.3 - 24);
    c.fillStyle = INK; c.textAlign = 'center'; c.fillText(s, 0, px * .3); c.restore();
    const r = seg(t, t0, t0 + .4); if (r > 0 && r < 1) { c.save(); c.strokeStyle = ACC; c.globalAlpha = 1 - r; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 200 * r + 100, 80 * r + 40, rot, 0, 7); c.stroke(); c.restore(); } }
  // split-flap tile
  function flap(x, y, w, h, a, b, t0, t) { const u = seg(t, t0, t0 + .25); const top = u < .5 ? a : b, bot = u < 1 ? a : b; c.save(); c.font = cond(800, h * .62); c.textAlign = 'center';
    const half = (txt, y0, clipTop) => { c.save(); c.beginPath(); c.rect(x, clipTop ? y : y + h / 2, w, h / 2); c.clip(); c.fillStyle = INK3; c.fillRect(x, y, w, h); c.fillStyle = PAPER; c.fillText(txt, x + w / 2, y + h * .72); c.restore(); };
    half(top === b && u >= .5 ? b : a, y, true); half(u >= 1 ? b : a, y, false); if (u >= .5) half(b, y, true);
    if (u > 0 && u < 1) { const k = Math.cos(u * Math.PI); c.save(); c.translate(0, y + h / 2); c.scale(1, Math.abs(k)); c.translate(0, -(y + h / 2)); half(u < .5 ? a : b, y, u < .5); c.restore(); }
    c.fillStyle = INK; c.fillRect(x, y + h / 2 - 2, w, 4); c.restore(); }
  // tile map
  const GRID = [['', '', '', '', '', '', '', '', 'VT', 'NH', 'ME'], ['WA', 'ID', 'MT', 'ND', 'MN', 'IL', 'WI', 'MI', 'NY', 'RI', 'MA'], ['OR', 'NV', 'WY', 'SD', 'IA', 'IN', 'OH', 'PA', 'NJ', 'CT', ''],
    ['CA', 'UT', 'CO', 'NE', 'MO', 'KY', 'WV', 'VA', 'MD', 'DE', ''], ['', 'AZ', 'NM', 'KS', 'AR', 'TN', 'NC', 'SC', 'DC', '', ''], ['', '', '', 'OK', 'LA', 'MS', 'AL', 'GA', '', '', ''], ['HI', 'AK', '', 'TX', '', '', '', '', 'FL', '', '']];
  const LIT = { AZ: T.az, NJ: T.nj, OH: T.oh, OK: T.ok, TX: T.tx, WA: T.wa };
  function tilemap(t) { const s = 86, g = 6, x0 = (W - 11 * (s + g)) / 2, y0 = 500;
    GRID.forEach((row, r) => row.forEach((st, q) => { if (!st) return; const x = x0 + q * (s + g), y = y0 + r * (s + g), tl = LIT[st], u = tl ? back(seg(t, tl - .1, tl + .2), 2) : 0;
      c.save(); c.translate(x + s / 2, y + s / 2); c.scale(1 + .12 * Math.sin(Math.PI * Math.min(1, u)), 1 + .12 * Math.sin(Math.PI * Math.min(1, u)));
      c.fillStyle = u > .3 ? ACC : INK3; c.fillRect(-s / 2, -s / 2, s, s); c.fillStyle = u > .3 ? INK : '#5B616B'; c.font = cond(700, 28); c.textAlign = 'center'; c.fillText(st, 0, 10); c.restore(); }));
    const n = Object.values(LIT).filter((v) => t >= v).length; text(String(n), 980, 1300, cond(900, 150), ACC, 'right'); text('STATES IN THE PILOT', 980, 1340, F(500, 24, 'DMMono'), GOLD, 'right'); }
  function doc(t) { const u = eo(seg(t, SC[1], SC[1] + .5)), sc = lerp(.08, 1, u), rot = lerp(-.4, -.03, u); c.save(); c.translate(lerp(900, 540, u), lerp(400, 860, u)); c.rotate(rot); c.scale(sc, sc);
    c.fillStyle = PAPER; c.fillRect(-380, -440, 760, 880); c.fillStyle = INK; c.fillRect(-380, -440, 760, 110); text('PRIOR AUTHORIZATION', -340, -372, cond(800, 44), PAPER); text('REQUEST · ORIGINAL MEDICARE · WISeR', -340, -344, F(500, 18, 'DMMono'), GOLD);
    const rows = [['Service on the short list', T.list], ['Provider asks for approval', T.provider + .2], ['Approved before the procedure', T.approval]];
    rows.forEach(([s, t0], i) => { const y = -200 + i * 170; c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-330, y - 40, 56, 56); const k = seg(t, t0, t0 + .2); if (k > 0) { c.strokeStyle = '#D8B30C'; c.lineWidth = 10; c.beginPath(); c.moveTo(-322, y - 14); c.lineTo(-306, y + 4); c.lineTo(lerp(-306, -268, k), lerp(4, -44, k)); c.stroke(); }
      text(s, -240, y, cond(700, 44), INK); c.fillStyle = 'rgba(18,20,23,.12)'; c.fillRect(-240, y + 30, 520, 4); });
    text('a short list of services, not all care', -330, 330, F(500, 28), OLIVE); c.restore(); }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(242,207,29,.05)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(212,176,100,.05)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,.025)'; c.beginPath(); c.moveTo(-200 + i * 380, 0); c.lineTo(-60 + i * 380, 0); c.lineTo(-420 + i * 380 + 900, H); c.lineTo(-560 + i * 380 + 900, H); c.fill(); }
    const sk = shake(t, T.excluded, 12); c.translate(sk[0], sk[1]);
    text('DEC 11 2026 · NATIONAL', 48, 110, F(500, 24, 'DMMono'), GOLD);
    if (t < SC[0]) { text('ORIGINAL MEDICARE', 48, 300, cond(800, 76), PAPER); text('PRIOR AUTHORIZATION', 48, 380, cond(800, 76), ACC);
      ['N', 'O', 'N', 'E'].forEach((ch, i) => { const nb = ['6', ' ', ' ', ' '][i]; flap(70 + i * 230, 520, 210, 300, ch, nb, T.six - .3 + i * .06, t); });
      text('STATES', 540, 960, cond(800, 90), PAPER, 'center', seg(t, T.six, T.six + .2));
      text('2025', 70, 1080, F(500, 28, 'DMMono'), GOLD); text('2026', 900, 1080, F(500, 28, 'DMMono'), GOLD); c.fillStyle = GOLD; c.fillRect(70, 1100, 940 * eo(seg(t, T.has, T.six)), 3); }
    else if (t < SC[1]) { text('PILOT: WISeR', 48, 300, cond(800, 76), PAPER); text('runs through 2031', 48, 360, F(500, 30, 'DMMono'), GOLD, 'left', seg(t, T.wiser, T.wiser + .3)); stamp('WISeR', 820, 330, 60, T.wiser, t); tilemap(t); }
    else if (t < SC[2]) doc(t);
    else if (t < SC[3]) { text('NOT INCLUDED', 48, 300, cond(800, 76), PAPER);
      [['EMERGENCY CARE', T.emergency], ['INPATIENT CARE', at('inpatient')]].forEach(([s, t0], i) => { const u = back(seg(t, t0 - .1, t0 + .25)); c.save(); c.globalAlpha = Math.min(1, u * 2); c.translate(0, (1 - u) * 60);
        c.fillStyle = INK2; c.fillRect(60, 460 + i * 300, 960, 240); c.fillStyle = ACC; c.fillRect(60, 460 + i * 300, 960, 8); text(s, 110, 620 + i * 300, cond(800, 80), PAPER); c.restore(); });
      stamp('EXCLUDED', 640, 1120, 84, T.excluded, t, -.12); }
    else if (t < SC[4]) { c.fillStyle = INK2; c.fillRect(48, 360, 984, 820); c.fillStyle = ACC; c.fillRect(48, 360, 984, 8);
      const q = back(seg(t, SC[3], SC[3] + .3)); text('“', 90, 560, cond(900, 260 * q), ACC);
      text('Live in AZ, NJ, OH,', 110, 640, cond(800, 64), PAPER, 'left', seg(t, T.live - .1, T.live + .1)); text('OK, TX or WA?', 110, 720, cond(800, 64), PAPER, 'left', seg(t, T.live, T.live + .2));
      c.fillStyle = GOLD; c.fillRect(110, 780, 600 * eo(seg(t, T.ask, T.ask + .4)), 4);
      text('Ask your doctor:', 110, 870, cond(700, 56), GOLD, 'left', seg(t, T.ask, T.ask + .2)); text('is my procedure', 110, 960, cond(800, 76), PAPER, 'left', seg(t, T.procedure + 4.5 > 0 ? at('procedure', 2) - .1 : 0, at('procedure', 2) + .1)); text('on the list?', 110, 1050, cond(800, 76), ACC, 'left', seg(t, T.list2 - .1, T.list2 + .1)); }
    else { text('RECAP', 48, 300, cond(800, 76), PAPER);
      [['ORIGINAL MEDICARE', T.orig2], ['PRIOR AUTHORIZATION', T.prior2], ['SIX STATES · WISeR', T.six2]].forEach(([s, t0], i) => { const u = back(seg(t, SC[4] + i * .1, SC[4] + .3 + i * .1)); c.save(); c.globalAlpha = Math.min(1, u * 2); c.translate(0, (1 - u) * 50);
        const y = 420 + i * 170; c.fillStyle = INK2; c.fillRect(48, y, 984, 140); c.fillStyle = ACC; c.fillRect(48, y, 140, 140); text(String(i + 1), 118, y + 100, cond(900, 90), INK, 'center'); text(s, 220, y + 92, cond(800, 56), PAPER);
        const k = seg(t, t0, t0 + .2); if (k > 0) { c.strokeStyle = ACC; c.lineWidth = 10; c.beginPath(); c.moveTo(940, y + 70); c.lineTo(960, y + 92); c.lineTo(lerp(960, 1000, k), y + lerp(92, 40, k)); c.stroke(); } c.restore(); });
      plate(250, 1000, 580, 160, 'LF HEALTH'); logo(320, 1220, 440, seg(t, T.end + .2, T.end + .6), PAPER); }
    c.setTransform(1, 0, 0, 1, 0, 0); bug(t); strap(t); wipe(t);
  }
  CAPS = makeCaps(WORDS, { fix: { 'WISER': 'WISeR' }, max: 34 });
  window.render = render; window.DUR = DUR;
  const EV = [{ t: 0.02, type: 'timp' }];
  SC.forEach((t) => EV.push({ t: +t.toFixed(3), type: 'wipe' }));
  for (let i = 0; i < 4; i++) EV.push({ t: +(T.six - .3 + i * .06).toFixed(3), type: 'flap', n: 4 });
  EV.push({ t: T.wiser, type: 'stamp', d: .2 });
  Object.values(LIT).forEach((v) => EV.push({ t: v, type: 'tick' }));
  EV.push({ t: T.list, type: 'tick' }, { t: T.provider + .2, type: 'tick' }, { t: T.approval, type: 'tick' }, { t: T.excluded, type: 'stamp', d: .3 }, { t: T.ask, type: 'hit' },
    { t: T.orig2, type: 'tick' }, { t: T.prior2, type: 'tick' }, { t: T.six2, type: 'tick' }, { t: T.end + .2, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

// W11 "Don't lose your FSA funds: carryover or grace period?" — Rhythm Game Show (vertical, experimental). Sat 12 Dec 2026, 12 PM ET. Voice: Roxie.
// Flat vector toys on candy sets, every pop on a 120 bpm grid. Two contestants: CARRY (teal) and GRACE (pink). Round 1: coins hop
// from the 2026 box into 2027 (UP TO $680 → ROLLS OVER!). Round 2: month tiles stamp in (+2½ MONTHS → TIME BONUS!). Round 3: one,
// or neither (CHECK YOUR PLAN). Round 4: the 2027 limit $3,500, receipts stack into "pick your amount". Finale: KNOW YOURS! + logo.
(function () {
  const { c, W, H, seg, lerp, back, eo, ei, F, at, END, text, logo } = B;
  const INK = '#1B1620', CREAM = '#FFF6E2', WHITE = '#FFFFFF', YEL = '#FFD23F', TEAL = '#2EC4B6', PINK = '#FF6FA3';
  const SETS = [['#FFB870', '#FFA85A'], ['#4FD1C5', '#45C3B7'], ['#FF9F45', '#FF8F33'], ['#7CC8FF', '#69BAF5'], ['#9B7BFF', '#8D6BF5'], ['#7ED957', '#6FCB48'], ['#22305E', '#2E3E78']];
  const T = { carry: at('carry'), grace: at('grace'), carry2: at('carry', 2), n680: at('$680'), rolls: at('rolls'), next: at('next'), grace2: at('grace', 2), two: at('two'), months: at('months'), spend: at('spend'),
    your: at('your', 2), one: at('one'), neither: at('neither'), and: at('and', 2), n35: at('$3'), so: at('so'), receipts: at('receipts'), pick: at('pick'), amount: at('amount'), carry3: at('carry', 3), know: at('know'), end: END() };
  const DUR = +(T.end + 1.4).toFixed(2), BPM = 120, BT = 60 / BPM;
  const SC = [T.carry - .1, T.carry2 - .15, T.grace2 - .15, T.your - .15, T.and - .1, T.carry3 - .1];
  const SET = (t) => SC.filter((s) => t >= s).length;
  const ph = (t) => (t / BT) % 1, hop = (t, amp = 22, off = 0) => -amp * 4 * ((ph(t + off * BT)) * (1 - ph(t + off * BT)));
  function bg(t, i) { const [a, b] = SETS[i]; c.fillStyle = a; c.fillRect(0, 0, W, H);
    if (i === 6) { c.save(); c.translate(540, 820); c.rotate(t * .3); c.fillStyle = '#E8B93A'; for (let k = 0; k < 16; k++) { c.rotate(Math.PI / 8); c.globalAlpha = .25; c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -170); c.lineTo(1400, 170); c.fill(); } c.restore(); }
    else if (i % 2 === 0) { c.fillStyle = b; const o = (t * 40) % 120; for (let x = -H; x < W + H; x += 120) { c.beginPath(); c.moveTo(x + o, 0); c.lineTo(x + o + 60, 0); c.lineTo(x + o + 60 - H * .6, H); c.lineTo(x + o - H * .6, H); c.fill(); } }
    else { c.fillStyle = 'rgba(255,255,255,.2)'; for (let y = 0; y < H; y += 90) for (let x = (y / 90) % 2 ? 45 : 0; x < W; x += 90) { c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, 1300, W, 260); c.fillStyle = INK; c.fillRect(0, 1296, W, 8); }
  function sh(fn, d = 12) { c.save(); c.translate(d, d); fn(INK, true); c.restore(); fn(null, false); }
  function telop(s, x, y, px, t0, t, fill = WHITE, al = 'center', glyph = true) {
    c.save(); c.font = F(900, px); c.lineJoin = 'round'; const w = c.measureText(s).width; let X = al === 'center' ? x - w / 2 : x;
    for (let i = 0; i < s.length; i++) { const ch = s[i], cw = c.measureText(ch).width, u = t0 <= -1 ? 1 : back(seg(t, t0 + (glyph ? i * .025 : 0), t0 + (glyph ? i * .025 : 0) + .22), 2.2);
      if (u > 0) { c.save(); c.translate(X + cw / 2, y); c.scale(u, u); c.strokeStyle = INK; c.lineWidth = px * .28; c.strokeText(ch, -cw / 2, 0); c.fillStyle = fill; c.fillText(ch, -cw / 2, 0); c.restore(); } X += cw; }
    c.restore(); }
  function card(x, y, w, h, col, t0, t, fn) { const u = back(seg(t, t0, t0 + .25), 1.8); if (u <= 0) return; c.save(); c.translate(x + w / 2, y + h / 2); c.scale(u, u); c.translate(-w / 2, -h / 2);
    c.fillStyle = INK; c.beginPath(); c.roundRect(14, 14, w, h, 30); c.fill(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill(); c.stroke(); if (fn) fn(w, h); c.restore(); }
  function bean(x, y, s, col, name, t, shout = 0, off = 0) { const hy = hop(t, 18, off); c.save(); c.translate(x, y + hy);
    const sq = 1 + .06 * Math.max(0, 1 - ph(t + off * BT) * 6); c.scale(1 / sq, sq);
    c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = INK; c.beginPath(); c.ellipse(10, -s * .5 + 10, s * .42, s * .55, 0, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, -s * .5, s * .42, s * .55, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(0, -s * .3, s * .24, s * .26, 0, 0, 7); c.fill();
    const ay = shout ? -s * .95 : -s * .35; c.beginPath(); c.moveTo(-s * .38, -s * .5); c.lineTo(-s * .62, ay); c.moveTo(s * .38, -s * .5); c.lineTo(s * .62, ay); c.stroke();
    c.fillStyle = WHITE; for (const ex of [-s * .14, s * .14]) { c.beginPath(); c.ellipse(ex, -s * .72, s * .07, s * .1, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex + 3, -s * .7, s * .035, 0, 7); c.fill(); c.fillStyle = WHITE; }
    c.fillStyle = INK; c.beginPath(); if (shout) c.ellipse(0, -s * .52, s * .1, s * .08, 0, 0, 7); else c.arc(0, -s * .56, s * .08, .2, Math.PI - .2); shout ? c.fill() : c.stroke();
    c.restore(); c.save(); c.font = F(900, 30); const w = c.measureText(name).width + 40; c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 + 6, y + 26, w, 50, 12); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.roundRect(x - w / 2, y + 20, w, 50, 12); c.fill(); c.stroke(); c.fillStyle = INK; c.textAlign = 'center'; c.fillText(name, x, y + 56); c.restore(); }
  function coin(x, y, s = 40) { c.save(); c.lineWidth = 6; c.strokeStyle = INK; c.fillStyle = INK; c.beginPath(); c.ellipse(x + 6, y + 6, s, s * .9, 0, 0, 7); c.fill(); c.fillStyle = YEL; c.beginPath(); c.ellipse(x, y, s, s * .9, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.font = F(900, s); c.textAlign = 'center'; c.fillText('$', x, y + s * .35); c.restore(); }
  function burst(x, y, t0, t, col = YEL) { const u = seg(t, t0, t0 + .35); if (u <= 0 || u >= 1) return; c.save(); c.translate(x, y); c.globalAlpha = 1 - u; c.strokeStyle = INK; c.lineWidth = 8; for (let k = 0; k < 12; k++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(80 + u * 60, 0); c.lineTo(140 + u * 120, 0); c.stroke(); } c.restore(); }
  let CAPS = null;
  function plateCap(t) { const cp = capAt(CAPS, t); if (!cp) return; c.save(); c.font = F(900, 50); const w = c.measureText(cp.s).width + 60, x = 540 - w / 2, y = 1600, u = back(seg(t, cp.t0 - .04, cp.t0 + .14), 2);
    c.translate(540, y); c.scale(u, u); c.translate(-540, -y); c.fillStyle = INK; c.beginPath(); c.roundRect(x + 10, y - 50 + 10, w, 90, 20); c.fill(); c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(x, y - 50, w, 90, 20); c.fill(); c.stroke();
    c.fillStyle = INK; c.textAlign = 'center'; c.fillText(cp.s, 540, y + 12); c.restore(); }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); const si = SET(t); bg(t, si);
    const flash = Math.max(...SC.map((s) => 1 - seg(t, s, s + .08)).map((v, i) => (t >= SC[i] ? v : 0))); 
    if (si === 0) { telop("DON'T LOSE", 540, 380, 150, -1, t, WHITE); telop('YOUR FSA', 540, 560, 150, -1, t, YEL); telop('FUNDS!', 540, 740, 150, -1, t, WHITE);
      bean(330, 1290, 230, TEAL, 'CARRY', t); bean(750, 1290, 230, PINK, 'GRACE', t, 0, .5); }
    else if (si === 1) { card(110, 220, 860, 220, CREAM, SC[0], t, (w, h) => { telop('WHICH ONE', w / 2, 100, 84, -1, t, YEL); telop('IS YOURS?', w / 2, 190, 84, -1, t, WHITE); });
      telop('CARRYOVER', 300, 640, 66, T.carry, t, TEAL); telop('or', 540, 640, 50, T.carry + .4, t, WHITE); telop('GRACE', 800, 640, 66, T.grace, t, PINK);
      bean(300, 1290, 250, TEAL, 'CARRY', t, t > T.carry && t < T.carry + .5 ? 1 : 0); bean(780, 1290, 250, PINK, 'GRACE', t, t > T.grace && t < T.grace + .5 ? 1 : 0, .5); }
    else if (si === 2) { card(80, 160, 920, 150, CREAM, SC[1], t, (w) => telop('ROUND 1 · CARRYOVER', w / 2, 100, 64, -1, t, TEAL));
      card(80, 760, 300, 300, '#FFE7B3', SC[1] + .1, t, (w) => telop('2026', w / 2, 270, 56, -1, t, WHITE)); card(700, 760, 300, 300, '#C9F1EC', SC[1] + .2, t, (w) => telop('2027', w / 2, 270, 56, -1, t, WHITE));
      for (let i = 0; i < 6; i++) { const t0 = T.rolls - .1 + i * BT / 2, u = seg(t, t0, t0 + BT); const x = lerp(230, 850, u), y = lerp(880, 880, u) - Math.sin(u * Math.PI) * 300; if (t >= T.n680 - .3) coin(u <= 0 ? 200 + (i % 3) * 50 : x + (u >= 1 ? (i % 3) * 40 - 40 : 0), u <= 0 ? 940 - Math.floor(i / 3) * 50 : u >= 1 ? 960 - Math.floor(i / 3) * 50 : y, 34); }
      telop('UP TO $680', 540, 560, 120, T.n680 - .1, t, YEL); telop('ROLLS OVER!', 540, 1220, 100, T.next, t, WHITE); burst(540, 1190, T.next, t); bean(540, 1290, 0, TEAL, '', t); }
    else if (si === 3) { card(80, 160, 920, 150, CREAM, SC[2], t, (w) => telop('ROUND 2 · GRACE PERIOD', w / 2, 100, 60, -1, t, PINK));
      ['JAN', 'FEB', 'MAR'].forEach((m, i) => { const t0 = T.two - .2 + i * BT; card(90 + i * 310, 640, 280, 300, i === 2 ? '#FFD9E7' : CREAM, t0, t, (w, h) => { telop(m, w / 2, 110, 64, -1, t, PINK); if (i === 2) { c.fillStyle = 'rgba(27,22,32,.18)'; c.fillRect(w / 2, 140, w / 2 - 10, h - 150); telop('½', w / 2, 240, 90, -1, t, WHITE); } else telop('✓', w / 2, 240, 90, -1, t, YEL); }); });
      telop('+2½ MONTHS', 540, 520, 110, T.months - .1, t, YEL); telop('TIME BONUS!', 540, 1180, 100, T.spend, t, WHITE); burst(540, 1150, T.spend, t, PINK); }
    else if (si === 4) { card(80, 160, 920, 150, CREAM, SC[3], t, (w) => telop('ROUND 3 · YOUR PLAN', w / 2, 100, 64, -1, t, '#9B7BFF'));
      [['CARRY-', 'OVER', TEAL, T.one - .1], ['GRACE', 'PERIOD', PINK, T.one + .15], ['NEITHER', '', '#B8B0C8', T.neither - .1]].forEach(([a, b, col, t0], i) => card(70 + i * 320, 520, 290, 360, col, t0, t, (w) => { telop(a, w / 2, 160, 50, -1, t, WHITE); if (b) telop(b, w / 2, 230, 50, -1, t, WHITE); }));
      telop('ONE…', 300, 1060, 90, T.one, t, WHITE); telop('OR NEITHER!', 700, 1060, 90, T.neither, t, YEL); telop('CHECK YOUR PLAN', 540, 1220, 76, Math.min(T.neither + .35, T.and - 1.0), t, WHITE); }
    else if (si === 5) { card(80, 160, 920, 150, CREAM, SC[4], t, (w) => telop('ROUND 4 · 2027 LIMIT', w / 2, 100, 64, -1, t, '#3FA02A'));
      telop('$3,500', 540, 600, 200, T.n35 - .1, t, YEL); telop('you can set aside', 540, 700, 54, T.n35 - .2, t, WHITE, 'center', false);
      for (let i = 0; i < 6; i++) { const t0 = T.receipts - .3 + i * BT / 2, u = ei(seg(t, t0, t0 + .25)); if (u <= 0) continue; const y = lerp(-200, 1180 - i * 46, u); c.save(); c.translate(540 + (i % 2 ? 14 : -14), y); c.rotate((i % 3 - 1) * .06);
        c.fillStyle = INK; c.fillRect(-170 + 8, -22 + 8, 340, 44); c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(-170, -22, 340, 44); c.strokeRect(-170, -22, 340, 44); c.fillStyle = INK; c.fillRect(-140, -6, 180, 10); c.fillRect(80, -6, 60, 10); c.restore(); }
      telop("THIS YEAR'S RECEIPTS", 540, 820, 60, T.receipts - .2, t, WHITE); telop('PICK YOUR AMOUNT!', 540, 960, 84, T.pick, t, YEL); burst(540, 930, T.amount, t); }
    else { telop('CARRYOVER', 540, 420, 120, SC[5], t, TEAL); telop('OR GRACE', 540, 560, 120, SC[5] + .3, t, PINK); telop('PERIOD?', 540, 700, 120, SC[5] + .5, t, WHITE);
      telop('KNOW YOURS!', 540, 900, 130, T.know - .05, t, YEL); burst(540, 860, T.know, t);
      bean(330, 1290, 210, TEAL, 'CARRY', t, t > T.know ? 1 : 0); bean(750, 1290, 210, PINK, 'GRACE', t, t > T.know ? 1 : 0, .5);
      logo(310, 1420, 460, seg(t, T.end, T.end + .3), CREAM); }
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${.45 * flash})`; c.fillRect(0, 0, W, H); }
    if (si !== 6 || t < T.end) plateCap(t);
  }
  CAPS = makeCaps(WORDS, { fix: { 'Carry': 'Carryover', 'over': '', 'over.': '', '$3': '$3,500.', ',500.': '' }, max: 24 });
  window.render = render; window.DUR = DUR;
  const EV = [];
  SC.forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  EV.push({ t: T.carry, type: 'pop' }, { t: T.grace, type: 'pop' }, { t: T.n680 - .1, type: 'hit' });
  for (let i = 0; i < 6; i++) EV.push({ t: +(T.rolls - .1 + i * BT / 2).toFixed(3), type: 'pop' });
  EV.push({ t: T.next, type: 'ding' });
  for (let i = 0; i < 3; i++) EV.push({ t: +(T.two - .2 + i * BT).toFixed(3), type: 'stamp', d: .05 });
  EV.push({ t: T.months - .1, type: 'hit' }, { t: T.spend, type: 'ding' }, { t: T.one - .1, type: 'pop' }, { t: T.one + .15, type: 'pop' }, { t: T.neither - .1, type: 'buzz' }, { t: T.n35 - .1, type: 'hit' });
  for (let i = 0; i < 6; i++) EV.push({ t: +(T.receipts - .05 + i * BT / 2).toFixed(3), type: 'tick' });
  EV.push({ t: T.amount, type: 'ding' }, { t: T.know, type: 'ding' }, { t: T.end, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

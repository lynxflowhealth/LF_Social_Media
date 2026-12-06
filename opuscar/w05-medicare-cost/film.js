// W5 "Medicare just got more expensive" — Dark Tech Keynote (vertical, experimental). Wed 9 Dec 2026, 12 PM ET. Voice: Roxie.
// A near-black stage, hairline 48 px grid, cool glow; the interface is the star: a date chip, one giant number per screen
// (Part B premium $209.40, deductible $292), two snapping tiles for Part D ($700 deductible cap, $2,400 yearly cap), then a
// notification card "Annual Notice of Change" the cursor opens. One accent (signal orange) only for the numbers and the CTA.
(function () {
  const { c, W, H, seg, lerp, back, eo, eio, F, at, END, text, logo } = B;
  const BG = '#07080B', S1c = '#101218', S2c = '#151821', S3c = '#1B1F2A', T1 = '#F2F4F8', T2 = '#A3A9B6', T3 = '#646B7A', ACC = '#FF7A1A', LINE = 'rgba(255,255,255,.08)';
  const T = { on: at('on'), jan: at('january'), partb: at('part'), premium: at('premium'), rises: at('rises'), n209: at('$209'), month: at('month'), deduct: at('deductible'), n292: at('$292'),
    partd: at('part', 3), charge: at('charge'), n700: at('$700'), yearly: at('yearly'), cap: at('cap'), n2400: at('$2400'), read: at('read'), notice: at('notice'), now: at('now'), med2: at('medicare', 2), end: END() };
  const DUR = +(T.end + 2.2).toFixed(2);
  const SC = [T.on - .2, T.partb - .25, at('and', 1) - .1, T.partd - .3, T.read - .3, T.med2 - .2];
  // stage: radial lift, cool glow, vignette, hairline grid (drawn once)
  const stage = document.createElement('canvas'); stage.width = W; stage.height = H; { const s = stage.getContext('2d'); s.fillStyle = BG; s.fillRect(0, 0, W, H);
    let g = s.createRadialGradient(540, 300, 0, 540, 300, 1100); g.addColorStop(0, 'rgba(60,70,95,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = g; s.fillRect(0, 0, W, H);
    g = s.createRadialGradient(880, 1300, 0, 880, 1300, 700); g.addColorStop(0, 'rgba(90,120,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = g; s.fillRect(0, 0, W, H);
    for (let x = 0, i = 0; x <= W; x += 48, i++) { s.fillStyle = i % 4 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.06)'; s.fillRect(x, 0, 1, H); }
    for (let y = 0, i = 0; y <= H; y += 48, i++) { s.fillStyle = i % 4 ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.06)'; s.fillRect(0, y, W, 1); }
    g = s.createRadialGradient(540, 960, 600, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); s.fillStyle = g; s.fillRect(0, 0, W, H); }
  const glow = (col, b) => { c.shadowColor = col; c.shadowBlur = b; };
  function card(x, y, w, h, surf = S2c, r = 28) { c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = surf; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.restore();
    c.strokeStyle = LINE; c.lineWidth = 1; c.beginPath(); c.roundRect(x + .5, y + .5, w - 1, h - 1, r); c.stroke(); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x + r, y + 1, w - 2 * r, 1); }
  // spawn: drop + back-ease onto the grid; retract by a CRT-off squash
  function spawn(t, t0, t1, fn, d = .28) { const u = back(seg(t, t0, t0 + d), 1.3); if (u <= 0) return; const o = t1 ? seg(t, t1 - .18, t1) : 0; if (o >= 1) return;
    c.save(); c.globalAlpha = Math.min(1, u * 2); c.translate(540, 960); c.scale(1, 1 - o * .98); c.translate(-540, -960); c.translate(0, (1 - u) * 40); fn(); c.restore(); }
  function lightSweep(t, t0, y0, y1) { const u = seg(t, t0, t0 + .7); if (u <= 0 || u >= 1) return; const x = lerp(-300, W + 300, eio(u)); const g = c.createLinearGradient(x - 220, 0, x + 220, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); }
  const money = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  function giant(v, x, y, t, t0, d, px = 250, dec = false) { const u = eo(seg(t, t0, t0 + d)), n = dec ? Math.round(v * u * 100) / 100 : Math.round(v * u);
    c.save(); c.font = F(700, px, 'InterTight'); c.textAlign = 'center'; c.letterSpacing = `${-px * .045}px`; glow('rgba(255,122,26,.55)', 50); c.fillStyle = ACC; c.fillText(dec ? '$' + n.toFixed(2) : money(n), x, y); c.restore(); }
  function chip(x, y, s, col = T2, dot = null) { c.save(); c.font = F(500, 26, 'DMMono'); const w = c.measureText(s).width + (dot ? 36 : 0) + 40; c.fillStyle = S3c; c.beginPath(); c.roundRect(x - w / 2, y - 30, w, 52, 26); c.fill(); c.strokeStyle = LINE; c.stroke();
    if (dot) { c.fillStyle = dot; c.beginPath(); c.arc(x - w / 2 + 28, y - 4, 7, 0, 7); c.fill(); } c.fillStyle = col; c.textAlign = 'left'; c.fillText(s, x - w / 2 + 20 + (dot ? 26 : 0), y + 5); c.restore(); }
  function cursor(x, y, press) { c.save(); c.translate(x, y); c.scale(1 - press * .12, 1 - press * .12); c.fillStyle = T1; c.strokeStyle = BG; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.lineTo(12, 34); c.lineTo(22, 56); c.lineTo(30, 52); c.lineTo(20, 31); c.lineTo(36, 31); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  let CAPS = null;
  function toast(t) { const cp = capAt(CAPS, t); if (!cp) return; const u = seg(t, cp.t0 - .05, cp.t0 + .11); c.save(); c.globalAlpha = u; c.font = F(500, 46); const w = c.measureText(cp.s).width, x = 540 - w / 2 - 26, y = 1586 + (1 - u) * 14;
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillStyle = 'rgba(20,23,31,.92)'; c.beginPath(); c.roundRect(x - 28, y - 48, w + 82, 76, 38); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.14)'; c.stroke();
    c.fillStyle = ACC; c.beginPath(); c.arc(x + 4, y - 10, 7, 0, 7); c.fill(); c.fillStyle = T1; c.fillText(cp.s, x + 30, y + 4); c.restore(); }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(stage, 0, 0);
    const z = 1 + .03 * seg(t, 0, DUR); c.translate(540, 900); c.scale(z, z); c.translate(-540, -900);
    if (t < SC[0] + .1) { // hook
      const o = seg(t, SC[0] - .2, SC[0]); c.save(); c.globalAlpha = 1 - o;
      text('MEDICARE · 2027', 96, 560, F(500, 30, 'DMMono'), T3);
      text('Medicare just got', 92, 720, F(700, 104, 'InterTight'), T1); c.save(); glow('rgba(255,122,26,.5)', 40); text('more expensive.', 92, 840, F(700, 104, 'InterTight'), ACC); c.restore();
      text('Part B · Part D · what changes Jan 1', 96, 930, F(500, 38), T2); c.restore(); lightSweep(t, .2, 620, 880);
    }
    if (t >= SC[0] && t < SC[1] + .1) spawn(t, SC[0], SC[1], () => { card(240, 620, 600, 520, S2c, 40); c.fillStyle = ACC; c.fillRect(240, 620, 600, 8);
      text('JAN', 540, 760, F(500, 52, 'DMMono'), T2, 'center'); text('1', 540, 1000, F(700, 260, 'InterTight'), T1, 'center'); text('2027', 540, 1080, F(500, 40, 'DMMono'), T3, 'center'); chip(540, 1260, 'new Medicare amounts take effect', T2, ACC); });
    if (t >= SC[1] && t < SC[2] + .1) { spawn(t, SC[1], SC[2], () => { chip(540, 560, 'PART B · MONTHLY PREMIUM', T2, ACC); }); if (t >= T.n209 - .4 && t < SC[2]) { giant(209.40, 540, 1000, t, T.n209 - .4, .7, 230, true); text('a month', 540, 1100, F(500, 48), T2, 'center', seg(t, T.month - .1, T.month + .1)); lightSweep(t, T.n209 + .3, 800, 1040); } }
    if (t >= SC[2] && t < SC[3] + .1) { spawn(t, SC[2], SC[3], () => { chip(540, 560, 'PART B · YEARLY DEDUCTIBLE', T2, ACC); }); if (t < SC[3]) { giant(292, 540, 1000, t, T.n292 - .35, .5, 280); lightSweep(t, T.n292 + .2, 780, 1040); } }
    if (t >= SC[3] && t < SC[4] + .1) spawn(t, SC[3], SC[4], () => {
      chip(540, 400, 'PART D · DRUG PLANS · 2027', T2, ACC);
      const tile = (y, t0, label, v, sub) => { const u = back(seg(t, t0, t0 + .28), 1.3); if (u <= 0) return; c.save(); c.globalAlpha = Math.min(1, u * 2); c.translate(0, (1 - u) * 60);
        card(120, y, 840, 380, S2c, 36); text(label, 170, y + 80, F(500, 30, 'DMMono'), T2); giant(v, 540, y + 270, t, t0 + .1, .6, 190); text(sub, 540, y + 340, F(500, 34), T3, 'center'); c.restore(); };
      tile(500, T.charge - .2, 'DEDUCTIBLE · UP TO', 700, 'plans can charge up to');
      tile(940, T.yearly - .2, 'OUT-OF-POCKET · YEARLY CAP', 2400, 'then $0 for covered drugs');
    });
    if (t >= SC[4] && t < SC[5] + .1) spawn(t, SC[4], SC[5], () => {
      const u = back(seg(t, SC[4], SC[4] + .35), 1.3); c.save(); c.translate((1 - u) * 600, 0); card(120, 640, 840, 300, S3c, 30);
      c.fillStyle = ACC; c.beginPath(); c.roundRect(160, 690, 84, 84, 20); c.fill(); text('!', 202, 752, F(800, 60), BG, 'center');
      text('Your plan', 280, 716, F(500, 30, 'DMMono'), T3); text('Annual Notice of Change', 280, 770, F(700, 48), T1); text('2027 costs and coverage · check by Dec 31', 280, 830, F(500, 32), T2);
      const press = seg(t, T.now - .1, T.now) * (1 - seg(t, T.now + .05, T.now + .2)); c.fillStyle = press > 0 ? '#FF9A4D' : ACC; c.beginPath(); c.roundRect(680, 860, 240, 58, 29); c.fill(); text('Read now', 800, 899, F(700, 32), BG, 'center'); c.restore();
      const cu = eio(seg(t, T.notice - .3, T.now - .1)); cursor(lerp(900, 790, cu), lerp(1300, 892, cu), press);
      if (t > T.now) { c.save(); c.globalAlpha = 1 - seg(t, T.now, T.now + .5); c.strokeStyle = ACC; c.lineWidth = 3; c.beginPath(); c.arc(800, 889, 20 + 60 * seg(t, T.now, T.now + .5), 0, 7); c.stroke(); c.restore(); } });
    if (t >= SC[5]) { const u = seg(t, SC[5], SC[5] + .3);
      c.save(); c.globalAlpha = u; text('Medicare just got', 92, 720, F(700, 104, 'InterTight'), T1); glow('rgba(255,122,26,.5)', 40); text('more expensive.', 92, 840, F(700, 104, 'InterTight'), ACC); c.restore();
      c.save(); c.globalAlpha = seg(t, T.end, T.end + .3); ['$209.40 / mo  Part B premium', '$292  Part B deductible', '$700  max Part D deductible', '$2,400  Part D yearly cap'].forEach((s, i) => text(s, 96, 960 + i * 56, F(500, 34, 'DMMono'), i % 2 ? T2 : T1)); c.restore();
      logo(96, 1250, 430, seg(t, T.end + .3, T.end + .7), '#F2F4F8'); text('Sources: Federal Register · AARP · GoodRx', 96, 1390, F(500, 26, 'DMMono'), T3, 'left', seg(t, T.end + .3, T.end + .7)); }
    c.setTransform(1, 0, 0, 1, 0, 0); toast(t);
  }
  CAPS = makeCaps(WORDS, { fix: { '$209': '$209.40', '.40': '', '$2400.': '$2,400.' }, max: 32 });
  window.render = render; window.DUR = DUR;
  const EV = [];
  SC.forEach((t) => EV.push({ t: +t.toFixed(3), type: 'pop' }));
  EV.push({ t: T.n209 - .4, type: 'flap', n: 10 }, { t: T.n209 + .3, type: 'hit' }, { t: T.n292 - .35, type: 'flap', n: 8 }, { t: T.n292 + .15, type: 'hit' }, { t: T.charge - .2, type: 'pop' }, { t: T.n700, type: 'hit' },
    { t: T.yearly - .2, type: 'pop' }, { t: T.n2400, type: 'hit' }, { t: T.now, type: 'tick' }, { t: T.end + .3, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

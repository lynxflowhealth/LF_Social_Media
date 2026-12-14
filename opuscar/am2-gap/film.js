// AM2 "Four days out of 365": Stick-figure Explainer (vertical). Tue 15 Dec 2026, 8 AM ET, Instagram. Voice: Roxie.
// A year as 365 dots; the doctor sees 4. The body changes on all of them (accent = data). Between visits, nobody sees it.
(function () {
  const { g, C, W, seg, eo, back, paper, figure, sim, keyed, walk, F, text, title, label, ground, run, node, tag, captions, cam, lerp, header, endCard, shotOf } = ST;
  const WD = window.WORDS, { at, end } = ST.words(WD);
  const T = { four: WD[0][1], doctor: at('doctor'), body: at('body'), d365: at('365'), medicine: at('medicine'), blood: at('blood'), oxygen: at('oxygen'), scale: at('scale'), heart: at('heart'),
    between: at('between'), nobody: at('nobody'), that: at('that'), gap: at('gap'), links: at('links'), exists: at('exists'), end };
  const DUR = +(end + 1.9).toFixed(2), GY = 1350;
  const SH = [0, T.body - .1, T.medicine - .1, T.between - .1, T.that - .1];
  const caps = makeCaps(WD, { max: 26, fix: { links: 'LynxFlow', flow: '', '4.': 'Four.' } });
  const mk = (f, keys, ph, extra) => { const k = keyed(keys, ph); return { ...f, at: sim((t) => (extra ? extra(k(t), t) : k(t)), -.5, DUR + .1) }; };
  const grow = (t, t0) => back(seg(t, t0, t0 + .38), 1.6);
  const fig = (f, t, t0 = -1) => figure(f, f.at(t), grow(t, t0));

  // the year: 365 dots, 25 x 15; four visits
  const COLS = 25, SP = 33, GX = 540 - (COLS - 1) / 2 * SP, GYD = 560;
  const VIS = [37, 128, 219, 310];
  const dot = (i) => [GX + (i % COLS) * SP, GYD + Math.floor(i / COLS) * SP];
  function year(t, mode) {
    for (let i = 0; i < 365; i++) {
      const [x, y] = dot(i), v = VIS.indexOf(i);
      const lit = mode >= 1 && t >= T.d365 - .1 + i * .0035;          // the body changes every day: accent wave
      let col = C.tint, r = 8;
      if (mode === 2) col = v >= 0 ? C.ink : ST.C.tint;
      else if (lit) col = C.sig;
      if (v >= 0 && t >= T.doctor + v * .12) { col = C.ink; r = 12; }
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill();
      if (v >= 0 && t >= T.doctor + v * .12) { g.lineWidth = 4; g.strokeStyle = C.ink; g.beginPath(); g.arc(x, y, 20, 0, 7); g.stroke(); }
    }
  }
  const doc = mk({ x: 540, gy: GY, S: 250 }, [[0, 'rest'], [T.doctor + .1, { ra: 1.2, rb: -.3 }], [T.body, 'rest']], .4);
  const you = mk({ x: 540, gy: GY, S: 250 }, [[0, 'rest'], [T.d365 + .2, 'up'], [T.medicine - .3, 'rest']], 1.9);
  const walker = mk({ x: 0, gy: GY, S: 380 }, [[0, 'rest'], [T.blood + .1, 'rest'], [T.oxygen + .1, { la: -.4, lb: .2, ra: .4, rb: -.2, head: -.2 }], [T.scale + .1, 'slump']], 2.4,
    (p, t) => (t < T.scale + .1 ? walk(p, t, 1.5) : p));
  const pA = mk({ x: 220, gy: GY, S: 360 }, [[0, 'rest'], [T.that + .2, 'rest'], [T.exists, 'up']], 2.9);
  const dB = mk({ x: 860, gy: GY, S: 360 }, [[0, 'rest'], [T.exists + .1, 'up']], .6);

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shotOf(SH, t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .03 * seg(t, t0, t1), W / 2, GY - 400);
    if (i === 0) {
      title(['4 days a year.'], 96, 380, 130, -1, 1e9, t);
      text('That’s how often your doctor might see you.', 96, 470, F(500, 38), C.mute, eo(seg(t, T.doctor - .3, T.doctor)));
      year(t, 0); ground(96, W - 96, GY, 1); fig(doc, t);
      label('Doctor', 540, GY + 70, -1, t, C.ink, 26, 'center');
    } else if (i === 1) {
      title(['Your body changes', 'on all 365.'], 96, 360, 96, SH[1], 1e9, t, [C.ink, C.sig]);
      year(t, 1); ground(96, W - 96, GY, 1); fig(you, t, SH[1]);
      label('You', 540, GY + 70, SH[1], t, C.ink, 26, 'center');
    } else if (i === 2) {
      title(['Meanwhile...'], 96, 380, 110, SH[2], 1e9, t);
      ground(96, W - 96, GY, 1);
      // the next visit is a closed door, far right
      g.save(); g.lineWidth = 7; g.strokeStyle = C.ink; g.fillStyle = C.paper; g.beginPath(); g.rect(880, GY - 380, 130, 380); g.fill(); g.stroke(); g.beginPath(); g.arc(990, GY - 190, 8, 0, 7); g.fillStyle = C.ink; g.fill(); g.restore();
      label('Next visit', 945, GY - 410, SH[2], t, C.mute, 22, 'center');
      walker.x = lerp(170, 640, seg(t, SH[2], T.scale + .2));
      fig(walker, t);
      [[T.blood, 'BLOOD PRESSURE ↑', 300, 640], [T.oxygen, 'OXYGEN ↓', 640, 800], [T.scale, 'WEIGHT ↑ (HEART FAILURE)', 520, 960]].forEach(([tt, s, x, y]) => tag(s, x, y, eo(seg(t, tt - .05, tt + .3))));
      text('?', 945, GY - 470, F(700, 0.1 + 120 * eo(seg(t, T.heart, T.heart + .3))), C.mute, 1, 'center');
    } else if (i === 3) {
      title(['Between visits,', 'nobody sees it.'], 96, 360, 96, SH[3], 1e9, t);
      year(t, 2); ground(96, W - 96, GY, 1);
      const u = eo(seg(t, T.nobody, T.nobody + .4));
      text('361 days unseen', 96, 1150, F(600, 64), C.mute, u);
    } else {
      title(['That gap is why', 'LynxFlow exists.'], 96, 360, 96, SH[4], 1e9, t, [C.ink, C.sig]);
      ground(96, W - 96, GY, 1); fig(pA, t); fig(dB, t);
      label('Patient', 220, GY + 70, -1, t, C.ink, 26, 'center'); label('Care team', 860, GY + 70, -1, t, C.ink, 26, 'center');
      // the gap: a bracket over the line, then the data bridges it
      const bu = eo(seg(t, T.gap - .1, T.gap + .3));
      if (bu > 0) { g.save(); g.globalAlpha = bu; g.lineWidth = 5; g.strokeStyle = C.mute; g.beginPath(); g.moveTo(330, GY - 470); g.lineTo(330, GY - 500); g.lineTo(750, GY - 500); g.lineTo(750, GY - 470); g.stroke(); g.restore(); label('the gap', 540, GY - 530, T.gap - .1, t, C.mute, 24, 'center'); }
      run([[300, GY], [780, GY]], eo(seg(t, T.links - .1, T.exists + .3)));
      [380, 460, 540, 620, 700].forEach((x, k) => node(x, GY, 12, seg(t, T.links - .1, T.exists + .3) > (x - 300) / 480));
      endCard(t, end + .15, 'Part 3 tomorrow: let the readings walk');
    }
    g.restore();
    header(t, 2, i < 4);
    if (t < end + .15) captions(caps, t);
  }
  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  VIS.forEach((v, k) => EV.push({ t: T.doctor + k * .12, type: 'pop' }));
  EV.push({ t: T.d365 - .1, type: 'run', d: 1.3 }, { t: T.blood - .05, type: 'ding' }, { t: T.oxygen - .05, type: 'ding' }, { t: T.scale - .05, type: 'ding' }, { t: T.heart, type: 'q' },
    { t: T.nobody, type: 'q' }, { t: T.links - .1, type: 'run', d: T.exists + .4 - T.links }, { t: T.exists, type: 'lift' }, { t: end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

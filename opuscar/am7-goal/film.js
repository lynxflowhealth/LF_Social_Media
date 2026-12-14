// AM7 "Informed, not buried": Stick-figure Explainer (vertical). Sun 20 Dec 2026, 8 AM ET, Instagram. Voice: Mark.
// Health data rains down and buries you. The goal: collect it, connect it, and if you want, share it with your doctor. Informed. Not buried.
(function () {
  const { g, C, W, seg, eo, back, paper, figure, sim, keyed, F, text, title, label, ground, run, node, tag, captions, cam, lerp, clamp, header, shotOf, line, logo } = ST;
  const WD = window.WORDS, { at, end } = ST.words(WD);
  const T = { lab: at('lab'), dna: at('dna'), allergy: at('allergy'), watches: at('watches'), rings: at('rings'), you: at('you'), generation: at('generation'), and: at('and'),
    work: at('work'), sense: at('sense'), falls: at('falls'), you2: at('you', 2), our: at('our'), goal: at('goal'), collect: at('collect'), connect: at('connect'), you3: at('you', 3),
    share: at('share'), doctor: at('doctor'), informed: at('informed'), not: at('not'), buried: at('buried'), end };
  const DUR = +(end + 2.3).toFixed(2), GY = 1330, PX = 400;
  const SH = [0, T.you - .1, T.and - .1, T.our - .1, T.informed - .1];
  const caps = makeCaps(WD, { max: 26, fix: { lab: 'Lab' } });
  const mk = (f, keys, ph) => { const k = keyed(keys, ph); return { ...f, at: sim(k, -.5, DUR + .1) }; };
  const you = mk({ x: PX, gy: GY, S: 330 }, [[0, 'rest'], [T.watches, 'shrug'], [T.and, 'slump'], [T.collect, 'rest'], [T.informed, 'up']], .5);
  const doc = mk({ x: 930, gy: GY, S: 330 }, [[0, 'rest'], [T.doctor + .2, 'up'], [T.doctor + 1, 'rest']], 1.4);

  // the items: named ones land on their word, the rest keep raining until "falls on you"
  const R = (k) => { const x = Math.sin(k * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const NAMES = [['LAB TESTS', T.lab], ['DNA KIT', T.dna], ['ALLERGY PANEL', T.allergy], ['WATCH', T.watches], ['RING', T.rings]];
  const MORE = ['A1C', 'SLEEP', 'HRV', 'STEPS', 'VITAMIN D', 'CHOLESTEROL', 'BP LOG', 'O₂', 'GENOME', 'WEIGHT', 'RESTING HR', 'IRON'];
  const ITEMS = NAMES.map(([s, t], k) => ({ s, t, k, hot: true })).concat(MORE.map((s, k) => ({ s, t: T.you + k * ((T.falls - T.you) / MORE.length), k: k + 5 })));
  ITEMS.forEach((it, n) => {
    const layer = Math.floor(n / 3);
    it.x = PX + (R(n) - .5) * 380 + (layer % 2) * 30; it.y = GY - 34 - layer * 60 - R(n + 9) * 14; it.r = (R(n + 3) - .5) * .7;
    const a = n / ITEMS.length * Math.PI * 2 - Math.PI / 2; it.rx = 520 + Math.cos(a) * 380; it.ry = 830 + Math.sin(a) * 180;
  });
  function card(s, x, y, rot, hot, a = 1) {
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.lineWidth = 5; g.strokeStyle = C.ink; g.fillStyle = hot ? C.sig : C.paper;
    g.font = F(600, 24); const w = Math.max(120, g.measureText(s).width + 36); g.beginPath(); g.roundRect(-w / 2, -32, w, 64, 10); g.fill(); g.stroke();
    g.fillStyle = hot ? C.paper : C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 2); g.restore();
  }
  function itemsAt(t) {
    const uc = eo(seg(t, T.collect - .2, T.collect + .7));   // collect: the pile rises into a ring
    return ITEMS.map((it) => {
      const f = clamp((t - it.t) / .55); if (f <= 0) return null;
      let x = it.x, y = lerp(-80, it.y, f * f), r = it.r * f;
      if (uc > 0) { x = lerp(it.x, it.rx, uc); y = lerp(it.y, it.ry, uc); r = lerp(it.r, 0, uc); }
      return { ...it, x, y, r };
    }).filter(Boolean);
  }

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shotOf(SH, t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .025 * seg(t, t0, t1), W / 2, GY - 400);
    ground(96, W - 96, GY, 1);
    const P = itemsAt(t);
    // connect: accent lines between neighbours in the ring
    if (i >= 3) {
      const uc = eo(seg(t, T.connect - .1, T.connect + .6));
      if (uc > 0) P.forEach((p, n) => { const q = P[(n + 1) % P.length]; line(p.x, p.y, lerp(p.x, q.x, uc), lerp(p.y, q.y, uc), C.sig, 6); });
    }
    figure(you, you.at(t), 1);
    P.forEach((p) => card(p.s, p.x, p.y, p.r, p.hot && i < 3));
    if (i === 0) {
      label('You', PX, GY + 70, -1, t, C.ink, 26, 'center');
    } else if (i === 1) {
      title(['More health data than', 'any generation before.'], 96, 360, 76, SH[1], 1e9, t);
    } else if (i === 2) {
      title(['Making sense of it', 'falls on you.'], 96, 360, 90, SH[2], 1e9, t, [C.ink, C.sig]);
    } else if (i === 3) {
      title(['Our goal:'], 96, 360, 100, SH[3], 1e9, t);
      [['Collect it.', T.collect], ['Connect it.', T.connect], ['Share it, if you want.', T.share]].forEach(([s, tt], n) => text(s, 96, 450 + n * 62, F(600, 52), n === 1 ? C.sig : C.ink, eo(seg(t, tt - .1, tt + .2))));
      const us = seg(t, T.share, T.doctor + .3);
      if (us > 0) { figure(doc, doc.at(t), back(seg(t, T.share, T.share + .38), 1.6)); label('Your doctor', 930, GY + 70, T.share, t, C.ink, 26, 'center'); run([[900, 830], [990, 830], [990, GY - 330]], eo(us)); }
      label('You', PX, GY + 70, -1, t, C.ink, 26, 'center');
    } else {
      title(['Informed.', 'Not buried.'], 96, 360, 130, SH[4], 1e9, t, [C.ink, C.sig]);
      figure(doc, doc.at(t), 1); run([[900, 830], [990, 830], [990, GY - 330]], 1);
      label('You', PX, GY + 70, -1, t, C.ink, 26, 'center'); label('Your doctor', 930, GY + 70, -1, t, C.ink, 26, 'center');
    }
    g.restore();
    // end card: the series ends with the invitation
    const ue = eo(seg(t, end + .15, end + .6));
    if (ue > 0) {
      g.save(); g.globalAlpha = ue; g.fillStyle = C.paper; g.fillRect(0, 0, W, 1920); g.restore();
      text('Join', 540, 640, F(500, 64), C.mute, ue, 'center'); text('LynxFlow Health', 540, 760, F(700, 110), C.sig, ue, 'center');
      text('Link in bio · lynxflowhealth.com', 540, 860, F(500, 44), C.ink, ue, 'center');
      text('Why we’re building LynxFlow · Part 7 of 7', 540, 1000, F(500, 30), C.mute, ue, 'center');
      logo(W / 2 - 300, 1480, 600, ue);
    }
    header(t, 7, t < end + .15);
    if (t < end + .15) captions(caps, t);
  }
  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  ITEMS.forEach((it) => EV.push({ t: it.t + .55, type: it.hot ? 'ding' : 'pop' }));
  EV.push({ t: T.collect - .2, type: 'lift' }, { t: T.connect - .1, type: 'run', d: .7 }, { t: T.share, type: 'run', d: T.doctor + .3 - T.share }, { t: T.informed, type: 'chord' }, { t: T.buried, type: 'clasp' }, { t: end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

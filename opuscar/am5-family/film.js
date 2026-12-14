// AM5 "For the people you love": Stick-figure Explainer (vertical). Fri 18 Dec 2026, 8 AM ET, Instagram. Voice: Mark.
// LynxFlow Personal: you order mom's devices, she consents, she checks her BP like always, it shows on your dashboard, an optional Sunday summary.
(function () {
  const { g, C, W, seg, eo, back, paper, figure, sim, keyed, F, text, title, label, ground, run, node, tag, captions, cam, lerp, header, endCard, shotOf, box, cuff, dash, envelope, bottle, device, line } = ST;
  const WD = window.WORDS, { at, end } = ST.words(WD);
  const T = { families: at('families'), how: at('how'), mom: at('mom'), pills: at('pills'), today: at('today'), so: at('so'), built: at('built'), links: at('links'), personal: at('personal'),
    you: at('you'), order: at('order'), devices: at('devices'), she: at('she'), gives: at('gives'), consent: at('consent'), checks: at('checks'), blood: at('blood'), always: at('always'),
    it: at('it'), shows: at('shows'), dashboard: at('dashboard'), and: at('and'), choose: at('choose'), summary: at('summary'), sunday: at('sunday'), end };
  const DUR = +(end + 1.9).toFixed(2), GY = 1330, XY = 230, XM = 850;
  const SH = [0, T.so - .1, T.you - .1, T.she - .1, T.checks - .15, T.it - .1, T.and - .1];
  const caps = makeCaps(WD, { max: 26, fix: { "Link's": 'LynxFlow', Flow: '' } });
  const mk = (f, keys, ph, extra) => { const k = keyed(keys, ph); return { ...f, at: sim((t) => (extra ? extra(k(t), t) : k(t)), -.5, DUR + .1) }; };
  const grow = (t, t0) => back(seg(t, t0, t0 + .38), 1.6);
  const fig = (f, t, t0 = -1) => figure(f, f.at(t), grow(t, t0));

  const you = mk({ x: XY, gy: GY, S: 330 }, [[0, 'rest'], [T.how, 'think'], [T.so, 'rest'], [T.order, 'pointR'], [T.devices + .5, 'rest'], [T.dashboard, 'up'], [T.and, 'rest']], .3);
  const mom = mk({ x: XM, gy: GY, S: 300 }, [[0, { lean: .08, bend: .1 }], [T.gives, 'reachR'], [T.consent + .6, 'rest'], [T.checks, { la: -.56, lb: .24, ra: 1.25, rb: .9 }], [T.always + .5, 'rest'], [T.sunday, 'up']], 1.7);
  const gapLine = (t, u) => { for (let k = 0; k < 9; k++) { const x = lerp(XY + 110, XM - 110, k / 8); if (u > k / 9) node(x, GY - 200, 7, false); } };

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shotOf(SH, t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .03 * seg(t, t0, t1), W / 2, GY - 400);
    ground(96, W - 96, GY, 1); fig(you, t); fig(mom, t);
    label('You', XY, GY + 70, -1, t, C.ink, 26, 'center'); label('Mom', XM, GY + 70, -1, t, C.ink, 26, 'center');
    if (i === 0) {
      title(['“How do I know mom', 'took her pills today?”'], 96, 440, 80, -1, 1e9, t, [C.ink, C.ink]);
      text('Families ask us:', 96, 330, F(500, 40), C.mute, eo(seg(t, T.families - .1, T.families + .2)));
      bottle(XM + 150, GY, 150, { s: eo(seg(t, T.pills - .1, T.pills + .2)) });
      gapLine(t, seg(t, T.mom, T.today + .5));
      const u = back(seg(t, T.today, T.today + .35), 1.8); if (u > 0) text('?', 540, GY - 260, F(700, 160 * u), C.sig, Math.min(1, u), 'center');
      label('miles apart', 540, GY - 160, T.today + .2, t, C.mute, 22, 'center');
    } else if (i === 1) {
      title(['So we built', 'LynxFlow Personal.'], 96, 380, 96, SH[1], 1e9, t, [C.ink, C.sig]);
      gapLine(t, 1);
      const u = back(seg(t, T.personal, T.personal + .4), 1.6); if (u > 0) { g.save(); g.translate(540, 900); g.scale(u, u); ST.logo(-220, -60, 440, 1); g.restore(); }
    } else if (i === 2) {
      title(['You order', 'her devices.'], 96, 380, 110, SH[2], 1e9, t);
      gapLine(t, 1);
      const u = seg(t, T.order + .1, T.devices + .7); box(lerp(XY + 140, XM - 150, eo(u)), GY - 10 * Math.sin(u * Math.PI * 6) * (u < 1), 150, { s: eo(seg(t, T.order, T.order + .25)) });
      label('Ships to mom', 540, GY - 300, T.devices, t, C.mute, 24, 'center');
    } else if (i === 3) {
      title(['She gives', 'consent.'], 96, 380, 110, SH[3], 1e9, t, [C.ink, C.sig]);
      gapLine(t, 1); box(XM - 170, GY, 130, { s: 1 });
      device('phone', XM - 40, GY - 520, 180, eo(seg(t, T.gives - .2, T.gives + .1)));
      tag('CONSENT ✓', XM - 40, GY - 680, eo(seg(t, T.consent, T.consent + .3)), C.sig, 40);
    } else if (i === 4) {
      title(['She checks her blood', 'pressure, like always.'], 96, 380, 80, SH[4], 1e9, t);
      gapLine(t, 1); cuff(XM - 190, GY - 190, 180, t > T.blood + .2);
    } else if (i === 5) {
      title(['It shows up on', 'your dashboard.'], 96, 380, 96, SH[5], 1e9, t, [C.ink, C.sig]);
      cuff(XM - 190, GY - 190, 180, true);
      run([[XM - 240, GY - 200], [XY + 110, GY - 200]], eo(seg(t, T.it, T.shows + .4)));
      dash(96, 560, 520, 300, [['Mom · blood pressure', '128/82'], ['Pills today', 'TAKEN']], seg(t, T.shows + .2, T.dashboard + .5), eo(seg(t, T.shows, T.shows + .3)));
      label('Illustrative', 96, 530, T.shows, t, C.mute, 20);
    } else {
      title(['A summary,', 'every Sunday.'], 96, 380, 110, SH[6], 1e9, t, [C.ink, C.sig]);
      text('If you choose.', 96, 600, F(500, 48), C.mute, eo(seg(t, T.choose - .1, T.choose + .2)));
      run([[XM - 120, GY - 200], [XY + 110, GY - 200]], 1);
      const u = seg(t, T.summary, T.sunday + .4);
      if (u > 0) { envelope(lerp(XM - 140, XY + 160, eo(u)), GY - 330 - 40 * Math.sin(u * Math.PI), 140, C.ink, C.sig); label('Sunday summary', lerp(XM - 140, XY + 160, eo(u)), GY - 430 - 40 * Math.sin(u * Math.PI), T.summary, t, C.sig, 24, 'center'); }
      endCard(t, end + .15, 'Part 6 tomorrow: four devices, one place');
    }
    g.restore();
    header(t, 5, i < 6);
    if (t < end + .15) captions(caps, t);
  }
  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  EV.push({ t: T.pills - .1, type: 'pop' }, { t: T.today, type: 'q' }, { t: T.personal, type: 'chord' }, { t: T.order, type: 'pop' }, { t: T.order + .1, type: 'toss' },
    { t: T.gives - .2, type: 'pop' }, { t: T.consent, type: 'ding' }, { t: T.blood + .2, type: 'clasp' }, { t: T.it, type: 'run', d: T.shows + .4 - T.it }, { t: T.shows + .2, type: 'ding' },
    { t: T.summary, type: 'toss' }, { t: T.sunday + .4, type: 'ding' }, { t: end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

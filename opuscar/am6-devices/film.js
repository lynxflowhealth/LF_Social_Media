// AM6 "Four devices, one place": Stick-figure Explainer (vertical). Sat 19 Dec 2026, 8 AM ET, Instagram. Voice: Roxie.
// A runner with a watch, a tracker, a ring and a smart scale: four apps, four opinions. LynxFlow Personal is building one place where it all lands.
(function () {
  const { g, C, W, seg, eo, back, paper, figure, sim, keyed, walk, F, text, title, label, ground, run, node, tag, captions, cam, lerp, header, endCard, shotOf, device, dash, qmark } = ST;
  const WD = window.WORDS, { at, end } = ST.words(WD);
  const T = { meet: at('meet'), runner: at('runner'), watch: at('watch'), tracker: at('tracker'), ring: at('ring'), scale: at('scale'), four: at('four'), apps: at('apps'), four2: at('four', 2),
    opinions: at('opinions'), which: at('which'), right: at('right'), most: at('most'), stop: at('stop'), looking: at('looking'), links: at('links'), personal: at('personal'), building: at('building'),
    one: at('one', 2), place: at('place'), lands: at('lands'), side: at('side'), finally: at('finally'), sense: at('sense'), end };
  const DUR = +(end + 1.9).toFixed(2), GY = 1330, RX = 540;
  const SH = [0, T.four - .1, T.which - .1, T.most - .1, T.links - .1];
  const caps = makeCaps(WD, { max: 26, fix: { Links: 'LynxFlow', Flow: '' } });
  const mk = (f, keys, ph, extra) => { const k = keyed(keys, ph); return { ...f, at: sim((t) => (extra ? extra(k(t), t) : k(t)), -.5, DUR + .1) }; };
  const grow = (t, t0) => back(seg(t, t0, t0 + .38), 1.6);
  const runner = mk({ x: RX, gy: GY, S: 380 }, [[0, 'rest'], [T.which, 'think'], [T.most, 'slump'], [T.lands, 'rest'], [T.sense, 'up']], .6,
    (p, t) => (t < T.which - .2 ? walk(p, t, 2.4, .12) : p));
  // the four devices sit around the runner; each has its own app opinion (illustrative)
  const DEV = [['watch', 'watch', 250, 780, 'SLEEP: GREAT'], ['band', 'tracker', 830, 780, 'SLEEP: POOR'], ['ring', 'ring', 250, 1060, 'SLEEP: 7 H 40'], ['scale', 'scale', 830, 1060, 'SLEEP: 5 H 10']];

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shotOf(SH, t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .03 * seg(t, t0, t1), W / 2, GY - 400);
    ground(96, W - 96, GY, 1);
    const fade = i === 3 ? 1 - .7 * eo(seg(t, T.stop, T.looking + .3)) : 1;
    if (i < 4) DEV.forEach(([k, w, x, y]) => device(k, x, y, 150, fade * eo(seg(t, T[w] - .1, T[w] + .2))));
    if (i === 0) {
      title(['Meet a runner.'], 96, 380, 110, -1, 1e9, t);
      figure(runner, runner.at(t), grow(t, -1));
      DEV.forEach(([k, w, x, y]) => label(w, x, y + 110, T[w] - .1, t, C.ink, 24, 'center'));
    } else if (i === 1) {
      title(['Four apps.', 'Four opinions.'], 96, 360, 110, SH[1], 1e9, t, [C.ink, C.sig]);
      figure(runner, runner.at(t), 1);
      DEV.forEach(([k, w, x, y, s], n) => tag(s, x, y - 120, eo(seg(t, T.apps + n * .25, T.apps + n * .25 + .3)), n % 2 ? C.ink : C.sig, 30));
      label('Same night · illustrative', 540, 600, T.opinions, t, C.mute, 22, 'center');
    } else if (i === 2) {
      title(['Which one', 'is right?'], 96, 360, 120, SH[2], 1e9, t);
      figure(runner, runner.at(t), 1);
      DEV.forEach(([k, w, x, y, s], n) => tag(s, x, y - 120, 1, n % 2 ? C.ink : C.sig, 30));
      [[430, 820], [650, 760], [540, 700]].forEach(([x, y], n) => qmark(x, y, 90, eo(seg(t, T.right + n * .12, T.right + n * .12 + .3))));
    } else if (i === 3) {
      title(['Most people just', 'stop looking.'], 96, 360, 96, SH[3], 1e9, t);
      figure(runner, runner.at(t), 1);
    } else {
      title(['One place where', 'it all lands.'], 96, 360, 96, SH[4], 1e9, t, [C.ink, C.sig]);
      tag('IN THE WORKS', 900, 520, eo(seg(t, T.building, T.building + .3)), C.ink, 24);
      // the four devices slide to the edges, their lines run into one dashboard
      const ux = eo(seg(t, SH[4], SH[4] + .5));
      const P = [[150, 640], [930, 640], [150, 900], [930, 900]];
      DEV.forEach(([k], n) => { device(k, P[n][0], P[n][1], 120, ux); run([[P[n][0] + (n % 2 ? -70 : 70), P[n][1]], [540, P[n][1]]], eo(seg(t, T.one + n * .12, T.lands + .2 + n * .12))); });
      dash(310, 560, 460, 390, [['Sleep', '6 H 25'], ['Resting HR', '54'], ['Weight', '158 lb'], ['Steps', '11,204']], seg(t, T.side - .1, T.finally + .4), eo(seg(t, T.place, T.place + .3)));
      label('Illustrative', 310, 985, T.side, t, C.mute, 20);
      figure(runner, runner.at(t), 1, 1);
      endCard(t, end + .15); text('Part 7 tomorrow: the goal', 540, 1430, F(500, 40), C.mute, eo(seg(t, end + .15, end + .6)), 'center');
    }
    g.restore();
    header(t, 6, t < end + .15);
    if (t < end + .15) captions(caps, t);
  }
  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  ['watch', 'tracker', 'ring', 'scale'].forEach((w) => EV.push({ t: T[w] - .1, type: 'pop' }));
  [0, 1, 2, 3].forEach((n) => EV.push({ t: T.apps + n * .25, type: 'ding' }));
  EV.push({ t: T.right, type: 'q' }, { t: T.stop, type: 'q' }, { t: T.one, type: 'run', d: T.lands + .5 - T.one }, { t: T.side - .1, type: 'clasp' }, { t: T.sense, type: 'lift' }, { t: end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

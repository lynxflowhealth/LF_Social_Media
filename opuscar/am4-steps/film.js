// AM4 "Three steps": Stick-figure Explainer (vertical). Thu 17 Dec 2026, 8 AM ET, Instagram. Voice: Roxie.
// The whole setup: sign up, order from the dashboard, use it. Arrives connected; no pairing, no apps; the reading shows up.
(function () {
  const { g, C, W, seg, eo, back, paper, figure, sim, keyed, F, text, title, label, ground, run, node, tag, captions, cam, lerp, header, endCard, shotOf, box, cuff, scaleProp, dash, strike, device } = ST;
  const WD = window.WORDS, { at, end } = ST.words(WD);
  const T = { whole: at('whole'), s1: at('1'), sign: at('sign'), s2: at('2'), order: at('order'), device: at('device'), dashboard: at('dashboard'), s3: at('3'), use: at('use'),
    arrives: at('arrives'), connected: at('connected'), no: at('no'), pairing: at('pairing'), apps: at('apps'), cuff: at('cuff'), scale: at('scale'),
    reading: at('reading'), shows: at('shows'), up: at('up', 2), thats: at('thats'), seriously: at('seriously'), thats2: at('thats', 2), end };
  const DUR = +(end + 1.9).toFixed(2), GY = 1320;
  const SH = [0, T.s1 - .15, T.s2 - .15, T.s3 - .15, T.no - .1, T.reading - .1, T.thats - .1];
  const caps = makeCaps(WD, { max: 26, fix: { '1.': 'One.', '2.': 'Two.', '3.': 'Three.', Linksflow: 'LynxFlow' } });
  const mk = (f, keys, ph, extra) => { const k = keyed(keys, ph); return { ...f, at: sim((t) => (extra ? extra(k(t), t) : k(t)), -.5, DUR + .1) }; };
  const grow = (t, t0) => back(seg(t, t0, t0 + .38), 1.6);
  const fig = (f, t, t0 = -1) => figure(f, f.at(t), grow(t, t0));
  const big = (n, t0, t) => { const u = back(seg(t, t0, t0 + .35), 1.8); if (u > 0) text(n, 96, 640, F(700, 300 * u), C.sig, Math.min(1, u)); };

  const you0 = mk({ x: 540, gy: GY, S: 360 }, [[0, 'rest'], [T.whole, 'pointR'], [T.s1 - .3, 'rest']], .2);
  const you1 = mk({ x: 760, gy: GY, S: 360 }, [[0, 'rest'], [T.sign, 'reachR'], [T.s2 - .5, 'up']], .9);
  const you2 = mk({ x: 760, gy: GY, S: 360 }, [[0, 'rest'], [T.order, { la: -.56, lb: .24, ra: 1.1, rb: .4 }], [T.dashboard + .3, 'rest']], 1.6);
  const you3 = mk({ x: 700, gy: GY, S: 360 }, [[0, 'rest'], [T.use, 'reachR'], [T.connected, 'up'], [T.connected + .9, 'rest']], 2.1);
  const you4 = mk({ x: 760, gy: GY, S: 360 }, [[0, 'rest'], [T.no, 'shrug'], [T.cuff - .2, 'rest']], .7);
  const you5 = mk({ x: 280, gy: GY, S: 330 }, [[0, 'rest'], [T.reading, 'think'], [T.up, 'up']], 1.3);
  const you6 = mk({ x: 540, gy: GY, S: 380 }, [[0, 'rest'], [T.thats, 'shrug'], [T.seriously, 'up'], [T.thats2, 'shrug']], .4);

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shotOf(SH, t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .03 * seg(t, t0, t1), W / 2, GY - 400);
    if (i === 0) {
      title(['Here’s the', 'whole setup.'], 96, 380, 120, -1, 1e9, t);
      ground(96, W - 96, GY, 1); fig(you0, t);
      ['1', '2', '3'].forEach((n, k) => { const u = back(seg(t, T.setup + k * .15, T.setup + k * .15 + .35), 1.8); if (u > 0) text(n, 200 + k * 340, 900, F(700, 180 * u), k === 0 ? C.sig : C.tint, Math.min(1, u), 'center'); });
    } else if (i === 1) {
      big('1', SH[1], t); title(['Sign up.'], 96, 820, 110, T.sign - .1, 1e9, t);
      ground(96, W - 96, GY, 1); fig(you1, t, SH[1]);
      // a sign-up card on a phone
      device('phone', 420, GY - 190, 260, eo(seg(t, T.sign - .1, T.sign + .2)));
      tag('✓ SIGNED UP', 420, GY - 190, eo(seg(t, at('up') + .2, at('up') + .5)), C.sig, 30);
    } else if (i === 2) {
      big('2', SH[2], t); title(['Order a device.'], 96, 820, 96, T.order - .1, 1e9, t);
      dash(96, 900, 520, 300, [['Blood pressure cuff', 'ORDER'], ['Scale', 'ORDER']], seg(t, T.device, T.dashboard + .2), eo(seg(t, T.device - .2, T.device + .1)));
      ground(96, W - 96, GY, 1); fig(you2, t, SH[2]);
      const u = seg(t, T.dashboard + .1, T.s3 - .3); if (u > 0) box(lerp(400, 900, eo(u)), GY, 150, { s: eo(seg(t, T.dashboard + .1, T.dashboard + .35)) });
    } else if (i === 3) {
      big('3', SH[3], t); title(['Use it.'], 96, 820, 110, T.use - .1, 1e9, t);
      ground(96, W - 96, GY, 1); box(330, GY, 170, { s: 1 - eo(seg(t, T.arrives, T.arrives + .3)) });
      const cu = eo(seg(t, T.arrives, T.arrives + .3)); if (cu > 0) { g.save(); g.globalAlpha = cu; cuff(380, GY - 160, 260, t > T.connected); g.restore(); }
      fig(you3, t, SH[3]);
      tag('ARRIVES CONNECTED', 540, 1000, eo(seg(t, T.connected - .05, T.connected + .3)), C.sig, 40);
    } else if (i === 4) {
      title(['No pairing.', 'No apps.'], 96, 380, 120, SH[4], 1e9, t, [C.ink, C.ink]);
      strike(90, 330, 700, 360, seg(t, T.pairing + .2, T.pairing + .5)); strike(90, 455, 560, 485, seg(t, T.apps + .1, T.apps + .4));
      ground(96, W - 96, GY, 1); fig(you4, t, SH[4]);
      const uc = eo(seg(t, T.cuff - .2, T.cuff + .2)), us = eo(seg(t, T.scale - .2, T.scale + .2));
      if (uc > 0) { g.save(); g.globalAlpha = uc; cuff(300, GY - 430, 240); g.restore(); label('Normal cuff', 300, GY - 250, T.cuff - .2, t, C.ink, 26, 'center'); }
      if (us > 0) { g.save(); g.globalAlpha = us; scaleProp(330, GY, 300); g.restore(); label('Normal scale', 330, GY + 70, T.scale - .2, t, C.ink, 26, 'center'); }
    } else if (i === 5) {
      title(['Your reading', 'simply shows up.'], 96, 360, 96, SH[5], 1e9, t, [C.ink, C.sig]);
      ground(96, W - 96, GY, 1); fig(you5, t, SH[5]); cuff(470, GY - 160, 200, true);
      run([[560, GY - 100], [700, GY - 100], [700, 1080]], eo(seg(t, T.simply, T.shows + .3)));
      dash(560, 640, 430, 420, [['Blood pressure', '122/78'], ['Pulse', '68'], ['Weight', '176 lb']], seg(t, T.shows + .1, T.up + .4), eo(seg(t, T.reading, T.reading + .3)));
      label('Illustrative', 560, 610, T.reading, t, C.mute, 20);
    } else {
      title(['That’s it.'], 96, 380, 140, SH[6], 1e9, t);
      const u = eo(seg(t, T.seriously - .05, T.seriously + .25)); if (u > 0) text('Seriously.', 96, 520, F(600, 80), C.sig, u);
      ground(96, W - 96, GY, 1); fig(you6, t, SH[6]);
      endCard(t, end + .15, 'Part 5 tomorrow: for the people you love');
    }
    g.restore();
    header(t, 4, i < 6);
    if (t < end + .15) captions(caps, t);
  }
  T.setup = at('setup'); T.simply = at('simply');
  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  EV.push({ t: T.setup, type: 'pop' }, { t: T.setup + .15, type: 'pop' }, { t: T.setup + .3, type: 'pop' });
  [SH[1], SH[2], SH[3]].forEach((t) => EV.push({ t: t + .02, type: 'pop' }));
  EV.push({ t: at('up') + .2, type: 'ding' }, { t: T.dashboard + .1, type: 'toss' }, { t: T.arrives, type: 'clasp' }, { t: T.connected - .05, type: 'ding' },
    { t: T.pairing + .2, type: 'q' }, { t: T.apps + .1, type: 'q' }, { t: T.simply, type: 'run', d: T.shows + .3 - T.simply }, { t: T.shows + .1, type: 'ding' },
    { t: T.seriously, type: 'lift' }, { t: end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

// AM3 "Let the readings walk": Stick-figure Explainer (vertical). Wed 16 Dec 2026, 8 AM ET, Instagram. Voice: Mark.
// The readings walk themselves to the doctor: partnership with RPM companies, five readings, the care team, a nurse, no logbook.
(function () {
  const { g, C, W, seg, eo, back, paper, figure, sim, keyed, walk, F, text, title, label, ground, run, node, tag, captions, cam, lerp, header, endCard, shotOf, envelope, scaleProp, strike, line } = ST;
  const WD = window.WORDS, { at, end } = ST.words(WD);
  const T = { readings: at('readings'), walk: at('walk'), doctor: at('doctor'), so: at('so'), teamed: at('teamed'), remote: at('remote'),
    weight: at('weight'), pulse: at('pulse'), oxygen: at('oxygen'), temp: at('temperature'), meds: at('medications'), sent: at('sent'), care: at('care'),
    patient: at('patient'), takes: at('takes'), nurse: at('nurse'), regularly: at('regularly'), no: at('no'), logbook: at('logbook'), no2: at('no', 2), guessing: at('guessing'), end };
  const DUR = +(end + 1.9).toFixed(2), GY = 1300;
  const SH = [0, T.so - .1, T.weight - .1, T.sent - .1, T.patient - .1, T.nurse - .1, T.no - .1];
  const caps = makeCaps(WD, { max: 26 });
  const mk = (f, keys, ph, extra) => { const k = keyed(keys, ph); return { ...f, at: sim((t) => (extra ? extra(k(t), t) : k(t)), -.5, DUR + .1) }; };
  const grow = (t, t0) => back(seg(t, t0, t0 + .38), 1.6);
  const fig = (f, t, t0 = -1, a = 1) => figure(f, f.at(t), grow(t, t0), a);

  // an envelope with two little legs, walking
  function walker(x, y, w, t, moving) {
    const s = moving ? Math.sin(t * 9) : 0;
    line(x - w * .18, y + w * .33, x - w * .18 + 18 * s, y + w * .33 + 46, C.ink, 6);
    line(x + w * .18, y + w * .33, x + w * .18 - 18 * s, y + w * .33 + 46, C.ink, 6);
    envelope(x, y - (moving ? 5 * Math.abs(Math.cos(t * 9)) : 0), w, C.ink, C.sig);
  }
  const pat0 = mk({ x: 200, gy: GY, S: 330 }, [[0, 'rest'], [T.doctor, 'pointR'], [T.so, 'rest']], .3);
  const doc0 = mk({ x: 880, gy: GY, S: 330 }, [[0, 'rest'], [T.doctor + .2, 'shrug']], 1.1);
  const lf = mk({ x: 420, gy: GY, S: 360 }, [[0, 'rest'], [T.teamed, 'reachR']], .5);
  const rpm = mk({ x: 660, gy: GY, S: 360 }, [[0, 'rest'], [T.teamed, { la: -1.2, lb: .3, ra: .56, rb: -.24 }]], 1.7);
  const pat2 = mk({ x: 200, gy: GY, S: 330 }, [[0, 'rest']], .8);
  const team = mk({ x: 880, gy: GY, S: 330 }, [[0, 'rest'], [T.care + .1, 'up'], [T.care + 1, 'rest']], 2.2);
  const onScale = mk({ x: 540, gy: GY - 40, S: 380 }, [[0, 'rest'], [T.takes, 'think'], [T.takes + .9, 'rest']], 1.4);
  const nurse = mk({ x: 760, gy: GY, S: 360 }, [[0, 'rest'], [T.nurse + .2, 'pointL'], [T.regularly + .6, 'rest']], 2.6);
  const pat5 = mk({ x: 300, gy: GY, S: 360 }, [[0, 'rest'], [T.regularly, 'up']], 1.2);
  const calm = mk({ x: 760, gy: GY, S: 360 }, [[0, 'rest'], [T.guessing + .1, 'up']], .2);
  const READ = [['WEIGHT', 'weight', 560], ['PULSE', 'pulse', 660], ['OXYGEN', 'oxygen', 760], ['TEMPERATURE', 'temp', 860], ['MEDICATIONS', 'meds', 960]];

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shotOf(SH, t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .03 * seg(t, t0, t1), W / 2, GY - 400);
    if (i === 0) {
      title(['What if your readings', 'walked themselves', 'to your doctor?'], 96, 360, 84, -1, 1e9, t, [C.ink, C.sig, C.ink]);
      ground(96, W - 96, GY, 1); fig(pat0, t); fig(doc0, t);
      label('You', 200, GY + 70, -1, t, C.ink, 26, 'center'); label('Doctor', 880, GY + 70, -1, t, C.ink, 26, 'center');
      const u = seg(t, T.walk, T.so - .2);
      if (t > T.readings - .1) walker(lerp(300, 760, eo(u)), GY - 80, 110, t, u > 0 && u < 1);
    } else if (i === 1) {
      title(['So we teamed up with', 'remote monitoring', 'companies.'], 96, 360, 84, SH[1], 1e9, t);
      ground(96, W - 96, GY, 1); fig(lf, t, SH[1]); fig(rpm, t, SH[1] + .1);
      label('LynxFlow', 400, GY + 70, SH[1], t, C.sig, 26, 'center'); label('Monitoring partner', 700, GY + 70, SH[1] + .1, t, C.ink, 26, 'center');
      const u = eo(seg(t, T.teamed, T.teamed + .3));
      if (u > 0) text('+', 540, GY - 470, F(700, 120 * u), C.sig, u, 'center');
    } else if (i === 2) {
      title(['Five readings.'], 96, 380, 110, SH[2], 1e9, t);
      ground(96, W - 96, GY, 1); fig(pat2, t, SH[2]); label('You', 200, GY + 70, SH[2], t, C.ink, 26, 'center');
      READ.forEach(([s, k, y]) => tag(s, 660, y, eo(seg(t, T[k] - .05, T[k] + .3)), C.sig, 46));
    } else if (i === 3) {
      title(['Sent straight', 'to the care team.'], 96, 360, 96, SH[3], 1e9, t, [C.ink, C.sig]);
      ground(96, W - 96, GY, 1); fig(pat2, t); fig(team, t, SH[3]);
      label('You', 200, GY + 70, -1, t, C.ink, 26, 'center'); label('Care team', 880, GY + 70, SH[3], t, C.ink, 26, 'center');
      run([[300, GY - 260], [780, GY - 260]], eo(seg(t, T.sent, T.care + .2)));
      READ.forEach(([s], k) => { const u = seg(t, T.sent + k * .18, T.sent + k * .18 + 1.1); if (u > 0 && u < 1) envelope(lerp(300, 780, eo(u)), GY - 330 - 14 * Math.sin(u * Math.PI), 80, C.ink, C.paper); });
      READ.forEach(([s], k) => text(s, 880, GY - 640 + k * 52, F(600, 36), C.sig, eo(seg(t, T.sent + k * .18 + 1, T.sent + k * .18 + 1.3)), 'center', 2));
    } else if (i === 4) {
      title(['The patient just', 'takes the reading.'], 96, 360, 96, SH[4], 1e9, t);
      ground(96, W - 96, GY, 1); scaleProp(540, GY, 300, t > T.reading - .1 || t > T.takes + .3); fig(onScale, t, SH[4]);
      run([[700, GY - 30], [980, GY - 30], [980, GY - 700]], eo(seg(t, T.takes + .3, T.takes + 1.2)));
      text('180 lb', 980, GY - 730, F(600, 44), C.sig, eo(seg(t, T.takes + 1, T.takes + 1.3)), 'center');
      label('Illustrative', 980, GY - 820, T.takes + 1, t, C.mute, 20, 'center');
    } else if (i === 5) {
      title(['A nurse checks in,', 'regularly.'], 96, 360, 96, SH[5], 1e9, t);
      ground(96, W - 96, GY, 1); fig(pat5, t); fig(nurse, t, SH[5]);
      label('You', 300, GY + 70, -1, t, C.ink, 26, 'center'); label('Nurse', 760, GY + 70, SH[5], t, C.sig, 26, 'center');
      ['Week 1', 'Week 2', 'Week 3', 'Week 4'].forEach((s, k) => { const u = eo(seg(t, T.checks + k * .25, T.checks + k * .25 + .3)); if (u > 0) { tag('✓ ' + s, k % 2 ? 760 : 320, 600 + Math.floor(k / 2) * 100, u, k % 2 ? C.ink : C.sig, 40); } });
    } else {
      title(['No logbook.', 'No guessing.'], 96, 360, 120, SH[6], 1e9, t, [C.ink, C.sig]);
      ground(96, W - 96, GY, 1); fig(calm, t, SH[6]); label('You', 760, GY + 70, SH[6], t, C.ink, 26, 'center');
      // the old logbook, struck through
      const ua = eo(seg(t, SH[6], SH[6] + .3));
      g.save(); g.globalAlpha = ua; g.lineWidth = 7; g.strokeStyle = C.ink; g.fillStyle = C.paper; g.beginPath(); g.rect(170, GY - 480, 260, 340); g.fill(); g.stroke();
      for (let k = 0; k < 6; k++) line(200, GY - 420 + k * 46, 400, GY - 420 + k * 46, C.tint, 5);
      g.restore(); text('?', 300, GY - 520, F(700, 90), C.mute, ua, 'center');
      strike(150, GY - 500, 450, GY - 120, seg(t, T.logbook, T.logbook + .3));
      strike(450, GY - 500, 150, GY - 120, seg(t, T.guessing, T.guessing + .3));
      endCard(t, end + .15, 'Part 4 tomorrow: setup in three steps');
    }
    g.restore();
    header(t, 3, i < 6);
    if (t < end + .15) captions(caps, t);
  }
  T.reading = at('reading'); T.checks = at('checks');
  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  EV.push({ t: T.walk, type: 'run', d: 1.6 }, { t: T.doctor, type: 'q' }, { t: T.teamed, type: 'clasp' });
  READ.forEach(([, k]) => EV.push({ t: T[k] - .05, type: 'ding' }));
  READ.forEach((_, k) => EV.push({ t: T.sent + k * .18, type: 'toss' }));
  EV.push({ t: T.takes + .3, type: 'run', d: .9 }, { t: T.takes + 1, type: 'pop' });
  [0, 1, 2, 3].forEach((k) => EV.push({ t: T.checks + k * .25, type: 'pop' }));
  EV.push({ t: T.logbook, type: 'q' }, { t: T.guessing, type: 'q' }, { t: T.guessing + .1, type: 'lift' }, { t: end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

// AM1 "The question": Stick-figure Explainer (vertical). Tue 15 Dec 2026, 8 AM ET, Instagram. Voice: Mark.
// Why we're building LynxFlow, part 1 of 7: a patient's cancer grew; did the oral chemo fail, or was it never taken?
// Nobody could tell -> medication monitoring: the dose becomes data (accent) that runs along the line to the doctor.
(function () {
  const { g, C, W, H, seg, eo, back, paper, figure, sim, keyed, F, text, title, label, ground, run, node, bottle, pill, scan, qmark, tag, captions, logo, cam, lerp, clamp } = ST;
  const WD = window.WORDS;
  const at = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
  const T = {
    doctor: at('doctor'), question: at('question'), flow: at('flow'), patient: at('patients'), cancer: at('cancer'), grew: at('grew'),
    pill: at('pill'), fail: at('fail'), or: at('or'), never: at('never'), bottle: at('bottle'), nobody: at('nobody'), tell: at('tell'),
    doc2: at('doctor', 2), pat2: at('patient'), so: at('so'), built: at('built'), know: at('know'), med: at('medication'), mon: at('monitoring'),
    that: at('that'), day: at('day'), one: at('one', 2), end: WD[WD.length - 1][2],
  };
  const DUR = +(T.end + 1.9).toFixed(2);
  const GY = 1350;                      // ground line
  const SH = [0, T.patient - .12, T.pill - .5, T.nobody - .12, T.so - .1, T.that - .12];
  const shot = (t) => { let i = 0; for (let k = 0; k < SH.length; k++) if (t >= SH[k]) i = k; return i; };
  const caps = makeCaps(WD, { max: 26, fix: { "Link's": 'LynxFlow.', 'Flow.': '' } });

  // ---- figures (each pre-simulated over the whole film) ----
  const P0 = -.5;
  const mk = (f, keys, ph) => ({ ...f, at: sim(keyed(keys, ph), P0, DUR + .1) });
  // S1-S2: the founder (doctor), then the patient
  const doc1 = mk({ x: 290, gy: GY, S: 500 }, [[0, 'rest'], [T.question - .05, 'think'], [T.patient + .2, 'pointR'], [T.grew + .3, 'rest']], .3);
  const pat1 = mk({ x: 800, gy: GY, S: 500 }, [[0, 'rest'], [T.grew, 'slump']], 2.1);
  // S3: two futures, same scan
  const futL = mk({ x: 270, gy: GY, S: 370 }, [[0, 'rest'], [T.pill + .55, { la: -.3, lb: 2.4 }], [T.pill + 1.1, 'slump']], 1.1);
  const futR = mk({ x: 770, gy: GY, S: 370 }, [[0, 'rest'], [T.never + .2, 'slump']], 3.3);
  // S4-S6: doctor, bottle, patient on one line
  const doc2 = mk({ x: 220, gy: GY, S: 450 }, [[0, 'rest'], [T.doc2 - .05, 'shrug'], [T.so, 'rest'], [T.med + .2, 'pointR'], [T.mon + .25, 'up']], .7);
  const pat2 = mk({ x: 860, gy: GY, S: 450 }, [[0, 'slump'], [T.pat2 - .05, 'shrug'], [T.so, 'rest'], [T.know, { ra: .9, rb: -.5 }], [T.mon + .35, 'up']], 2.6);
  const doc3 = mk({ x: 380, gy: GY, S: 430 }, [[0, 'up'], [SH[5] + .6, 'rest'], [T.end + .2, { ra: .9, rb: -1.2, la: -.56 }]], .9);
  const pat3 = mk({ x: 700, gy: GY, S: 430 }, [[0, 'up'], [SH[5] + .6, 'rest'], [T.end + .2, { la: -.9, lb: 1.2 }]], 2.2);
  const grow = (t, t0) => back(seg(t, t0, t0 + .38), 1.6);
  const fig = (f, t, t0 = -1, a = 1) => figure(f, f.at(t), grow(t, t0), a);

  function header(t, i) {
    if (i < 5) logo(96, 96, 300, 1);
    label('Why we’re building LynxFlow · Part 1 of 7', 96, 210, -1, t, C.mute, 26);
  }

  function s1(t) {
    title(['One question', 'started LynxFlow.'], 96, 360, 104, -1, 1e9, t);
    ground(96, W - 96, GY, 1);
    const j = fig(doc1, t);
    label('Our founder · a doctor', doc1.x, GY + 70, .1, t, C.ink, 26, 'center');
    // the question mark: grows over the doctor's head
    const u = back(seg(t, T.question - .05, T.question + .35));
    if (u > 0) text('?', 690, 1050, F(700, 460 * u), C.sig, 1, 'center');
  }
  function s2(t) {
    title(['A patient’s', 'cancer grew.'], 96, 360, 104, SH[1], 1e9, t);
    ground(96, W - 96, GY, 1);
    fig(doc1, t); fig(pat1, t, T.patient - .08);
    label('Doctor', doc1.x, GY + 70, -1, t, C.ink, 26, 'center'); label('Patient', pat1.x, GY + 70, T.patient, t, C.ink, 26, 'center');
    const a = eo(seg(t, T.cancer - .1, T.cancer + .25));
    scan(800, 700, 280 * (0.8 + 0.2 * a), seg(t, T.grew - .1, T.grew + 1.0), a);
    label('Scan', 800, 540, T.cancer, t, C.mute, 22, 'center');
  }
  function s3(t) {
    label('Two stories', 96, 320, SH[2], t, C.mute, 26);
    // left: the pill was taken and failed
    const xl = 290, xr = 790;
    title(['The pill', 'failed?'], 96, 440, 74, T.pill - .3, 1e9, t);
    const ar = eo(seg(t, T.or - .2, T.or + .2));
    title(['It never left', 'the bottle?'], 560, 440, 74, T.or - .1, 1e9, t);
    ST.line(540, 340, 540, GY + 90, C.tint, 4);
    ground(96, 500, GY, 1); ground(580, W - 96, GY, 1);
    // left future: pill flies from bottle to the figure
    bottle(xl + 150, GY, 120, { s: eo(seg(t, SH[2], SH[2] + .3)) });
    const pu = eo(seg(t, T.pill - .1, T.pill + .55));
    if (pu > 0 && pu < 1) pill(lerp(xl + 150, xl + 20, pu), lerp(GY - 150, GY - 250, pu) - Math.sin(pu * Math.PI) * 120, 36, pu * 6);
    fig(futL, t, SH[2] - .05);
    // right future: bottle stays shut with the pills inside
    bottle(xr + 150, GY, 120, { s: eo(seg(t, T.or - .1, T.or + .2)), pills: 4 });
    fig(futR, t, T.or - .15);
    // the same scan on both sides: the mass grows the same way
    const gl = seg(t, T.fail, T.fail + 1.6), gr = seg(t, T.bottle - .2, T.bottle + 1.2);
    scan(xl, 800, 230, gl, eo(seg(t, T.fail - .2, T.fail + .1)));
    scan(xr, 800, 230, gr, eo(seg(t, T.bottle - .4, T.bottle - .1)));
    if (t > T.bottle + .4) text('=', 540, 830, F(600, 110), C.ink, eo(seg(t, T.bottle + .4, T.bottle + .7)), 'center');
  }
  function s4(t, withData) {
    ground(96, W - 96, GY, 1);
    fig(doc2, t, SH[3] - .05); fig(pat2, t, SH[3] + .05);
    label('Doctor', doc2.x, GY + 70, -1, t, C.ink, 26, 'center'); label('Patient', pat2.x, GY + 70, -1, t, C.ink, 26, 'center');
    if (!withData) {
      title(['Nobody', 'could tell.'], 96, 360, 120, SH[3], 1e9, t);
      const q1 = back(seg(t, T.doc2 - .05, T.doc2 + .3)), q2 = back(seg(t, T.pat2 - .05, T.pat2 + .3));
      if (q1 > 0) text('?', doc2.x, 760, F(700, 170 * q1), C.mute, 1, 'center');
      if (q2 > 0) text('?', pat2.x, 760, F(700, 170 * q2), C.mute, 1, 'center');
      bottle(540, GY, 150, { pills: 4 });
      return;
    }
    // S5: the bottle becomes data
    title(['So we built', 'a way to know.'], 96, 360, 104, SH[4], 1e9, t);
    const smart = t >= T.built + .05;
    const open = Math.sin(Math.PI * seg(t, T.know - .1, T.know + .5));
    bottle(540, GY, 150, { pills: 4, smart, open, s: smart ? 1 + .06 * Math.sin(Math.PI * seg(t, T.built + .05, T.built + .35)) : 1 });
    if (smart) label('Smart cap', 540, GY - 250, T.built + .05, t, C.sig, 22, 'center');
    // the dose travels along the ground line to the doctor; nodes fill as it passes
    const ru = eo(seg(t, T.know + .1, T.med + .1));
    run([[540, GY], [doc2.x, GY]], ru);
    [460, 380, 300].forEach((x, k) => node(x, GY, 13, ru > (540 - x) / (540 - doc2.x)));
    tag('DOSE TAKEN · 8:02 AM', doc2.x + 90, 780, eo(seg(t, T.med - .05, T.med + .3)));
    const mu = eo(seg(t, T.med, T.med + .4));
    text('MEDICATION MONITORING', 96, 560, F(600, 46), C.sig, mu, 'left', 3);
  }
  function s6(t) {
    ground(160, W - 160, GY, 1);
    fig(doc3, t); fig(pat3, t);
    run([[pat3.x, GY], [doc3.x, GY]], 1); node(540, GY, 15, true);
    title(['That was', 'day one.'], 96, 360, 140, SH[5], 1e9, t, [C.ink, C.sig]);
    const u = eo(seg(t, T.end + .15, T.end + .6));
    text('Part 2 tomorrow: 4 days out of 365', 96, 700, F(500, 40), C.mute, u);
    logo(W / 2 - 300, 1450, 600, u);
  }

  function render(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); paper();
    const i = shot(t), t0 = SH[i], t1 = i + 1 < SH.length ? SH[i + 1] : DUR;
    g.save(); cam(1 + .035 * seg(t, t0, t1), W / 2, GY - 300);       // slow push in each shot
    if (i === 0) s1(t); else if (i === 1) s2(t); else if (i === 2) s3(t); else if (i === 3) s4(t, false); else if (i === 4) s4(t, true); else s6(t);
    g.restore();
    header(t, i);
    if (i < 5 || t < T.end + .1) captions(caps, t);
  }

  const EV = [];
  SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
  [T.question - .05, T.doc2 - .05, T.pat2 - .05].forEach((t) => EV.push({ t, type: 'q' }));
  [T.patient - .08, SH[2] - .05, T.or - .15].forEach((t) => EV.push({ t, type: 'pop' }));
  EV.push({ t: T.pill - .1, type: 'toss' }, { t: T.built + .05, type: 'clasp' }, { t: T.know + .1, type: 'run', d: T.med - T.know }, { t: T.med - .05, type: 'ding' }, { t: T.mon + .25, type: 'lift' }, { t: SH[5], type: 'chord' }, { t: T.end + .15, type: 'logo' });
  window.DUR = DUR; window.EV = EV; window.render = render;
})();

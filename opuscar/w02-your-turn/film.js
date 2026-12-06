// W2 "You take care of everyone else. Now it's your turn." — Pictogram Motion (vertical). Mon 7 Dec 2026, 7 PM ET. Voice: Mark.
// Cards: the caregiver ringed by the people they look after (hook, title on frame 1) → the caregiver alone, a heart: your turn →
// 63 million (a field of figures) → 1 in 5 (one figure sinks) → three checks with ticks on the words → hook returns + logo + source.
(function () {
  const { pop, at, chip, textBlock, stageDisc, ground, P_, tick, STG, logoPlate, F, CREAM, INK, PAL, E, clamp, inv, rgba, W } = PK;
  const WD = window.WORDS;
  const at_ = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error(w); };
  const T = { now: at_('now'), turn: at_('turn'), m63: at_('63'), amer: at_('americans'), fam: at_('family'), one: at_('one'), five: at_('five'), health: at_('health'), worse: at_('worse'),
    week: at_('this'), check: at_('check'), three: at_('three'), things: at_('things'), bp: at_('blood'), meds: at_('medications'), appt: at_('appointment'), off: at_('putting'),
    you2: at_('you', 3), now2: at_('now', 2), end: WD[WD.length - 1][2] };
  const DUR = +(T.end + 1.8).toFixed(2);
  const Y = PAL.yellow.t[2];

  function hook(ctx, t, lt) {
    const P = ground(ctx, 'navy', 5, lt, 0.55), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    at(ctx, STG.x, STG.y + 40, 100, () => P_.person(ctx, CREAM));
    const ring = [['elder', -230, -150, 0.25], ['small', 235, -120, 0.45], ['person', -210, 200, 0.65], ['small', 220, 210, 0.85]];
    for (const [k, dx, dy, t0] of ring) at(ctx, STG.x + dx, STG.y + dy, 58 * pop(t, t0, 0.35), () => P_[k](ctx, Y, PAL.yellow.t[0]));
    textBlock(ctx, lt, { meta: 'CAREGIVERS  ·  THIS ONE IS FOR YOU', title: 'YOU TAKE CARE', title2: 'OF EVERYONE ELSE.', px: 132, y: 1190, k: -1, fg });
  }
  function turn(ctx, t, lt) {
    const P = ground(ctx, 'yellow', 9, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[4], lt);
    at(ctx, STG.x, STG.y + 40, 118, () => P_.person(ctx, PAL.navy.t[1]));
    at(ctx, STG.x, STG.y + 20, 150 * pop(t, T.turn - 0.1, 0.4), () => P_.heart(ctx, PAL.coral.t[2]));
    textBlock(ctx, lt, { meta: 'NOW', title: "NOW IT'S", title2: 'YOUR TURN.', px: 190, y: 1180, k: -1, fg });
  }
  function m63(ctx, t, lt) {
    const P = ground(ctx, 'coral', 21, lt, 0.3), fg = P.fg;
    // a field of figures fills in row by row: 63 million family caregivers
    const cols = 9, rows = 7, s = 92;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = pop(t, T.m63 + 0.02 * (r * cols + c) * 0.6, 0.3); const x = 540 + (c - (cols - 1) / 2) * s * 1.18, y = 260 + r * s * 1.32;
      at(ctx, x, y, 30 * u, () => P_.small(ctx, (r * cols + c) % 7 === 3 ? Y : CREAM));
    }
    textBlock(ctx, lt, { meta: 'FAMILY CAREGIVERS  ·  U.S.', title: '63 MILLION', px: 210, sub: 'Americans care for family', spx: 50, y: 1270, k: 0.05, fg });
    chip(ctx, 80, 1400, 'AARP · CAREGIVING IN THE U.S. 2025', CREAM, P.t[0], inv(T.amer, T.amer + 0.3, t), 26);
  }
  function oneIn5(ctx, t, lt) {
    const P = ground(ctx, 'sky', 33, lt, 0.45), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    for (let i = 0; i < 5; i++) {
      const x = STG.x + (i - 2) * 132, hit = i === 2, sink = hit ? E.ioExp(inv(T.worse - 0.1, T.worse + 0.4, t)) : 0;
      at(ctx, x, STG.y + 30 + sink * 70, 52 * pop(t, T.one + i * 0.07, 0.3), () => P_.person(ctx, hit && t >= T.health ? PAL.coral.t[1] : CREAM));
      if (hit && t >= T.worse) { const u = E.o3(inv(T.worse, T.worse + 0.35, t)); G.seg(ctx, [x, STG.y - 210], [x, STG.y - 210 + 90 * u], 18, PAL.coral.t[1]); G.poly(ctx, [[x - 34, STG.y - 140 + 90 * u - 70], [x + 34, STG.y - 140 + 90 * u - 70], [x, STG.y - 140 + 90 * u - 20]], PAL.coral.t[1]); }
    }
    textBlock(ctx, lt, { meta: 'THEIR OWN HEALTH', title: '1 IN 5', px: 260, sub: 'say their health got worse', spx: 54, y: 1290, k: 0.02, fg });
    chip(ctx, 80, 1410, 'BECAUSE OF CAREGIVING', CREAM, PAL.navy.t[1], inv(T.worse, T.worse + 0.3, t), 26);
  }
  const CHECKS = [['gauge', 'BLOOD PRESSURE', 'bp'], ['bottle', 'YOUR MEDS', 'meds'], ['calendar', 'THAT APPOINTMENT', 'appt']];
  function checks(ctx, t, lt) {
    const P = ground(ctx, 'teal', 41, lt, 0.5), fg = P.fg;
    CHECKS.forEach(([k, lab, key], i) => {
      const cy = 300 + i * 300, cx = 250, u = pop(t, T.three + i * 0.12, 0.35); if (u <= 0) return;
      stageDisc(ctx, cx, cy, 125 * u, P.t[0], lt);
      at(ctx, cx, cy, (k === 'gauge' ? 88 : 56) * u, () => P_[k](ctx, CREAM, P.t[0]));
      const d = pop(t, T[key], 0.3);
      ctx.save(); ctx.font = F.en(900, 64); ctx.fillStyle = rgba(fg, t >= T[key] ? 1 : 0.45); ctx.fillText(lab, 420, cy + 22); ctx.restore();
      if (d > 0) { G.disc(ctx, cx + 100, cy - 95, 46 * d, Y); tick(ctx, cx + 100, cy - 95, 46, INK, inv(T[key], T[key] + 0.3, t)); }
    });
    textBlock(ctx, lt, { meta: 'THIS WEEK  ·  FOR YOURSELF', title: 'CHECK 3 THINGS', px: 150, y: 1310, k: 0.02, fg });
  }
  function end(ctx, t, lt) {
    const P = ground(ctx, 'navy', 51, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y + 60, 300, P.t[0], lt);
    at(ctx, STG.x, STG.y + 100, 92, () => P_.person(ctx, CREAM));
    at(ctx, STG.x, STG.y + 80, 120 * pop(t, T.now2, 0.4), () => P_.heart(ctx, PAL.coral.t[2]));
    logoPlate(ctx, 120, E.oExp(inv(T.you2 + 0.2, T.you2 + 0.6, t)));
    textBlock(ctx, lt, { meta: 'YOU TAKE CARE OF EVERYONE ELSE.', title: "NOW IT'S", title2: 'YOUR TURN.', px: 190, y: 1180, k: T.now2 - 0.1 - SH[5].t0, k2: T.now2 - SH[5].t0 + 0.05, fg, fg2: Y });
    ctx.save(); ctx.font = F.mono(24); ctx.fillStyle = rgba(fg, 0.75); ctx.fillText('SOURCE: AARP, CAREGIVING IN THE U.S. 2025', 84, 1480); ctx.restore();
  }
  function hud(ctx, t, P, i) {
    if (i === 5) return;
    ctx.save(); ctx.font = F.mono(24); ctx.letterSpacing = '4px'; ctx.fillStyle = rgba(P.fg, 0.8);
    ctx.textAlign = 'left'; ctx.fillText('CAREGIVER CHECK-IN', 64, 92); ctx.textAlign = 'right'; ctx.fillText('LYNXFLOW', W - 64, 92); ctx.restore();
  }
  const SH = [
    { t0: 0, pk: 'navy', draw: hook }, { t0: T.now - 0.08, pk: 'yellow', draw: turn }, { t0: T.m63 - 0.1, pk: 'coral', draw: m63 },
    { t0: T.one - 0.1, pk: 'sky', draw: oneIn5 }, { t0: T.week - 0.1, pk: 'teal', draw: checks }, { t0: T.you2 - 0.08, pk: 'navy', draw: end },
  ];
  const TRANS = { [SH[1].t0]: 'quarter', [SH[2].t0]: 'rows', [SH[3].t0]: 'cols', [SH[4].t0]: 'rows', [SH[5].t0]: 'quarter' };
  const EV = [];
  [0.25, 0.45, 0.65, 0.85, T.turn - 0.1, T.one, T.one + 0.07, T.one + 0.14, T.one + 0.21, T.one + 0.28, T.three, T.three + 0.12, T.three + 0.24, T.now2].forEach((t) => EV.push({ t: +t.toFixed(3), type: 'pop' }));
  for (let k = 0; k < 63; k += 3) EV.push({ t: +(T.m63 + 0.012 * k).toFixed(3), type: 'pop', soft: 1 });
  [T.bp, T.meds, T.appt].forEach((t) => EV.push({ t, type: 'tick' }));
  EV.push({ t: T.worse, type: 'title' }, { t: T.you2 + 0.2, type: 'logo' }, { t: SH[4].t0 + 0.05, type: 'title' }, { t: SH[2].t0 + 0.05, type: 'title' });
  PictoFilm({ DUR, SHOTS: SH, TRANS, EV, hud, caps: makeCaps(WD, { max: 28 }) });
})();

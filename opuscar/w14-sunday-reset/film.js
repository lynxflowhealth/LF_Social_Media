// W14 "You take care of everyone else. Now it's your turn." (Sunday reset) — Pictogram Motion (vertical). Sun 13 Dec 2026, 7 PM ET. Voice: Roxie.
// Hook on frame 1 → your turn → Sunday reset, 3 steps → 01 book it → 02 one number (BP, pulse, weight pop on their words) →
// 03 ask for help → the hook returns + logo.
(function () {
  const { pop, at, chip, textBlock, stageDisc, ground, P_, tick, STG, logoPlate, F, CREAM, INK, PAL, E, clamp, inv, rgba, W } = PK;
  const WD = window.WORDS;
  const at_ = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error(w); };
  const T = { now: at_('now'), turn: at_('turn'), sunday: at_('sunday'), three: at_('three'), steps: at_('steps'), book: at_('book'), appt: at_('appointment'), post: at_('postponing'),
    check: at_('check'), number: at_('number'), blood: at_('blood'), pulse: at_('pulse'), weight: at_('weight'), ask: at_('ask'), person: at_('person'), help: at_('help'), week: at_('week'),
    you2: at_('you', 3), now2: at_('now', 2), end: WD[WD.length - 1][2] };
  const DUR = +(T.end + 1.9).toFixed(2);
  const Y = PAL.yellow.t[2];
  function hook(ctx, t, lt) {
    const P = ground(ctx, 'sky', 3, lt, 0.55), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    at(ctx, STG.x, STG.y + 60, 120, () => P_.house(ctx, CREAM, P.t[0]));
    [['elder', -150, 0.25], ['small', 0, 0.45], ['person', 150, 0.65]].forEach(([k, dx, t0]) => at(ctx, STG.x + dx, STG.y - 230, 46 * pop(t, t0, 0.35), () => P_[k](ctx, PAL.navy.t[1])));
    textBlock(ctx, lt, { meta: 'SUNDAY  ·  THIS ONE IS FOR YOU', title: 'YOU TAKE CARE', title2: 'OF EVERYONE ELSE.', px: 132, y: 1190, k: -1, fg });
  }
  function turn(ctx, t, lt) {
    const P = ground(ctx, 'yellow', 9, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[4], lt);
    at(ctx, STG.x, STG.y + 40, 118, () => P_.person(ctx, PAL.navy.t[1]));
    at(ctx, STG.x, STG.y + 20, 150 * pop(t, T.turn - 0.1, 0.4), () => P_.heart(ctx, PAL.coral.t[2]));
    textBlock(ctx, lt, { meta: 'NOW', title: "NOW IT'S", title2: 'YOUR TURN.', px: 190, y: 1180, k: -1, fg });
  }
  function reset(ctx, t, lt) {
    const P = ground(ctx, 'navy', 15, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    at(ctx, STG.x, STG.y, 130 * pop(t, T.sunday - 0.05, 0.4), () => P_.calendar(ctx, CREAM, PAL.coral.t[2]));
    if (t > T.sunday + 0.2) { const u = pop(t, T.sunday + 0.2, 0.3); G.ring(ctx, STG.x - 78 * 1.3 + 0.52 * 3 * 130 * 0 + 0.78 * 130 * 0.0, STG.y - 5, 0, 0, Y); G.ring(ctx, STG.x + 0.78 * 130 - 0.0, STG.y + 0.37 * 130, 34 * u, 10, Y); }
    for (let i = 0; i < 3; i++) { const u = pop(t, T.three + i * 0.12, 0.3); if (u > 0) { G.disc(ctx, STG.x - 120 + i * 120, STG.y + 290, 44 * u, Y); ctx.save(); ctx.font = F.en(900, 50 * u); ctx.textAlign = 'center'; ctx.fillStyle = INK; ctx.fillText(String(i + 1), STG.x - 120 + i * 120, STG.y + 308); ctx.restore(); } }
    textBlock(ctx, lt, { meta: 'YOUR', title: 'SUNDAY RESET', px: 160, sub: 'three steps', spx: 60, y: 1250, k: 0.02, fg });
  }
  function step(ctx, t, lt, o) {
    const P = ground(ctx, o.pk, o.seed, lt, 0.45), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    o.pic(ctx, t, P);
    textBlock(ctx, lt, { meta: o.meta, title: o.title, px: 170, sub: o.sub, spx: 50, y: 1250, k: 0.02, fg });
    if (o.chip) chip(ctx, 80, 1380, o.chip[0], CREAM, PAL.navy.t[1], inv(o.chip[1], o.chip[1] + 0.3, t), 26);
  }
  const s1 = (ctx, t, lt) => step(ctx, t, lt, { pk: 'teal', seed: 23, meta: 'STEP 01 / 03', title: 'BOOK IT.', sub: 'the appointment you keep postponing', chip: ['DO IT TODAY', T.post],
    pic: (c, t, P) => { at(c, STG.x, STG.y, 130 * pop(t, T.book - 0.05, 0.4), () => P_.calendar(c, CREAM, P.t[0])); const d = pop(t, T.appt, 0.3); if (d > 0) { G.disc(c, STG.x + 170, STG.y - 150, 70 * d, Y); tick(c, STG.x + 170, STG.y - 150, 70, INK, inv(T.appt, T.appt + 0.3, t)); } } });
  const s2 = (ctx, t, lt) => step(ctx, t, lt, { pk: 'coral', seed: 29, meta: 'STEP 02 / 03', title: 'ONE NUMBER', sub: 'for yourself', chip: ['BP · PULSE · OR WEIGHT', T.weight],
    pic: (c, t, P) => { at(c, STG.x - 200, STG.y - 60, 95 * pop(t, T.blood, 0.35), () => P_.gauge(c, CREAM, P.t[0], 0.55)); at(c, STG.x + 190, STG.y - 80, 170 * pop(t, T.pulse, 0.35), () => P_.heart(c, Y)); at(c, STG.x, STG.y + 170, 95 * pop(t, T.weight, 0.35), () => P_.scale(c, CREAM, P.t[0])); } });
  const s3 = (ctx, t, lt) => step(ctx, t, lt, { pk: 'sky', seed: 37, meta: 'STEP 03 / 03', title: 'ASK FOR HELP', sub: 'one person, one thing, this week', chip: ['ONE THING', T.help],
    pic: (c, t, P) => { at(c, STG.x - 120, STG.y + 60, 100 * pop(t, T.ask, 0.35), () => P_.person(c, PAL.navy.t[1])); at(c, STG.x + 130, STG.y + 60, 100 * pop(t, T.person, 0.35), () => P_.person(c, CREAM)); at(c, STG.x + 10, STG.y - 170, 70 * pop(t, T.help, 0.35), () => P_.heart(c, PAL.coral.t[2])); } });
  function end(ctx, t, lt) {
    const P = ground(ctx, 'navy', 51, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y + 60, 300, P.t[0], lt);
    at(ctx, STG.x, STG.y + 100, 92, () => P_.person(ctx, CREAM));
    at(ctx, STG.x, STG.y + 80, 120 * pop(t, T.now2, 0.4), () => P_.heart(ctx, PAL.coral.t[2]));
    logoPlate(ctx, 120, E.oExp(inv(T.you2 + 0.2, T.you2 + 0.6, t)));
    textBlock(ctx, lt, { meta: 'YOU TAKE CARE OF EVERYONE ELSE.', title: "NOW IT'S", title2: 'YOUR TURN.', px: 190, y: 1180, k: T.now2 - 0.1 - SH[6].t0, k2: T.now2 - SH[6].t0 + 0.05, fg, fg2: Y });
    ctx.save(); ctx.font = F.mono(24); ctx.fillStyle = rgba(fg, 0.75); ctx.fillText('SAVE THIS FOR NEXT SUNDAY', 84, 1480); ctx.restore();
  }
  function hud(ctx, t, P, i) {
    if (i === 6) return;
    ctx.save(); ctx.font = F.mono(24); ctx.letterSpacing = '4px'; ctx.fillStyle = rgba(P.fg, 0.8);
    ctx.textAlign = 'left'; ctx.fillText('SUNDAY RESET', 64, 92); ctx.textAlign = 'right'; ctx.fillText(i >= 3 ? `0${i - 2} / 03` : 'LYNXFLOW', W - 64, 92); ctx.restore();
  }
  const SH = [
    { t0: 0, pk: 'sky', draw: hook }, { t0: T.now - 0.08, pk: 'yellow', draw: turn }, { t0: T.sunday - 0.15, pk: 'navy', draw: reset },
    { t0: T.book - 0.12, pk: 'teal', draw: s1 }, { t0: T.check - 0.12, pk: 'coral', draw: s2 }, { t0: T.ask - 0.12, pk: 'sky', draw: s3 },
    { t0: T.you2 - 0.08, pk: 'navy', draw: end },
  ];
  const TRANS = {}; ['quarter', 'rows', 'cols', 'rows', 'cols', 'quarter'].forEach((k, i) => (TRANS[SH[i + 1].t0] = k));
  const EV = [];
  [0.25, 0.45, 0.65, T.turn - 0.1, T.sunday - 0.05, T.three, T.three + 0.12, T.three + 0.24, T.book - 0.05, T.blood, T.pulse, T.weight, T.ask, T.person, T.help, T.now2].forEach((t) => EV.push({ t: +t.toFixed(3), type: 'pop' }));
  EV.push({ t: T.appt, type: 'tick' }, { t: T.you2 + 0.2, type: 'logo' });
  PictoFilm({ DUR, SHOTS: SH, TRANS, EV, hud, caps: makeCaps(WD, { max: 28 }) });
})();

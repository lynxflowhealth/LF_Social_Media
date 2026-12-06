// W10 "You take care of everyone else. Who's checking on you?" — Pictogram Motion (vertical). Fri 11 Dec 2026, 7 PM ET. Voice: Mark.
// Hook on frame 1 → who's checking (a question bubble over the caregiver) → 6 in 10 also hold a job → half hurt financially →
// 10 minutes a week → three checks with ticks on the words → the question returns + logo + source (AARP 2025).
(function () {
  const { pop, at, chip, textBlock, stageDisc, ground, P_, tick, STG, logoPlate, F, CREAM, INK, PAL, E, clamp, inv, rgba, W } = PK;
  const WD = window.WORDS;
  const at_ = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error(w); };
  const T = { who: at_('whos'), you1: at_('you', 2), six: at_('six'), job: at_('job'), half: at_('half'), hurt: at_('hurt'), fin: at_('financially'),
    give: at_('give'), ten: at_('10', 2), minutes: at_('minutes'), check: at_('check'), bp: at_('blood'), pulse: at_('pulse'), refill: at_('refill'), rx: at_('prescriptions'),
    write: at_('write'), help: at_('help'), you3: at_('you', 4), who2: at_('whos', 2), end: WD[WD.length - 1][2] };
  const DUR = +(T.end + 1.8).toFixed(2);
  const Y = PAL.yellow.t[2];
  function hook(ctx, t, lt) {
    const P = ground(ctx, 'teal', 7, lt, 0.55), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    at(ctx, STG.x, STG.y + 40, 100, () => P_.person(ctx, CREAM));
    [['elder', -230, -150, 0.2], ['small', 235, -120, 0.4], ['person', -210, 200, 0.6], ['house', 225, 215, 0.8]].forEach(([k, dx, dy, t0]) => at(ctx, STG.x + dx, STG.y + dy, 56 * pop(t, t0, 0.35), () => P_[k](ctx, Y, PAL.yellow.t[0])));
    textBlock(ctx, lt, { meta: 'CAREGIVERS  ·  A QUESTION FOR YOU', title: 'YOU TAKE CARE', title2: 'OF EVERYONE ELSE.', px: 132, y: 1190, k: -1, fg });
  }
  function who(ctx, t, lt) {
    const P = ground(ctx, 'yellow', 13, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[4], lt);
    at(ctx, STG.x - 40, STG.y + 120, 100, () => P_.person(ctx, PAL.navy.t[1]));
    at(ctx, STG.x + 130, STG.y - 140, 80 * pop(t, T.who + 0.1, 0.4), () => P_.bubble(ctx, PAL.coral.t[2]));
    if (t > T.you1 - 0.2) { ctx.save(); ctx.font = F.en(900, 150); ctx.textAlign = 'center'; ctx.fillStyle = CREAM; const u = pop(t, T.you1 - 0.2, 0.3); ctx.translate(STG.x + 130, STG.y - 120); ctx.scale(u, u); ctx.fillText('?', 0, 50); ctx.restore(); }
    textBlock(ctx, lt, { meta: 'AND YOU?', title: "WHO'S CHECKING", title2: 'ON YOU?', px: 150, y: 1180, k: -1, fg });
  }
  function job(ctx, t, lt) {
    const P = ground(ctx, 'coral', 21, lt, 0.35), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    for (let i = 0; i < 10; i++) {
      const c = i % 5, r = Math.floor(i / 5), x = STG.x + (c - 2) * 118, y = STG.y - 90 + r * 210, has = i < 6;
      at(ctx, x, y, 44 * pop(t, T.six + i * 0.05, 0.3), () => P_.person(ctx, has && t >= T.job - 0.3 ? Y : CREAM));
      if (has) at(ctx, x + 34, y + 60, 24 * pop(t, T.job - 0.3 + i * 0.04, 0.3), () => P_.briefcase(ctx, PAL.navy.t[1], Y));
    }
    textBlock(ctx, lt, { meta: 'FAMILY CAREGIVERS', title: '6 IN 10', px: 250, sub: 'also hold a job', spx: 56, y: 1290, k: 0.02, fg });
    chip(ctx, 80, 1420, 'AARP · CAREGIVING IN THE U.S. 2025', CREAM, P.t[0], inv(T.job, T.job + 0.3, t), 26);
  }
  function money(ctx, t, lt) {
    const P = ground(ctx, 'sky', 31, lt, 0.45), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    const s = pop(t, T.half - 0.05, 0.35), split = E.ioExp(inv(T.hurt, T.hurt + 0.5, t));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, STG.x, 1920); ctx.clip(); at(ctx, STG.x - 40 * split, STG.y + 60 * split, 210 * s, () => P_.coin(ctx, Y, PAL.yellow.t[0])); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(STG.x, 0, 600, 1920); ctx.clip(); at(ctx, STG.x + 40 * split, STG.y - 30 * split, 210 * s, () => P_.coin(ctx, CREAM, PAL.sky.t[3])); ctx.restore();
    textBlock(ctx, lt, { meta: 'THE COST OF CARING', title: 'HALF', px: 280, sub: 'say caregiving hurt them financially', spx: 46, y: 1290, k: 0.02, fg });
  }
  function ten(ctx, t, lt) {
    const P = ground(ctx, 'navy', 41, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    const R = 230, u = E.o3(inv(T.minutes - 0.2, T.minutes + 0.6, t));
    G.disc(ctx, STG.x, STG.y, R, CREAM);
    ctx.fillStyle = Y; ctx.beginPath(); ctx.moveTo(STG.x, STG.y); ctx.arc(STG.x, STG.y, R - 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (10 / 60) * u); ctx.fill();
    for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2; G.seg(ctx, [STG.x + Math.cos(q) * (R - 40), STG.y + Math.sin(q) * (R - 40)], [STG.x + Math.cos(q) * (R - 20), STG.y + Math.sin(q) * (R - 20)], 10, PAL.navy.t[1]); }
    G.seg(ctx, [STG.x, STG.y], [STG.x, STG.y - R + 70], 16, PAL.navy.t[1]); G.disc(ctx, STG.x, STG.y, 18, PAL.navy.t[1]);
    textBlock(ctx, lt, { meta: 'GIVE YOURSELF', title: '10 MINUTES', px: 200, sub: 'a week. Just for you.', spx: 56, y: 1290, k: 0.02, fg });
  }
  const CHECKS = [['gauge', 'BP + PULSE', 'bp'], ['bottle', 'REFILL YOURS', 'refill'], ['pencil', 'ONE THING YOU NEED', 'write']];
  function steps(ctx, t, lt) {
    const P = ground(ctx, 'teal', 45, lt, 0.5), fg = P.fg;
    CHECKS.forEach(([k, lab, key], i) => {
      const cy = 300 + i * 300, cx = 250, u = pop(t, T.check + i * 0.1, 0.35); if (u <= 0) return;
      stageDisc(ctx, cx, cy, 125 * u, P.t[0], lt);
      at(ctx, cx, cy, (k === 'gauge' ? 88 : 60) * u, () => P_[k](ctx, CREAM, k === 'pencil' ? Y : P.t[0]));
      ctx.save(); ctx.font = F.en(900, 62); ctx.fillStyle = rgba(fg, t >= T[key] ? 1 : 0.4); let px = 62; while (ctx.measureText(lab).width > 610) { px -= 2; ctx.font = F.en(900, px); } ctx.fillText(lab, 410, cy + 22); ctx.restore();
      const d = pop(t, T[key], 0.3); if (d > 0) { G.disc(ctx, cx + 100, cy - 95, 46 * d, Y); tick(ctx, cx + 100, cy - 95, 46, INK, inv(T[key], T[key] + 0.3, t)); }
    });
    textBlock(ctx, lt, { meta: '10 MINUTES  ·  EVERY WEEK', title: 'YOUR CHECK-IN', px: 150, y: 1310, k: 0.02, fg });
  }
  function end(ctx, t, lt) {
    const P = ground(ctx, 'coral', 51, lt, 0.5), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y + 60, 300, P.t[0], lt);
    at(ctx, STG.x - 40, STG.y + 160, 86, () => P_.person(ctx, CREAM));
    at(ctx, STG.x + 120, STG.y - 40, 64 * pop(t, T.who2, 0.4), () => P_.bubble(ctx, Y));
    logoPlate(ctx, 120, E.oExp(inv(T.you3 + 0.2, T.you3 + 0.6, t)));
    textBlock(ctx, lt, { meta: 'YOU TAKE CARE OF EVERYONE ELSE.', title: "WHO'S CHECKING", title2: 'ON YOU?', px: 150, y: 1180, k: T.who2 - 0.1 - SH[6].t0, k2: T.who2 - SH[6].t0 + 0.1, fg, fg2: Y });
    ctx.save(); ctx.font = F.mono(24); ctx.fillStyle = rgba(fg, 0.8); ctx.fillText('SOURCE: AARP, CAREGIVING IN THE U.S. 2025', 84, 1480); ctx.restore();
  }
  function hud(ctx, t, P, i) {
    if (i === 6) return;
    ctx.save(); ctx.font = F.mono(24); ctx.letterSpacing = '4px'; ctx.fillStyle = rgba(P.fg, 0.8);
    ctx.textAlign = 'left'; ctx.fillText('CAREGIVER CHECK-IN', 64, 92); ctx.textAlign = 'right'; ctx.fillText('LYNXFLOW', W - 64, 92); ctx.restore();
  }
  const SH = [
    { t0: 0, pk: 'teal', draw: hook }, { t0: T.who - 0.08, pk: 'yellow', draw: who }, { t0: T.six - 0.1, pk: 'coral', draw: job },
    { t0: T.half - 0.12, pk: 'sky', draw: money }, { t0: T.give - 0.1, pk: 'navy', draw: ten }, { t0: T.check - 0.12, pk: 'teal', draw: steps },
    { t0: T.you3 - 0.08, pk: 'coral', draw: end },
  ];
  const TRANS = {}; ['quarter', 'rows', 'cols', 'rows', 'cols', 'quarter'].forEach((k, i) => (TRANS[SH[i + 1].t0] = k));
  const EV = [];
  [0.2, 0.4, 0.6, 0.8, T.who + 0.1, T.you1 - 0.2, T.half - 0.05, T.who2].forEach((t) => EV.push({ t: +t.toFixed(3), type: 'pop' }));
  for (let i = 0; i < 10; i++) EV.push({ t: +(T.six + i * 0.05).toFixed(3), type: 'pop', soft: 1 });
  [T.bp, T.refill, T.write].forEach((t) => EV.push({ t, type: 'tick' }));
  EV.push({ t: T.hurt, type: 'title' }, { t: T.minutes - 0.2, type: 'write', d: 0.8 }, { t: T.you3 + 0.2, type: 'logo' });
  PictoFilm({ DUR, SHOTS: SH, TRANS, EV, hud, caps: makeCaps(WD, { max: 28 }) });
})();

// W3 "Your health insurance deadline is seven days away" — Swiss Motion Graphics (vertical). Tue 8 Dec 2026, 12 PM ET. Voice: Roxie.
// The system is a December calendar on the 6-col grid. Frame 1: a giant 7 + "days left". Signal colour = the deadline only.
// Calendar: today (Tue 8) to Mon 15 fill as a count; 15 is boxed in signal on "15th"; Jan 1 coverage. Then the premium-help
// knife cut, auto-renew struck out, compare three plans, the state footnote, and the end: December 15. Seven days. Logo + sources.
(function () {
  const { c, W, PAGE, INK, G1, G2, SIG, seg, bez, snap, F, M, colX, rise, fit, rule, block, strike, check, logo, header, captions, word } = SW;
  const T = { gov: word('healthcare'), sign: word('sign'), dec: word('december'), d15: word('15th'), jan: word('january'), the: word('the'), extra: word('extra'), ended: word('ended'),
    so: word('so'), more: word('more'), dont: word('dont'), auto: word('auto'), compare: word('compare'), first: word('first'), some: word('some'), later: word('later'),
    dec2: word('december', 2), seven2: word('seven', 2), end: window.WORDS[window.WORDS.length - 1][2] };
  const DUR = +(T.end + 2.1).toFixed(2);
  const S1 = T.gov - 0.25, S2 = T.the - 0.25, S3 = T.dont - 0.2, S4 = T.dec2 - 0.25;
  function scene(t) {
    c.fillStyle = PAGE; c.fillRect(0, 0, W, 1920);
    header(t, 'Health insurance', 'Marketplace · 2027');
    c.save(); c.translate(0, 170);
    // 1 · hook: a giant 7 (set on frame 1)
    if (t < S1 + 0.2) {
      const out = [S1 - 0.05];
      rise('7', M - 30, 1020, F(900, 860), -1, t, SIG, 0.3, out);
      rise('days left', colX(3) + 10, 640, F(800, 92), -1, t, INK, 0.3, out);
      rise('to pick a plan', colX(3) + 14, 720, F(500, 44), -1, t, INK, 0.3, out);
      rule(colX(3) + 14, 770, 430, -1, t);
      rise('for coverage', colX(3) + 14, 830, F(500, 44), -1, t, G2, 0.3, out);
      rise('from January 1', colX(3) + 14, 884, F(500, 44), -1, t, G2, 0.3, out);
      rise('YOUR HEALTH INSURANCE', M, 1190, F(800, 64), -1, t, INK, 0.3, out);
      rise('DEADLINE', M, 1270, F(800, 64), -1, t, INK, 0.3, out);
    }
    // 2 · the calendar
    if (t >= S1 && t < S2 + 0.25) {
      const out = [S2 - 0.1];
      rise('HealthCare.gov', M - 4, 330, F(800, 104), S1 + 0.05, t, INK, 0.3, out);
      rise('sign up by', M, 410, F(500, 40), T.sign, t, G2, 0.25, out);
      rise('December 2026', colX(3), 410, F(700, 40), T.sign + 0.1, t, INK, 0.25, out);
      const x0 = M, y0 = 470, cw = (1080 - 2 * M) / 7, ch = 112, gone = bez(seg(t, S2 - 0.1, S2 + 0.15));
      'SMTWTFS'.split('').forEach((d, i) => rise(d, x0 + i * cw + 10, y0 + 40, F(700, 26), S1 + 0.1 + i * 0.03, t, G2, 0.2, out));
      for (let d = 1; d <= 31; d++) {
        const p = d + 1, col = p % 7, row = Math.floor(p / 7), x = x0 + col * cw, y = y0 + 60 + row * ch;       // Dec 1, 2026 is a Tuesday
        const tA = S1 + 0.15 + (row * 7 + col) * 0.012, a = snap(t, tA, 0.2) * (1 - gone); if (a <= 0) continue;
        const inRun = d >= 8 && d <= 15, run = inRun ? snap(t, T.sign + 0.1 + (d - 8) * 0.07, 0.15) : 0;
        c.save(); c.globalAlpha = a;
        if (run > 0) { c.fillStyle = d === 15 ? SIG : INK; c.fillRect(x + 4, y + 4, (cw - 8) * run, ch - 8); }
        if (d === 15 && t >= T.d15) { c.strokeStyle = SIG; c.lineWidth = 8; const u = bez(seg(t, T.d15, T.d15 + 0.25)); c.strokeRect(x - 6, y - 6, cw + 12, (ch + 12) * u); }
        c.fillStyle = run > 0.5 ? PAGE : INK; c.font = F(d === 15 ? 900 : 600, d === 15 ? 52 : 38); c.textBaseline = 'alphabetic'; c.fillText(String(d), x + 14, y + 58);
        if (d === 8) { c.font = F(700, 18); c.fillText('TODAY', x + 14, y + 92); }
        if (d === 15 && run > 0.5) { c.font = F(800, 18); c.fillText('DEADLINE', x + 14, y + 92); }
        c.restore();
      }
      if (t >= T.jan - 0.2) { rule(M, 1200, 1080 - 2 * M, T.jan - 0.2, t, 0.3); rise('coverage starts', M, 1268, F(500, 44), T.jan - 0.1, t, INK, 0.25, out); rise('January 1', colX(3) + 10, 1268, F(800, 60), T.jan, t, SIG, 0.25, out); }
    }
    // 3 · the premium help ended: two bars, last year vs this year (illustrative)
    if (t >= S2 && t < S3 + 0.25) {
      const out = [S3 - 0.1];
      rise('The extra', M - 4, 340, F(800, 110), S2 + 0.05, t, INK, 0.3, out);
      rise('premium help', M - 4, 456, F(800, 110), S2 + 0.15, t, INK, 0.3, out);
      strike(M - 10, 418, 1080 - 2 * M + 20, T.ended, t);
      rise('has ended.', M, 540, F(600, 52), T.ended, t, SIG, 0.25, out);
      rise('YOUR PREMIUM', M, 720, F(700, 26), T.so, t, G2, 0.25, out);
      rise('2026', M, 800, F(700, 34), T.so, t, INK, 0.25, out);
      block(colX(1), 768, 420, 48, T.so + 0.1, t, INK);
      rise('2027', M, 890, F(700, 34), T.so + 0.2, t, INK, 0.25, out);
      const u = bez(seg(t, T.more - 0.3, T.more + 0.3)); if (u > 0 && t < S3 - 0.1) { c.fillStyle = SIG; c.fillRect(colX(1), 858, (420 + 330 * u), 48); c.font = F(900, 40); c.fillStyle = PAGE; c.fillText('?', colX(1) + 420 + 330 * u - 40, 896); }
      rise('may cost more', colX(1), 980, F(800, 56), T.more, t, INK, 0.25, out);
      rise('illustrative, no amounts', colX(1), 1030, F(500, 24), T.more, t, G2, 0.25, out);
    }
    // 4 · don't auto-renew: compare
    if (t >= S3 && t < S4 + 0.25) {
      const out = [S4 - 0.1];
      rise("Don't just", M - 4, 330, F(600, 60), S3 + 0.05, t, INK, 0.3, out);
      const w = rise('auto-renew.', M - 6, 490, F(900, fit('auto-renew.', 900, 170, 940)), T.auto - 0.1, t, INK, 0.3, out);
      strike(M - 14, 440, w + 28, T.auto + 0.35, t, SIG, 18);
      rise('Compare plans first.', M - 4, 660, F(800, 82), T.compare, t, INK, 0.3, out);
      ['Plan A', 'Plan B', 'Plan C'].forEach((p, i) => {
        const y = 760 + i * 120, tA = T.compare + 0.2 + i * 0.12;
        if (t < S4 - 0.1) { rule(M, y, 1080 - 2 * M, tA - 0.2, t, 0.25); rise(p, M, y + 76, F(700, 52), tA, t, INK, 0.25, out); rise(['premium', 'deductible', 'your doctors · your drugs'][i], colX(2), y + 76, F(500, 40), tA + 0.05, t, G2, 0.25, out); }
      });
      if (t >= T.some - 0.1) { rule(M, 1150, 1080 - 2 * M, T.some - 0.1, t); rise('* Some states have later deadlines.', M, 1210, F(600, 40), T.some, t, INK, 0.25, out); rise('Check your state marketplace.', M, 1262, F(500, 36), T.later, t, G2, 0.25, out); }
    }
    // 5 · end
    if (t >= S4) {
      rise('December', M - 4, 560, F(900, 170), S4 + 0.05, t, INK);
      rise('15.', M - 8, 760, F(900, 230), S4 + 0.15, t, SIG);
      rise('Seven days.', M - 4, 960, F(800, 120), T.seven2 - 0.05, t, INK);
      rule(M, 1020, 1080 - 2 * M, T.seven2 + 0.2, t);
      rise('Sources: HealthCare.gov · KFF', M, 1080, F(500, 30), T.seven2 + 0.3, t, G2);
      logo(M, 1160, 520, T.seven2 + 0.4, t);
    }
    c.restore();
    captions(t);
  }
  window.render = scene; window.DUR = DUR;
  const EV = [];
  [S1, S2, S3, S4].forEach((t) => EV.push({ t, type: 'cut' }));
  for (let d = 8; d <= 15; d++) EV.push({ t: +(T.sign + 0.1 + (d - 8) * 0.07).toFixed(3), type: 'tick' });
  EV.push({ t: T.d15, type: 'hit' }, { t: T.jan, type: 'hit' }, { t: T.ended, type: 'knife' }, { t: T.more, type: 'hit' }, { t: T.auto + 0.35, type: 'knife' },
    { t: T.compare + 0.2, type: 'tick' }, { t: T.compare + 0.32, type: 'tick' }, { t: T.compare + 0.44, type: 'tick' }, { t: S4 + 0.15, type: 'hit' }, { t: T.seven2 + 0.4, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t);
  SW.setCaps(makeCaps(window.WORDS, { fix: { 'healthcare': '', '.gov,': 'HealthCare.gov,', 'auto': '', '-renew.': 'auto-renew.' }, max: 26 }));
  window.TEXTS = (t) => [];
})();

// W1 "Don't lose your FSA money" — Spreadsheet Film (vertical). Mon 7 Dec 2026, 12 PM ET.
// One sheet: 96 lime cells = an illustrative $960 FSA balance (1 cell = $8). The plan year ends and the cells clear;
// a carryover formula brings 85 cells back ($680), hidden columns open into a 2½-month grace period, XOR says one, not both,
// then two cells to check today. Times from vo/words.json (film time).
(function () {
  const { seg, eo, back, mix } = SK;
  const INK = '#17120a', LIME = '#b8f25a', LIME_INK = '#2c4a00', RED = '#e8382d', INDIGO = '#2a2f6c', AMBER = '#ffb21f', PALE_RED = '#ffe0db';
  const WD = window.WORDS;
  const at = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
  const T = {
    unused: at('unused'), disappear: at('disappear'), ends: at('ends'), unless: at('unless'), carry: at('carryover'), d680: at('$680'),
    grace: at('grace'), months: at('months'), plan2: at('plan', 3) - 0.1, not: at('not'), log: at('log'), balance: at('balance'), deadline: at('deadline'),
    dont2: at('dont', 2), end: WD[WD.length - 1][2],
  };
  const DUR = +(T.end + 1.9).toFixed(2);
  const G = { c0: 1, c1: 8, r0: 6, r1: 20 };                          // money grid
  const N = 120, KEEP = 85;
  const idxOf = (i, j) => (j - G.r0) * 8 + (i - G.c0);
  const CLR0 = T.disappear + 0.02, CLR1 = T.ends + 0.1;
  const clrT = (k) => CLR0 + (N - 1 - k) / (N - 1) * (CLR1 - CLR0);
  const REP0 = T.carry + 0.05, REP1 = T.d680 - 0.05;
  const repT = (k) => REP0 + k / (KEEP - 1) * (REP1 - REP0);
  const UNH = T.grace - 0.15;
  const graceT = (i, j) => UNH + 0.55 + (i - 9) * 0.12 + (j - G.r0) * 0.035;
  const EV = [];
  for (let k = 0; k < N; k++) EV.push({ t: +clrT(k).toFixed(3), type: 'clear', n: k });
  for (let k = 0; k < KEEP; k++) EV.push({ t: +repT(k).toFixed(3), type: 'paint', n: k / KEEP });
  for (let i = 9; i <= 11; i++) for (let j = G.r0; j <= G.r1; j += 3) EV.push({ t: +graceT(i, j).toFixed(3), type: 'paint', n: 0.5 + (i - 9) * 0.2 });
  [0, 1, 2].forEach((q) => EV.push({ t: +(UNH + q * 0.12).toFixed(3), type: 'ratchet' }));
  EV.push({ t: +(T.ends + 0.25).toFixed(3), type: 'drop', d: +(T.carry - T.ends - 0.25).toFixed(3) }, { t: T.carry, type: 'back' }, { t: 0.0, type: 'pop' }, { t: T.d680, type: 'ding' }, { t: T.not, type: 'ding' }, { t: T.months, type: 'pop' },
    { t: T.balance, type: 'hop' }, { t: T.deadline, type: 'hop' }, { t: T.dont2 - 0.05, type: 'pop' }, { t: T.dont2 + 0.6, type: 'card' },
    { t: T.unused - 0.25, type: 'whoosh' }, { t: T.grace - 0.4, type: 'whoosh' }, { t: T.log - 0.3, type: 'whoosh' }, { t: T.dont2 - 0.3, type: 'whoosh' });

  const flash = (t, t0, d = 0.12, a = 0.8) => (t >= t0 && t < t0 + d ? (1 - (t - t0) / d) * a : 0);
  function cell(i, j, t) {
    if (i >= G.c0 && i <= G.c1 && j >= G.r0 && j <= G.r1) {
      const k = idxOf(i, j);
      if (k < KEEP && t >= repT(k)) return { fill: INDIGO, val: '$8', ink: 'rgba(255,255,255,0.78)', flash: flash(t, repT(k)) };
      if (t < clrT(k)) return { fill: LIME, val: '$8', ink: LIME_INK };
      if (t < clrT(k) + 0.14) return { fill: RED, val: '0', ink: PALE_RED };
      return { fill: '#ffffff', val: '0', ink: '#c2c1bb' };
    }
    if (i >= 9 && i <= 11 && j >= G.r0 && j <= G.r1 && t >= graceT(i, j)) return { fill: AMBER, val: '', flash: flash(t, graceT(i, j)) };
    if (i >= 9 && i <= 11 && j === 5 && t >= UNH + 0.4) return { val: ['JAN', 'FEB', 'MAR 15'][i - 9], ink: INK, bold: true };
    return null;
  }

  const money = (v) => '$' + Math.round(v);
  function merged(t) {
    const M = [];
    const tp = (t0) => (t >= t0 && t < t0 + 0.25 ? 1 + 0.05 * Math.sin(Math.PI * (t - t0) / 0.25) : 1);
    M.push({ c0: 1, c1: 8, r0: 0, r1: 3, fill: RED, border: INK, lw: 2, pop: tp(T.dont2), flash: flash(t, T.dont2, 0.15, 0.6),
      items: [{ s: "DON'T LOSE", a: 'c', sz: 31, w: 900, col: '#fff', y: 0.3 }, { s: 'YOUR FSA MONEY', a: 'c', sz: 31, w: 900, col: '#fff', y: 0.73 }] });
    M.push({ c0: 1, c1: 8, r0: 5, r1: 5, fill: '#ffffff', border: '#c9c8c2', lw: 0.6, items: [{ s: 'ILLUSTRATIVE BALANCE  ·  1 CELL = $8', a: 'l', sz: 10.5, w: 700, col: '#77766f' }] });
    // balance
    let v = 960, lab = 'FSA BALANCE', fill = '#ffffff', col = INK, fl = 0;
    if (t >= CLR0) { v = 960 * (1 - seg(t, CLR0, CLR1)); lab = 'AFTER THE PLAN YEAR ENDS'; if (t >= CLR1) { fill = PALE_RED; col = RED; } }
    if (t >= REP0) { v = 680 * seg(t, REP0, REP1); lab = 'CARRYOVER, UP TO'; fill = t >= REP1 ? INDIGO : PALE_RED; col = t >= REP1 ? '#fff' : RED; fl = flash(t, REP1, 0.2); }
    if (t >= T.log - 0.1) { lab = 'FSA BALANCE'; v = 680; fill = '#ffffff'; col = INK; }
    M.push({ c0: 1, c1: 8, r0: 22, r1: 23, fill, border: INK, lw: 1.6, flash: fl,
      items: [{ s: lab, a: 'l', sz: 12, w: 700, col }, { s: t >= T.log - 0.1 ? '$ ?' : money(v), a: 'r', sz: 26, w: 800, col }] });
    if (t >= UNH + 0.7) M.push({ c0: 9, c1: 11, r0: 22, r1: 23, fill: AMBER, border: INK, lw: 1.6, pop: tp(T.months), flash: flash(t, UNH + 0.7, 0.15),
      items: [{ s: 'GRACE PERIOD', a: 'c', sz: 9.5, w: 800, col: INK, y: 0.3 }, { s: '+2½ MONTHS', a: 'c', sz: 16, w: 900, col: INK, y: 0.7 }] });
    if (t >= T.plan2 + 0.8) {
      const one = t >= T.not;
      M.push({ c0: 1, c1: 11, r0: 25, r1: 26, fill: one ? INK : '#ffffff', border: INK, lw: 1.6, pop: tp(T.not), flash: flash(t, T.not, 0.15, 0.5),
        items: one ? [{ s: 'A PLAN OFFERS ONE, NOT BOTH', a: 'c', sz: 19, w: 900, col: AMBER }] : [{ s: 'CARRYOVER  ·  GRACE PERIOD', a: 'c', sz: 16, w: 700, col: INK }] });
    }
    if (t >= T.log - 0.05) {
      const b = t >= T.balance, d = t >= T.deadline;
      M.push({ c0: 1, c1: 5, r0: 28, r1: 29, fill: b ? AMBER : '#ffffff', border: INK, lw: 1.6, pop: tp(T.balance), flash: flash(t, T.balance, 0.15),
        items: [{ s: 'BALANCE', a: 'l', sz: 11, w: 800, col: INK, y: 0.3 }, { s: b ? 'CHECK TODAY' : '?', a: 'l', sz: 15, w: 900, col: INK, y: 0.72 }] });
      M.push({ c0: 6, c1: 11, r0: 28, r1: 29, fill: d ? AMBER : '#ffffff', border: INK, lw: 1.6, pop: tp(T.deadline), flash: flash(t, T.deadline, 0.15),
        items: [{ s: 'DEADLINE', a: 'l', sz: 11, w: 800, col: INK, y: 0.3 }, { s: d ? 'CHECK TODAY' : '?', a: 'l', sz: 15, w: 900, col: INK, y: 0.72 }] });
    }
    if (t >= T.dont2 + 0.6) M.push({ c0: 1, c1: 11, r0: 31, r1: 36, fill: '#ffffff', border: INK, lw: 2, pop: tp(T.dont2 + 0.6),
      items: [{ s: 'Sources: HealthEquity · Crates Health (2026 plan years)', a: 'c', sz: 14, w: 600, col: '#55544e', y: 0.64 },
        { s: 'Rules vary by plan. Check yours.', a: 'c', sz: 14, w: 800, col: INK, y: 0.84 }] });
    return M;
  }
  function overlay(t, A) {
    if (t < T.dont2 + 0.6 || !window.LOGO) return;
    const [x, y, w, h] = A.box([1, 11, 31, 36]); const lh = h * 0.3, lw = lh * 403 / 51;
    A.g.drawImage(window.LOGO, x + (w - lw) / 2, y + h * 0.12, lw, lh);
  }
  function sel(t) {
    if (t < T.unused) return [1, 8, 0, 3];
    if (t < UNH) return [1, 8, 22, 23];
    if (t < T.plan2) return [9, 11, 22, 23];
    if (t < T.log) return [1, 11, 25, 26];
    if (t < T.balance) return [1, 5, 28, 29];
    if (t < T.dont2) return [6, 11, 28, 29];
    return [1, 8, 0, 3];
  }
  function refs(t) {
    if (t >= T.plan2 && t < T.log) return [{ box: [1, 8, G.r0, G.r1], col: INDIGO }, { box: [9, 11, G.r0, G.r1], col: '#c27a00' }];
    if (t >= T.unused && t < CLR0) return [{ box: [1, 8, G.r0, G.r1], col: '#3f8a00' }];
    return [];
  }
  const P = (s, c = INK) => [s, c];
  const FX = [
    { name: 'B23', t0: T.unused + 0.04, t1: T.disappear - 0.25, enter: T.disappear, parts: [P('=IF(TODAY()>'), P('PLAN_END', RED), P(', 0, '), P('UNUSED', '#3f8a00'), P(')')] },
    { name: 'B23', t0: T.unless + 0.03, t1: T.carry - 0.12, enter: T.carry, parts: [P('=CARRYOVER('), P('UNUSED', '#3f8a00'), P(', '), P('680', INDIGO), P(')')] },
    { name: 'J23', t0: T.grace - 0.85, t1: T.grace - 0.25, enter: UNH, parts: [P('=EDATE('), P('PLAN_END', RED), P(', '), P('2.5', '#c27a00'), P(')')] },
    { name: 'B26', t0: T.plan2 + 0.02, t1: T.plan2 + 0.62, enter: T.plan2 + 0.8, parts: [P('=XOR('), P('CARRYOVER', INDIGO), P(', '), P('GRACE', '#c27a00'), P(')')] },
    { name: 'B29', t0: T.log + 0.02, t1: T.balance - 0.15, enter: T.balance, parts: [P('=CHECK('), P('BALANCE', '#2f6fe0'), P(', '), P('DEADLINE', '#b03ad6'), P(')')] },
    { name: 'B1', t0: T.dont2, t1: T.dont2 + 0.01, enter: T.dont2 + 0.02, parts: [P("DON'T LOSE YOUR FSA MONEY")] },
  ];
  function status(t) {
    if (t < T.unused) return ['Ready', 'Illustrative balance  ·  1 cell = $8'];
    if (t < T.disappear) return ['Edit', ''];
    if (t < CLR1 + 0.2) return ['Recalc', `Plan year ended  ·  clearing ${Math.min(120, Math.floor(seg(t, CLR0, CLR1) * 120))} / 120 cells`];
    if (t < T.unless) return ['Ready', 'Unused balance: $0'];
    if (t < T.carry) return ['Edit', ''];
    if (t < REP1 + 0.2) return ['Recalc', `Carryover  ·  ${Math.min(85, Math.floor(seg(t, REP0, REP1) * 85))} / 85 cells`];
    if (t < T.grace - 0.85) return ['Ready', 'Carryover limit: $680 (2026 plan years)'];
    if (t < UNH) return ['Edit', ''];
    if (t < UNH + 0.8) return ['Recalc', 'Unhiding 3 columns'];
    if (t < T.plan2) return ['Ready', 'Grace period: up to 2½ months'];
    if (t < T.plan2 + 0.8) return ['Edit', ''];
    if (t < T.log) return ['Ready', 'A plan can offer one, not both'];
    if (t < T.balance) return ['Edit', ''];
    if (t < T.dont2 + 0.6) return ['Ready', 'Log in to your FSA account today'];
    return ['Ready', 'Sources: HealthEquity · Crates Health'];
  }
  const Z = 1.95, ZW = 1.38;
  const CAM = [
    { t: 0, c: 5, r: 9, z: Z },
    { t: T.unused - 0.2, c: 5, r: 9, z: Z },
    { t: T.unused + 0.5, c: 5, r: 15, z: Z, e: 'eio' },
    { t: T.grace - 0.4, c: 5, r: 15, z: Z },
    { t: T.grace + 0.4, c: 6.5, r: 16, z: ZW, e: 'eio' },
    { t: T.log - 0.3, c: 6.5, r: 16, z: ZW },
    { t: T.log + 0.3, c: 6.5, r: 19, z: ZW, e: 'eio' },
    { t: T.dont2 - 0.3, c: 6.5, r: 19, z: ZW },
    { t: T.dont2 + 0.3, c: 6.5, r: 17, z: ZW, e: 'eio' },
    { t: DUR, c: 6.5, r: 17, z: ZW * 0.98, e: 'lin' },
  ];
  SheetFilm({
    DUR, nc: 24, EV, CAM, cell, merged, overlay, sel, refs, FX, status, vcy: 0.36,
    fx0: [P("DON'T LOSE YOUR FSA MONEY")], name0: 'B1',
    file: 'fsa-2026.sheet', tabs: [['balance', true], ['plan rules', false], ['+', false]],
    hidden: [{ cols: [9, 10, 11], t0: UNH, dur: 0.45, stagger: 0.12 }],
    cfOn: (t) => (t >= CLR0 && t < CLR1) || (t >= REP0 && t < REP1) || (t >= UNH && t < UNH + 1.2),
    dollar: (t) => t >= REP1 && t < REP1 + 0.3,
    caps: makeCaps(WD, { fix: { 'money!': 'money.', 'ends,': 'ends,' }, max: 26 }),
  });
})();

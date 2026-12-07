// W13 "Fifteen drugs get cheaper for Medicare on January first" — Spreadsheet Film (vertical). Sun 13 Dec 2026, 12 PM ET. Voice: Roxie.
// One table: the 15 drugs in Medicare's second negotiated round (CMS, prices effective 1 Jan 2027). A rule paints the NEGOTIATED
// column; rows light as the voice names them; the LIST column is too narrow (####) until it widens on "down from" to show $959,
// next to $274; a YOU PAY column fills with "?" (depends on your plan); pull out to the end card. Only Ozempic's prices are shown.
(function () {
  const { seg, eio } = SK;
  const INK = '#17120a', LIME = '#b8f25a', LIME_INK = '#2c4a00', RED = '#e8382d', INDIGO = '#2a2f6c', AMBER = '#ffb21f', SKY = '#b9dcff';
  const WD = window.WORDS;
  const at = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
  const T = { cheaper: at('cheaper'), jan: at('january'), second: at('second'), neg: at('negotiated'), incl: at('including'), oz: at('ozempic'), weg: at('wagovi'), tre: at('trelogy'), xt: at('ex'),
    ozs: at('ozempics'), d274: at('$274'), down: at('down'), d959: at('$959'), what: at('what'), pay: at('pay'), check: at('check'), list: at('list'), f2: at('15', 2), jan2: at('january', 2), end: WD[WD.length - 1][2] };
  const DUR = +(T.end + 2.0).toFixed(2);
  const DRUGS = ['Ozempic · Wegovy · Rybelsus', 'Trelegy Ellipta', 'Xtandi', 'Pomalyst', 'Ibrance', 'Ofev', 'Linzess', 'Calquence', 'Austedo', 'Breo Ellipta', 'Tradjenta', 'Xifaxan', 'Vraylar', 'Janumet', 'Otezla'];
  const R0 = 6, LISTC = 5, NEGC = 6, PAYC = 7;
  const SAY = { 0: T.oz, 1: T.tre, 2: T.xt };
  const negT = (k) => T.cheaper + 0.05 + k * 0.07;
  const payT = (k) => T.pay + k * 0.05;
  const WIDEN = T.down - 0.05;
  const EV = [];
  for (let k = 0; k < 15; k++) EV.push({ t: +negT(k).toFixed(3), type: 'paint', n: k / 15 }, { t: +payT(k).toFixed(3), type: 'paint', n: 0.3 + k / 40 });
  EV.push({ t: 0, type: 'pop' }, { t: T.oz, type: 'hop' }, { t: T.weg, type: 'hop' }, { t: T.tre, type: 'hop' }, { t: T.xt, type: 'hop' },
    { t: WIDEN, type: 'ratchet' }, { t: WIDEN + 0.12, type: 'ratchet' }, { t: T.d274, type: 'ding' }, { t: T.d959 + 0.1, type: 'pop' },
    { t: T.ozs - 0.3, type: 'whoosh' }, { t: T.f2 - 0.35, type: 'whoosh' }, { t: T.f2, type: 'pop' }, { t: T.jan2, type: 'card' },
    { t: +(T.xt + 0.5).toFixed(3), type: 'drop', d: +(T.ozs - T.xt - 0.5).toFixed(3) }, { t: T.ozs, type: 'back' });
  const flash = (t, t0, d = 0.12, a = 0.8) => (t >= t0 && t < t0 + d ? (1 - (t - t0) / d) * a : 0);
  function colw(i, t) { if (i === 0) return 30; if (i === LISTC) return 22 + 52 * eio(seg(t, WIDEN, WIDEN + 0.5)); return 64; }
  function cell(i, j, t) {
    const k = j - R0; if (k < 0 || k >= 15) return null;
    if (i === 0) return { val: String(k + 1), ink: '#9a9a94' };
    if (i === LISTC && k === 0) return { val: '$959', ink: t >= WIDEN + 0.4 ? RED : INK, bold: true, fill: t >= WIDEN + 0.4 ? '#ffe0db' : null };
    if (i === NEGC && t >= negT(k)) { if (k === 0 && t >= T.d274) return { fill: LIME, val: '$274', ink: LIME_INK, bold: true, flash: flash(t, T.d274, 0.2) }; return { fill: LIME, val: 'NEW', ink: LIME_INK, flash: flash(t, negT(k)) }; }
    if (i === PAYC && t >= payT(k)) return { fill: AMBER, val: '?', ink: INK, bold: true, flash: flash(t, payT(k)) };
    return null;
  }
  const tp = (t, t0) => (t >= t0 && t < t0 + 0.25 ? 1 + 0.05 * Math.sin(Math.PI * (t - t0) / 0.25) : 1);
  function merged(t) {
    const M = [];
    M.push({ c0: 1, c1: 7, r0: 0, r1: 3, fill: INDIGO, border: INK, lw: 2, pop: tp(t, T.f2), flash: flash(t, T.f2, 0.15, 0.5),
      items: [{ s: '15 DRUGS GET CHEAPER', a: 'c', sz: 24, w: 900, col: '#fff', y: 0.32 }, { s: 'FOR MEDICARE · JAN 1, 2027', a: 'c', sz: 16, w: 800, col: LIME, y: 0.74 }] });
    M.push({ c0: 1, c1: 4, r0: 5, r1: 5, fill: '#ecebe6', border: '#9a9a94', lw: 0.8, items: [{ s: 'DRUG (ROUND 2)', a: 'l', sz: 9, w: 800, col: INK }] });
    [[LISTC, 'LIST'], [NEGC, 'NEGOTIATED'], [PAYC, 'YOU PAY']].forEach(([c, s]) => M.push({ c0: c, c1: c, r0: 5, r1: 5, fill: '#ecebe6', border: '#9a9a94', lw: 0.8, items: [{ s, a: 'c', sz: 8, w: 800, col: INK, pad: 2 }] }));
    DRUGS.forEach((d, k) => {
      const lit = SAY[k] != null && t >= SAY[k];
      M.push({ c0: 1, c1: 4, r0: R0 + k, r1: R0 + k, fill: lit ? SKY : '#ffffff', border: lit ? INK : '#dad9d3', lw: lit ? 1 : 0.5, flash: SAY[k] != null ? flash(t, SAY[k], 0.15) : 0,
        items: [{ s: d, a: 'l', sz: k === 0 ? 10.5 : 11, w: lit ? 800 : 600, col: lit ? INK : '#55544e' }] });
    });
    if (t >= T.ozs - 0.1) {
      const shown = t >= T.d959 + 0.1;
      M.push({ c0: 1, c1: 7, r0: 22, r1: 25, fill: '#ffffff', border: INK, lw: 2, pop: tp(t, T.d274),
        items: [{ s: 'OZEMPIC · NEGOTIATED PRICE, 30 DAYS', a: 'l', sz: 10, w: 800, col: '#55544e', y: 0.2, pad: 8 },
          { s: t >= T.d274 ? '$274' : '…', a: 'l', sz: 34, w: 900, col: '#3f8a00', y: 0.62, pad: 8 },
          { s: shown ? 'down from $959' : '', a: 'r', sz: 16, w: 800, col: RED, y: 0.62, pad: 8 }] });
    }
    if (t >= T.jan2 - 0.05) M.push({ c0: 1, c1: 7, r0: 27, r1: 31, fill: '#ffffff', border: INK, lw: 2, pop: tp(t, T.jan2),
      items: [{ s: 'Sources: CMS negotiated prices (2027) · AARP · NPR', a: 'c', sz: 10, w: 600, col: '#55544e', y: 0.62 },
        { s: 'What you pay depends on your plan.', a: 'c', sz: 10.5, w: 800, col: INK, y: 0.82 }] });
    return M;
  }
  function overlay(t, A) {
    if (t < T.jan2 - 0.05 || !window.LOGO) return;
    const [x, y, w, h] = A.box([1, 7, 27, 31]); const lh = h * 0.28, lw = lh * 403 / 51;
    A.g.drawImage(window.LOGO, x + (w - lw) / 2, y + h * 0.12, lw, lh);
  }
  function sel(t) {
    if (t < T.second) return [1, 7, 0, 3];
    if (t < T.oz) return [NEGC, NEGC, R0, R0 + 14];
    if (t < T.tre) return [1, 4, R0, R0];
    if (t < T.xt) return [1, 4, R0 + 1, R0 + 1];
    if (t < T.ozs) return [1, 4, R0 + 2, R0 + 2];
    if (t < T.what) return [1, 7, 22, 25];
    if (t < T.f2) return [PAYC, PAYC, R0, R0 + 14];
    return [1, 7, 0, 3];
  }
  function refs(t) {
    if (t >= T.ozs && t < T.what) return [{ box: [LISTC, LISTC, R0, R0], col: RED }, { box: [NEGC, NEGC, R0, R0], col: '#3f8a00' }];
    if (t >= T.check && t < T.f2) return [{ box: [1, 4, R0, R0 + 14], col: '#2f6fe0' }];
    return [];
  }
  const P = (s, c = INK) => [s, c];
  const FX = [
    { name: 'G7', t0: T.second, t1: T.neg - 0.1, enter: T.neg + 0.2, parts: [P('=FILTER('), P('DRUGS', '#2f6fe0'), P(', '), P('ROUND', INDIGO), P('=2)')] },
    { name: 'B23', t0: T.ozs, t1: T.d274 - 0.2, enter: T.d274, parts: [P('=XLOOKUP("Ozempic", '), P('DRUGS', '#2f6fe0'), P(', '), P('NEGOTIATED', '#3f8a00'), P(')')] },
    { name: 'H7', t0: T.what, t1: T.pay - 0.05, enter: T.pay, parts: [P('=XLOOKUP('), P('MY_DRUG', '#b03ad6'), P(', '), P('MY_PLAN_LIST', '#c27a00'), P(')')] },
    { name: 'B1', t0: T.f2, t1: T.f2 + 0.01, enter: T.f2 + 0.02, parts: [P('15 DRUGS GET CHEAPER JAN 1')] },
  ];
  function status(t) {
    if (t < T.second) return t < T.cheaper ? ['Ready', 'COUNTA(DRUGS) = 15'] : ['Recalc', `Negotiated prices  ·  ${Math.min(15, Math.floor(seg(t, T.cheaper, negT(14)) * 15))} / 15`];
    if (t < T.neg + 0.2) return ['Edit', ''];
    if (t < T.ozs) return ['Ready', 'Round 2 of Medicare drug price negotiation  ·  effective Jan 1, 2027'];
    if (t < T.d274) return ['Edit', ''];
    if (t < WIDEN + 0.6 && t >= WIDEN) return ['Recalc', 'Widening column F'];
    if (t < T.what) return ['Ready', 'Medicare negotiated price, 30-day supply (CMS)'];
    if (t < T.pay) return ['Edit', ''];
    if (t < T.f2) return ['Ready', 'Your cost depends on your plan: check its drug list'];
    return ['Ready', 'Sources: CMS · AARP · NPR'];
  }
  const Z = 1.88, C0 = 4.2, C1 = 5.05;
  const CAM = [
    { t: 0, c: C0, r: 11, z: Z }, { t: T.ozs - 0.3, c: C0, r: 11, z: Z },
    { t: T.ozs + 0.3, c: C0, r: 16, z: Z, e: 'eio' }, { t: WIDEN - 0.05, c: C0, r: 16, z: Z },
    { t: WIDEN + 0.5, c: C1, r: 16, z: Z, e: 'eio' }, { t: T.what - 0.2, c: C1, r: 16, z: Z },
    { t: T.what + 0.3, c: C1, r: 11, z: Z, e: 'eio' }, { t: T.f2 - 0.3, c: C1, r: 11, z: Z },
    { t: T.f2 + 0.4, c: C1, r: 17, z: 1.62, e: 'eio' }, { t: DUR, c: C1, r: 17, z: 1.58, e: 'lin' },
  ];
  SheetFilm({
    DUR, nc: 20, EV, CAM, cell, merged, overlay, sel, refs, FX, status, colw, vcy: 0.36,
    fx0: [P('15 DRUGS GET CHEAPER JAN 1')], name0: 'B1', file: 'medicare-negotiated-prices-2027.sheet', tabs: [['round 2', true], ['round 1', false], ['+', false]],
    cfOn: (t) => (t >= T.cheaper && t < negT(14) + 0.2) || (t >= T.pay && t < payT(14) + 0.2), dollar: (t) => t >= T.d274 && t < T.d274 + 0.4,
    caps: makeCaps(WD, { fix: { 'ozempic,': 'Ozempic,', 'wagovi,': 'Wegovy,', 'trelogy,': 'Trelegy', 'ex': '', '-standy.': 'Xtandi.', '$959.': '$959.' }, max: 26 }),
  });
})();

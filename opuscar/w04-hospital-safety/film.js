// W4 "Your safety in the hospital depends on this" — Halftone Dossier (vertical, experimental). Wed 9 Dec 2026, 7 PM ET. Voice: Mark.
// The film is a case file read one exhibit at a time: cover → Exhibit 1, a federal report with redaction bars where only
// STAFFING LEVELS is unredacted → "bring backup": three giant halftone numerals (list, person, question) → the question as a
// speech bubble with a flash → the cover again, stamped BRING ALL 3. Cream paper, navy ink, cobalt/pink/yellow, red only for stamps.
(function () {
  const { c, W, H, seg, lerp, back, eo, ei, F, at, END, text, logo, shake, fit } = B;
  const PAPER = '#F1E6CF', INK = '#1F2A44', COB = '#2F5BD3', PINK = '#F0508C', YEL = '#FFD23F', RED = '#E23B2E';
  const T = { depends: at('depends'), federal: at('federal'), staffing: at('staffing'), most: at('most'), errors: at('errors'), so: at('so'), written: at('written'), list: at('list'),
    person: at('person'), speak: at('speak'), one: at('one'), question: at('question'), newm: at('new'), what: at('what'), your2: at('your', 2), this3: at('this', 3), end: END() };
  const DUR = +(T.end + 2.2).toFixed(2);
  const S1 = T.federal - 0.15, S2 = T.so - 0.15, S3 = T.what - 0.15, S4 = T.your2 - 0.15;
  // paper, built once (mottling + specks + vignette + fold), multiplied over everything
  const paper = document.createElement('canvas'); paper.width = W; paper.height = H; { const p = paper.getContext('2d'); p.fillStyle = PAPER; p.fillRect(0, 0, W, H);
    let a = 9; const r = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 2600; i++) { p.fillStyle = `rgba(120,90,50,${r() * .022})`; p.beginPath(); p.arc(r() * W, r() * H, 6 + r() * 60, 0, 7); p.fill(); }
    for (let i = 0; i < 9000; i++) { p.fillStyle = `rgba(60,40,20,${r() * .12})`; p.fillRect(r() * W, r() * H, 1.4, 1.4); }
    const g = p.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,45,20,.28)'); p.fillStyle = g; p.fillRect(0, 0, W, H);
    p.fillStyle = 'rgba(80,60,30,.06)'; p.fillRect(0, H / 2 - 2, W, 4); }
  // halftone: rotated grid of circles, radius from a density field
  function dots(x0, y0, w, h, step, ang, col, dens, k = .7) {
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = col; c.beginPath();
    const ca = Math.cos(ang), sa = Math.sin(ang), cx = x0 + w / 2, cy = y0 + h / 2, R = Math.hypot(w, h) / 2 + step;
    for (let u = -R; u <= R; u += step) for (let v = -R; v <= R; v += step) {
      const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca; if (x < x0 - step || x > x0 + w + step || y < y0 - step || y > y0 + h + step) continue;
      const d = dens(x, y); if (d <= 0.04) continue; const rr = Math.min(1, d) * step * k; c.moveTo(x + rr, y); c.arc(x, y, rr, 0, 7);
    }
    c.fill(); c.restore();
  }
  const radial = (cx, cy, r0, r1, a = 1) => (x, y) => a * (1 - Math.min(1, Math.max(0, (Math.hypot(x - cx, y - cy) - r0) / (r1 - r0))));
  // headline: black sans with a misregistered overprint shadow; per-character pop (t0 <= -1: already set)
  function head(s, x, y, px, t0, t, col = INK, sh = PINK, al = 'left') {
    c.save(); c.font = F(900, px); c.textAlign = 'left'; const w = c.measureText(s).width; let X = al === 'center' ? x - w / 2 : x;
    for (let i = 0; i < s.length; i++) { const ch = s[i], cw = c.measureText(ch).width, u = t0 <= -1 ? 1 : back(seg(t, t0 + i * .03, t0 + i * .03 + .32)); if (u > 0) {
      const dy = (1 - u) * 80; c.globalAlpha = Math.min(1, u * 3); c.globalCompositeOperation = 'multiply'; c.fillStyle = sh; c.fillText(ch, X + 8, y + 8 - dy); c.globalCompositeOperation = 'source-over'; c.fillStyle = col; c.fillText(ch, X, y - dy); }
      X += cw; }
    c.restore(); return w;
  }
  function stampAt(s, x, y, px, t0, t, col = RED, rot = -.14) {
    const u = seg(t, t0 - .09, t0); if (u <= 0) return; const sc = u < 1 ? lerp(2.6, 1, ei(u)) : 1 + Math.sin((t - t0) * 40) * .04 * Math.exp(-(t - t0) * 8);
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.globalAlpha = .93; c.font = F(900, px); const w = c.measureText(s).width;
    c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.roundRect(-w / 2 - 34, -px * .9, w + 68, px * 1.45, 16); c.stroke(); c.lineWidth = 4; c.beginPath(); c.roundRect(-w / 2 - 22, -px * .9 + 12, w + 44, px * 1.45 - 24, 10); c.stroke();
    c.fillStyle = col; c.textAlign = 'center'; c.fillText(s, 0, px * .32);
    c.globalCompositeOperation = 'destination-out'; let a = Math.floor(t0 * 100); const r = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 260; i++) { c.globalAlpha = r() * .6; c.beginPath(); c.arc((r() - .5) * (w + 80), (r() - .5) * px * 1.5, r() * 5, 0, 7); c.fill(); }
    c.restore();
  }
  function hud(t, chap) {
    c.save(); c.font = F(500, 26, 'DMMono'); const hw = c.measureText('CASE NO. 1209 · ' + chap).width; c.fillStyle = INK; c.beginPath(); c.roundRect(56, 56, hw + 40, 56, 10); c.fill(); text('CASE NO. 1209 · ' + chap, 76, 94, F(500, 26, 'DMMono'), PAPER);
    if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = RED; c.beginPath(); c.arc(860, 84, 11, 0, 7); c.fill(); } text('REC  DEC 9', 884, 94, F(500, 26, 'DMMono'), INK); c.restore();
  }
  // caption bar: navy pill, pink offset, cream text, keyword in yellow
  const KEY = /^(safety|hospital|staffing|levels|written|medication|list,?|person|question|this\??|for\?|errors\.)$/i;
  let CAPS = null;
  function caption(t) {
    const cp = capAt(CAPS, t); if (!cp) return; const u = back(seg(t, cp.t0 - .05, cp.t0 + .2)); c.save(); c.font = F(800, 48);
    const words = cp.s.split(' '), w = c.measureText(cp.s).width, x = W / 2 - w / 2, y = 1640;
    c.translate(W / 2, y); c.scale(u, u); c.translate(-W / 2, -y);
    c.fillStyle = PINK; c.beginPath(); c.roundRect(x - 34 + 10, y - 62 + 10, w + 68, 92, 46); c.fill(); c.fillStyle = INK; c.beginPath(); c.roundRect(x - 34, y - 62, w + 68, 92, 46); c.fill();
    let X = x; words.forEach((wd) => { c.fillStyle = KEY.test(wd) ? YEL : PAPER; c.fillText(wd, X, y); X += c.measureText(wd + ' ').width; }); c.restore();
  }
  // icons (flat fill + thick ink outline)
  function docIcon(x, y, s) { c.save(); c.translate(x, y); c.lineWidth = 7; c.strokeStyle = INK; c.fillStyle = '#FFF8EA'; c.beginPath(); c.roundRect(-s * .38, -s * .5, s * .76, s, 10); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-s * .24, -s * .28 + i * s * .18); c.lineTo(s * .24, -s * .28 + i * s * .18); c.stroke(); } c.fillStyle = COB; c.beginPath(); c.arc(-s * .24, -s * .28, 8, 0, 7); c.fill(); c.restore(); }
  function personIcon(x, y, s, col) { c.save(); c.translate(x, y); c.lineWidth = 7; c.strokeStyle = INK; c.fillStyle = col; c.beginPath(); c.arc(0, -s * .28, s * .2, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-s * .3, -s * .04, s * .6, s * .5, [s * .25, s * .25, 6, 6]); c.fill(); c.stroke(); c.restore(); }
  function bubble(x, y, w, h, col) { c.save(); c.lineWidth = 8; c.strokeStyle = INK; c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 40); c.moveTo(x - w * .2, y + h / 2 - 4); c.lineTo(x - w * .32, y + h / 2 + 70); c.lineTo(x - w * .05, y + h / 2 - 4); c.fill(); c.stroke(); c.restore(); }
  // dot wipe between scenes
  const CUTS = [[S1, COB], [S2, PINK], [S3, YEL], [S4, INK]];
  function wipe(t) { for (const [tc, col] of CUTS) { const u = seg(t, tc - .22, tc + .22); if (u <= 0 || u >= 1) continue; const g = 120;
    c.fillStyle = col; c.beginPath(); for (let x = 0; x <= W + g; x += g) for (let y = 0; y <= H + g; y += g) { const d = (x / W + y / H) * .25, v = Math.max(0, 1 - Math.abs((u - d) * 2 - .5) * 2.2), r = Math.min(1, v * 1.6) * g * .75; if (r > 1) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } } c.fill(); } }
  function render(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    const sk = shake(t, T.this3 + .02, 16).map((v, i) => v + shake(t, T.errors + .1, 10)[i] + shake(t, T.depends + .45, 12)[i]); c.translate(sk[0], sk[1]);
    if (t < S1) { // cover
      hud(t, 'PATIENT SAFETY');
      dots(0, 150, W, 1100, 24, .26, COB, radial(760, 640, 120, 620, .95));
      dots(0, 150, W, 1100, 22, .78, YEL, radial(300, 1000, 60, 420, .8));
      text('FILE', 72, 260, F(500, 34, 'DMMono'), INK);
      head('YOUR', 64, 470, 210, -1, t); head('SAFETY', 64, 670, 210, -1, t); head('IN THE', 64, 830, 140, -1, t); head('HOSPITAL', 64, 990, fit('HOSPITAL', 900, 160, 950), -1, t);
      stampAt('DEPENDS ON THIS', 560, 1200, 76, T.depends + .45, t);
    } else if (t < S2) { // Exhibit 1: the report, redacted
      hud(t, 'EXHIBIT 1');
      dots(0, 150, W, 1400, 26, .5, PINK, (x, y) => .55 * Math.max(0, 1 - Math.min(x, W - x, y - 150) / 220));
      head('EXHIBIT', 64, 330, 120, S1, t); head('1', 820, 420, 300, S1 + .1, t, COB, INK);
      c.save(); c.translate(540, 900); c.rotate(-.035); const pw = 880, ph = 620;
      c.fillStyle = INK; c.fillRect(-pw / 2 + 14, -ph / 2 + 14, pw, ph); c.fillStyle = '#FFF8EA'; c.fillRect(-pw / 2, -ph / 2, pw, ph); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(-pw / 2, -ph / 2, pw, ph);
      c.fillStyle = INK; c.fillRect(-pw / 2, -ph / 2, pw, 70); text('FEDERAL REVIEW · PATIENT SAFETY', -pw / 2 + 30, -ph / 2 + 46, F(500, 28, 'DMMono'), PAPER);
      text('MOST REPORTED FACTORS', -pw / 2 + 30, -ph / 2 + 140, F(800, 40), INK, 'left', seg(t, T.most - .1, T.most + .1));
      for (let i = 0; i < 4; i++) { const y = -ph / 2 + 220 + i * 92, lift = i === 0 ? eo(seg(t, T.staffing - .1, T.staffing + .3)) : 0;
        if (i === 0) { c.fillStyle = YEL; c.fillRect(-pw / 2 + 30, y - 46, 560 * Math.min(1, lift * 1.2), 64); text('STAFFING LEVELS', -pw / 2 + 44, y + 2, F(900, 50), INK, 'left', lift); }
        c.fillStyle = INK; c.fillRect(-pw / 2 + 30, y - 40 - lift * 140, [560, 470, 520, 400][i], 52); }
      c.restore();
      text('HHS ASPE patient safety scan · Jun 2026', 64, 1300, F(500, 26, 'DMMono'), INK, 'left', seg(t, T.most, T.most + .3));
      stampAt('HOSPITAL ERRORS', 560, 1420, 64, T.errors + .1, t);
    } else if (t < S3) { // bring backup: three exhibits
      hud(t, 'WHAT TO BRING');
      head('BRING', 64, 330, 170, S2, t); head('BACKUP', 64, 490, 170, S2 + .15, t, INK, COB);
      const rows = [['1', T.written - .1, 'WRITTEN', 'MEDICATION LIST', (x, y) => docIcon(x, y, 150), COB], ['2', T.person - .1, 'A PERSON', 'WHO SPEAKS UP', (x, y) => { personIcon(x - 34, y, 150, PINK); personIcon(x + 40, y + 8, 130, YEL); }, PINK],
        ['3', T.one - .1, 'ONE QUESTION', 'BEFORE NEW MEDICINE', (x, y) => bubble(x, y - 20, 150, 110, YEL), '#E3A800']];
      rows.forEach(([n, t0, a, b, ico, col], i) => { const y = 800 + i * 300, u = back(seg(t, t0, t0 + .35)); if (u <= 0) return;
        c.save(); c.font = F(900, 300); c.fillStyle = col; c.globalAlpha = .9; c.fillText(n, 40, y + 110 - (1 - u) * 60); c.restore();
        c.save(); c.beginPath(); c.font = F(900, 300); c.rect(40, y - 140, 200, 260); c.clip(); dots(40, y - 140, 200, 260, 16, .3, INK, () => .38); c.restore();
        c.save(); c.translate(330, y); c.scale(u, u); ico(0, 0); c.restore();
        text(a, 440, y - 10, F(900, 60), INK, 'left', Math.min(1, u * 2)); text(b, 440, y + 50, F(700, 40), INK, 'left', Math.min(1, u * 2) * .85);
        if (i === 2 && t > T.newm) stampAt('ASK FIRST', 760, y + 160, 50, T.newm, t, RED, -.08); });
    } else if (t < S4) { // the question
      hud(t, 'THE QUESTION');
      dots(0, 150, W, 1400, 24, .26, YEL, radial(540, 820, 80, 700, 1));
      dots(0, 150, W, 1400, 22, .8, PINK, radial(540, 820, 300, 900, .5));
      const u = back(seg(t, T.what - .05, T.what + .3)); c.save(); c.translate(540, 820); c.scale(u, u); bubble(0, 0, 900, 520, '#FFF8EA');
      head('WHAT IS', 0, -40, 130, -1, t, INK, PINK, 'center'); head('THIS FOR?', 0, 110, 130, -1, t, INK, COB, 'center'); c.restore();
      text('ask before any new medicine', 540, 1240, F(700, 40), INK, 'center', seg(t, T.what + .3, T.what + .6));
    } else { // cover again, stamped
      hud(t, 'CASE SUMMARY');
      dots(0, 150, W, 1100, 24, .26, COB, radial(900, 300, 60, 420, .7));
      head('YOUR SAFETY', 64, 420, fit('YOUR SAFETY', 900, 150, 950), S4, t); head('IN THE HOSPITAL', 64, 560, fit('IN THE HOSPITAL', 900, 110, 950), S4 + .2, t); head('DEPENDS ON THIS.', 64, 690, fit('DEPENDS ON THIS.', 900, 110, 950), T.depends + (S4 - 0) - .1 > 0 ? at('depends', 2) - .1 : S4, t, INK, COB);
      ['written medication list', 'a person who speaks up', '"What is this for?"'].forEach((s, i) => { const y = 860 + i * 84, u = seg(t, S4 + .4 + i * .2, S4 + .6 + i * .2);
        c.save(); c.globalAlpha = u; c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(70, y - 44, 52, 52); c.beginPath(); c.moveTo(80, y - 18); c.lineTo(96, y); c.lineTo(120, y - 40); c.strokeStyle = COB; c.lineWidth = 9; c.stroke(); c.restore(); text(s, 150, y, F(800, 46), INK, 'left', u); });
      stampAt('BRING ALL 3', 700, 1150, 84, T.this3 + .02, t);
      text('Source: HHS ASPE patient safety scan, Jun 2026', 540, 1330, F(500, 24, 'DMMono'), INK, 'center', seg(t, T.this3 + .3, T.this3 + .6));
      logo(320, 1400, 440, seg(t, T.this3 + .4, T.this3 + .8), '#FFF8EA');
    }
    c.setTransform(1, 0, 0, 1, 0, 0); wipe(t);
    c.globalCompositeOperation = 'multiply'; c.drawImage(paper, 0, 0); c.globalCompositeOperation = 'source-over';
    caption(t);
  }
  CAPS = makeCaps(WORDS, { fix: {}, max: 22 });
  window.render = render; window.DUR = DUR;
  const EV = [];
  CUTS.forEach(([tc]) => EV.push({ t: +tc.toFixed(3), type: 'wipe' }));
  EV.push({ t: T.depends + .45, type: 'stamp', d: .35 }, { t: T.staffing, type: 'shutter' }, { t: T.most, type: 'pop' }, { t: T.errors + .1, type: 'stamp', d: .3 }, { t: T.written - .1, type: 'pop' }, { t: T.person - .1, type: 'pop' },
    { t: T.one - .1, type: 'pop' }, { t: T.newm, type: 'stamp', d: .2 }, { t: T.what - .05, type: 'shutter' }, { t: T.what, type: 'hit' }, { t: T.this3 + .02, type: 'stamp', d: .5 }, { t: T.this3 + .4, type: 'logo' });
  window.EV = EV.sort((a, b) => a.t - b.t); window.TEXTS = () => [];
})();

// "Three things to bring to every appointment" (LynxFlow midday advocacy 6), style Pictogram Motion, vertical 1080x1920.
// A catalogue film: the hook card, one card per thing (01 / 03 … 03 / 03), each a pictogram on its stage disc + a huge title + a
// mono index; small chips land on the words the voice names; a recap card ticks all three; the hook returns on the end card.
// Engine (pattern, motifs, mask-slide type) from the Lemo-Opuscar Pictogram Motion demo, re-sized for the tall frame.
(function () {
  const { W, H, E, PAL, clamp, lerp, inv, rgba, mix, CELL } = G;
  const F = G.F, CREAM = G.CREAM, INK = G.INK;
  const DUR = 27.4;

  // ───────── voice (film time) ─────────
  const VO = { l1: [0.15, 1.98], l2: [2.13, 2.54], l3: [5.15, 5.22], l4: [10.37, 4.6], l5: [14.97, 5.46], l6: [20.99, 2.58], l7: [23.57, 2.64] };
  const SAY = {
    l1: 'Three things to bring to every appointment.', l2: 'One: your medication list.', l3: 'Every prescription, the dose, and when you take it, plus over-the-counter medicines and supplements.',
    l4: 'Two: a summary of your numbers, like your blood pressure and pulse trend.', l5: 'Three: your questions, written down before you go, because they’re easy to forget in the room.',
    l6: 'Your list. Your numbers. Your questions.', l7: 'Three things to bring to every appointment.',
  };
  const CUES = Object.entries(VO).map(([id, [t0, d]]) => ({ id, t0: t0 - 0.05, t1: t0 + d + 0.3, en: SAY[id] }));
  // the words the picture lands on
  const T = { rx: 5.43, dose: 6.51, when: 7.31, otc: 8.55, supp: 9.7, sum: 12.11, bp: 13.65, pulse: 14.45, q: 16.51, written: 16.91, forget: 19.71,
    list: 21.27, numbers: 22.23, questions: 23.19, again: 23.57, every: 24.6 };

  // ───────── shots ─────────
  const SHOTS = [
    { t0: 0.0, kind: 'hook', pk: 'navy' },
    { t0: 2.13, kind: 'meds', pk: 'teal' },
    { t0: 10.37, kind: 'nums', pk: 'coral' },
    { t0: 14.97, kind: 'ques', pk: 'yellow' },
    { t0: 20.99, kind: 'recap', pk: 'navy' },
    { t0: 23.57, kind: 'end', pk: 'teal' },
  ];
  SHOTS.forEach((s, i) => (s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR));
  const TRANS = { 2.13: 'rows', 10.37: 'cols', 14.97: 'rows', 20.99: 'quarter', 23.57: 'rows' };

  // ───────── helpers ─────────
  const rowDrift = (t, seed, sp = 22, amp = 22) => (j) => (j % 2 ? 1 : -1) * t * sp + Math.sin(j * 1.7 + seed) * amp;
  const pop = (t, t0, d = 0.32) => (t < t0 ? 0 : E.oBack(inv(t0, t0 + d, t), 2.2));
  const STG = { x: 540, y: 640, r: 360 };
  function stageDisc(ctx, x, y, r, col, lt) {
    G.disc(ctx, x, y, r, col);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    const sx = x - r * 1.6 + E.o3(inv(0.1, 2.6, lt)) * r * 3.2;
    const g = ctx.createLinearGradient(sx - r * 0.5, y - r, sx + r * 0.5, y + r);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  const at = (ctx, x, y, s, f) => { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); f(); ctx.restore(); };
  function chip(ctx, x, y, text, fg, bg, p, px = 26) {
    if (p <= 0) return 0;
    ctx.save(); ctx.font = F.mono(px); ctx.letterSpacing = '3px';
    const tw = ctx.measureText(text).width + 34, q = E.oExp(clamp(p));
    ctx.fillStyle = bg; ctx.fillRect(x, y, tw * q, px + 22);
    ctx.beginPath(); ctx.rect(x, y, tw * q, px + 22); ctx.clip();
    ctx.fillStyle = fg; ctx.fillText(text, x + 17, y + px + 5);
    ctx.restore(); return tw;
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  function textBlock(ctx, lt, o) {     // meta · title (mask-slide) · line 2 (heavy)
    const x = 80, fg = o.fg;
    G.typeText(ctx, o.meta, x + 4, o.y - o.px * 0.86 - 14, F.mono(24), rgba(fg, 0.78), inv(0.05, 0.4, lt), { ls: '4px' });
    let px = o.px; ctx.save(); ctx.font = F.en(900, px); ctx.letterSpacing = -0.02 * px + 'px'; while (ctx.measureText(o.title).width > 920 && px > 60) { px -= 4; ctx.font = F.en(900, px); } ctx.restore();
    G.maskText(ctx, o.title, x - 6, o.y, F.en(900, px), fg, inv(o.k, o.k + 0.45, lt), { ls: -0.02 * px + 'px' });
    if (o.sub) G.maskText(ctx, o.sub, x, o.y + 78, F.en(800, o.spx || 50), fg, inv(o.k + 0.12, o.k + 0.57, lt), { ls: '1px' });
  }

  // ───────── pictograms (unit ~ 1 = 100 px; round caps, discs, capsules; two tones at most) ─────────
  const P_ = {
    bag(ctx, a, b) {      // a tote: body + handle
      ctx.strokeStyle = a; ctx.lineWidth = 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -0.9, 0.7, Math.PI, 0); ctx.stroke();
      G.rrect(ctx, -1.5, -0.9, 3.0, 2.4, 0.3, a); G.rrect(ctx, -1.5, -0.9, 3.0, 0.42, 0.2, b);
    },
    bottle(ctx, a, b) {   // pill bottle: cap + body + label band
      G.rrect(ctx, -0.95, -1.65, 1.9, 0.6, 0.14, b); G.rrect(ctx, -0.8, -1.0, 1.6, 2.55, 0.26, a);
      G.rrect(ctx, -0.8, -0.35, 1.6, 0.95, 0, b); G.seg(ctx, [-0.45, 0.12], [0.45, 0.12], 0.16, a);
    },
    capsule(ctx, a, b) {
      ctx.save(); ctx.rotate(-0.6); G.rrect(ctx, -0.7, -0.3, 0.7, 0.6, [0.3, 0, 0, 0.3], a); G.rrect(ctx, 0, -0.3, 0.7, 0.6, [0, 0.3, 0.3, 0], b); ctx.restore();
    },
    clock(ctx, a, b, h = 8) {
      G.disc(ctx, 0, 0, 0.62, a); G.disc(ctx, 0, 0, 0.48, b);
      const ha = (h / 12) * Math.PI * 2 - Math.PI / 2; G.seg(ctx, [0, 0], [Math.cos(ha) * 0.26, Math.sin(ha) * 0.26], 0.1, a); G.seg(ctx, [0, 0], [0, -0.36], 0.08, a);
    },
    leaf(ctx, a) {
      ctx.fillStyle = a; ctx.beginPath(); ctx.ellipse(0, 0, 0.32, 0.62, 0.7, 0, Math.PI * 2); ctx.fill();
    },
    board(ctx, a, b) {    // clipboard
      G.rrect(ctx, -1.25, -1.6, 2.5, 3.3, 0.22, a); G.rrect(ctx, -1.05, -1.35, 2.1, 2.85, 0.1, b); G.rrect(ctx, -0.5, -1.8, 1.0, 0.5, 0.18, a);
    },
    heart(ctx, a) {
      ctx.fillStyle = a; ctx.beginPath(); ctx.arc(-0.24, -0.1, 0.27, Math.PI, 0); ctx.arc(0.24, -0.1, 0.27, Math.PI, 0); ctx.lineTo(0, 0.55); ctx.closePath(); ctx.fill();
    },
    bubble(ctx, a) {
      G.rrect(ctx, -1.55, -1.25, 3.1, 2.1, 0.5, a); G.poly(ctx, [[-0.9, 0.7], [-0.2, 0.7], [-1.05, 1.45]], a);
    },
    pencil(ctx, a, b) {
      ctx.save(); ctx.rotate(0.75); G.rrect(ctx, -0.17, -1.2, 0.34, 1.6, 0.08, a); G.poly(ctx, [[-0.17, 0.4], [0.17, 0.4], [0, 0.78]], b); G.rrect(ctx, -0.17, -1.35, 0.34, 0.2, 0.06, b); ctx.restore();
    },
  };
  function tick(ctx, x, y, s, col, p) {
    if (p <= 0) return; const a = [x - 0.5 * s, y], b = [x - 0.12 * s, y + 0.38 * s], c = [x + 0.6 * s, y - 0.45 * s];
    const u = E.o3(p), m = clamp(u * 2), n = clamp(u * 2 - 1);
    G.seg(ctx, a, [lerp(a[0], b[0], m), lerp(a[1], b[1], m)], 0.2 * s, col); if (n > 0) G.seg(ctx, b, [lerp(b[0], c[0], n), lerp(b[1], c[1], n)], 0.2 * s, col);
  }

  // ───────── cards ─────────
  function ground(ctx, pk, seed, lt, spread = 0.42) {
    const P = PAL[pk]; ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, G.pattern(pk, seed, { spread, density: 0.42, set: 'care' }), rowDrift(lt, seed));
    return P;
  }
  const light = (P) => P.fg !== CREAM;
  function hook(ctx, t) {
    const lt = t, P = ground(ctx, 'navy', 5, lt, 0.55), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    at(ctx, STG.x, STG.y + 60, 110 * pop(t, 0.05, 0.4), () => P_.bag(ctx, G.CREAM, P.t[3]));
    // three things rise out of the bag on "three … things"
    const items = [['bottle', -150, 0.55], ['board', 0, 0.75], ['bubble', 150, 0.95]];
    for (const [k, dx, t0] of items) {
      const u = E.oBack(inv(t0, t0 + 0.4, t), 1.8); if (u <= 0) continue;
      at(ctx, STG.x + dx, STG.y - 60 - 150 * u, 38, () => P_[k](ctx, PAL.yellow.t[2], PAL.yellow.t[0]));
    }
    textBlock(ctx, lt, { meta: 'CHECKLIST  ·  3 ITEMS', title: '3 THINGS', px: 250, sub: 'TO BRING TO EVERY APPOINTMENT', spx: 42, y: 1290, k: 0.12, fg });
  }
  function meds(ctx, t) {
    const lt = t - 2.13, P = ground(ctx, 'teal', 11, lt), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[1], lt);
    at(ctx, STG.x - 30, STG.y + 10, 120 * pop(t, 2.2, 0.4), () => P_.bottle(ctx, CREAM, P.t[0]));
    at(ctx, STG.x + 190, STG.y + 170, 85 * pop(t, T.rx), () => P_.capsule(ctx, PAL.yellow.t[2], CREAM));
    at(ctx, STG.x + 200, STG.y - 170, 95 * pop(t, T.when), () => P_.clock(ctx, CREAM, P.t[0], 8));
    // dose: three small dots counting under the bottle
    for (let k = 0; k < 3; k++) { const u = pop(t, T.dose + k * 0.1, 0.25); if (u > 0) G.disc(ctx, STG.x - 120 + k * 60, STG.y + 245, 17 * u, PAL.yellow.t[3]); }
    at(ctx, STG.x - 250, STG.y + 110, 70 * pop(t, T.otc), () => P_.bottle(ctx, PAL.yellow.t[3], P.t[0]));
    at(ctx, STG.x - 240, STG.y - 170, 85 * pop(t, T.supp), () => P_.leaf(ctx, PAL.yellow.t[2]));
    textBlock(ctx, lt, { meta: '01 / 03  ·  BRING', title: 'MED LIST', px: 220, sub: 'your medication list', spx: 48, y: 1210, k: 0.1, fg });
    let x = 80; const bg = P.t[0];
    x += chip(ctx, x, 1330, 'EVERY Rx', fg, bg, inv(T.rx, T.rx + 0.3, t)) + 12;
    x += chip(ctx, x, 1330, 'DOSE', fg, bg, inv(T.dose, T.dose + 0.3, t)) + 12;
    chip(ctx, x, 1330, 'WHEN', fg, bg, inv(T.when, T.when + 0.3, t));
    x = 80; x += chip(ctx, x, 1400, '+ OVER-THE-COUNTER', fg, bg, inv(T.otc, T.otc + 0.3, t)) + 12;
    chip(ctx, x, 1400, '+ SUPPLEMENTS', fg, bg, inv(T.supp, T.supp + 0.3, t));
  }
  function nums(ctx, t) {
    const lt = t - 10.37, P = ground(ctx, 'coral', 21, lt), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[0], lt);
    const k = pop(t, 10.45, 0.4); at(ctx, STG.x, STG.y + 10, 120 * k, () => P_.board(ctx, CREAM, PAL.sky.t[4]));
    if (k > 0) {
      // summary rows on the sheet, then the BP trend (two lines) and the pulse line, drawn on their words
      const sx = STG.x - 100, sw = 200;
      for (let r = 0; r < 3; r++) { const u = E.o3(inv(T.sum + r * 0.12, T.sum + r * 0.12 + 0.3, t)); if (u > 0) G.seg(ctx, [sx, STG.y - 110 + r * 34], [sx + sw * u * (r === 2 ? 0.6 : 1), STG.y - 110 + r * 34], 14, PAL.navy.t[3]); }
      const line = (y0, amp, ph, t0, col) => { const u = inv(t0, t0 + 0.6, t); if (u <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
        const n = Math.max(2, Math.ceil(8 * u)); for (let i = 0; i < n; i++) { const f = Math.min(i / 7, u), x = STG.x - 100 + 200 * f, y = y0 - amp * Math.sin(f * 7 + ph) - f * 18; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
      line(STG.y + 20, 14, 0, T.bp, P.t[1]); line(STG.y + 70, 10, 1.3, T.bp + 0.25, P.t[3]);
      line(STG.y + 140, 12, 2.4, T.pulse, PAL.navy.t[2]);
    }
    at(ctx, STG.x + 220, STG.y + 190, 70 * pop(t, T.pulse), () => P_.heart(ctx, PAL.yellow.t[2]));
    textBlock(ctx, lt, { meta: '02 / 03  ·  BRING', title: 'NUMBERS', px: 230, sub: 'a summary of your readings', spx: 46, y: 1210, k: 0.1, fg });
    let x = 80; const bg = P.t[0];
    x += chip(ctx, x, 1330, 'SUMMARY', fg, bg, inv(T.sum, T.sum + 0.3, t)) + 12;
    chip(ctx, x, 1330, 'BLOOD PRESSURE', fg, bg, inv(T.bp, T.bp + 0.3, t));
    chip(ctx, 80, 1400, 'PULSE TREND', fg, bg, inv(T.pulse, T.pulse + 0.3, t));
  }
  function ques(ctx, t) {
    const lt = t - 14.97, P = ground(ctx, 'yellow', 31, lt), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y, STG.r, P.t[4], lt);
    at(ctx, STG.x, STG.y - 20, 120 * pop(t, 15.05, 0.4), () => P_.bubble(ctx, PAL.navy.t[2]));
    ctx.save(); ctx.font = F.en(900, 120); ctx.textAlign = 'center'; ctx.fillStyle = CREAM;
    [-110, 0, 110].forEach((dx, i) => { const u = pop(t, T.q - 0.25 + i * 0.16, 0.28); if (u > 0) { ctx.save(); ctx.translate(STG.x + dx, STG.y - 20); ctx.scale(u, u); ctx.fillText('?', 0, 40); ctx.restore(); } });
    ctx.restore();
    // written down: the pencil writes three lines under the bubble
    const pu = inv(T.written, T.written + 1.4, t);
    for (let r = 0; r < 3; r++) { const u = clamp(pu * 3 - r); if (u > 0) G.seg(ctx, [STG.x - 170, STG.y + 210 + r * 40], [STG.x - 170 + (r === 2 ? 220 : 320) * u, STG.y + 210 + r * 40], 13, PAL.navy.t[1]); }
    if (t > T.written - 0.2) { const r = Math.min(2, Math.floor(pu * 3)), u = clamp(pu * 3 - r); at(ctx, STG.x - 170 + (r === 2 ? 220 : 320) * u + 40, STG.y + 170 + r * 40, 80, () => P_.pencil(ctx, PAL.coral.t[2], PAL.navy.t[1])); }
    textBlock(ctx, lt, { meta: '03 / 03  ·  BRING', title: 'QUESTIONS', px: 200, sub: 'written down before you go', spx: 46, y: 1210, k: 0.1, fg });
    chip(ctx, 80, 1330, 'WRITE THEM DOWN FIRST', CREAM, PAL.navy.t[1], inv(T.written, T.written + 0.3, t));
    chip(ctx, 80, 1400, 'EASY TO FORGET IN THE ROOM', CREAM, PAL.navy.t[1], inv(T.forget, T.forget + 0.3, t));
  }
  const ICON = [['bottle', 'LIST', T.list], ['board', 'NUMBERS', T.numbers], ['bubble', 'QUESTIONS', T.questions]];
  function recap(ctx, t) {
    const lt = t - 20.99, P = ground(ctx, 'navy', 41, lt, 0.5), fg = P.fg;
    ICON.forEach(([k, lab, t0], i) => {
      const cx = 190 + i * 350, cy = 520, u = pop(t, 21.0 + i * 0.08, 0.35);
      if (u <= 0) return;
      stageDisc(ctx, cx, cy, 150 * u, P.t[0], lt);
      at(ctx, cx, cy, 46 * u, () => P_[k](ctx, CREAM, P.t[3]));
      const d = pop(t, t0, 0.3); if (d > 0) { G.disc(ctx, cx + 110, cy - 110, 52 * d, PAL.yellow.t[2]); tick(ctx, cx + 110, cy - 110, 52, INK, inv(t0, t0 + 0.3, t)); }
      ctx.save(); ctx.font = F.mono(26); ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.fillStyle = rgba(fg, 0.85 * clamp(u)); ctx.fillText(lab, cx, cy + 210); ctx.restore();
    });
    G.typeText(ctx, 'RECAP  ·  3 / 3', 84, 900, F.mono(24), rgba(fg, 0.78), inv(0.05, 0.4, lt), { ls: '4px' });
    G.maskText(ctx, 'YOUR LIST.', 74, 1060, F.en(900, 120), fg, inv(T.list - 0.05, T.list + 0.4, t), { ls: '-2px' });
    G.maskText(ctx, 'YOUR NUMBERS.', 74, 1200, F.en(900, 120), fg, inv(T.numbers - 0.05, T.numbers + 0.4, t), { ls: '-2px' });
    G.maskText(ctx, 'YOUR QUESTIONS.', 74, 1340, F.en(900, 106), PAL.yellow.t[2], inv(T.questions - 0.05, T.questions + 0.4, t), { ls: '-2px' });
  }
  function endCard(ctx, t) {
    const lt = t - 23.57, P = ground(ctx, 'teal', 51, lt), fg = P.fg;
    stageDisc(ctx, STG.x, STG.y + 20, 300, P.t[0], lt);
    at(ctx, STG.x, STG.y + 80, 95 * pop(t, 23.6, 0.4), () => P_.bag(ctx, CREAM, P.t[3]));
    [['bottle', -130], ['board', 0], ['bubble', 130]].forEach(([k, dx], i) => at(ctx, STG.x + dx, STG.y - 120, 34 * pop(t, 23.8 + i * 0.15, 0.35), () => P_[k](ctx, PAL.yellow.t[2], PAL.yellow.t[0])));
    textBlock(ctx, lt, { meta: 'BEFORE EVERY VISIT', title: '3 THINGS', px: 250, sub: 'TO BRING TO EVERY APPOINTMENT', spx: 42, y: 1290, k: 0.05, fg });
    G.hair(ctx, 80, 1400, 920, rgba(fg, 0.7), E.o3(inv(T.every, T.every + 0.6, t)), 4);
    // the LynxFlow wordmark on a cream plate, top of frame
    const L = window.LOGO, lg = E.oExp(inv(24.4, 24.9, t));
    if (L && L.naturalWidth && lg > 0) { const w = 420, h = w * L.naturalHeight / L.naturalWidth; ctx.save(); ctx.globalAlpha = lg; G.rrect(ctx, W / 2 - w / 2 - 28, 130, w + 56, h + 40, 14, CREAM); ctx.drawImage(L, W / 2 - w / 2, 150, w, h); ctx.restore(); }
  }

  // ───────── HUD + subtitles ─────────
  function hud(ctx, t, P) {
    if (t >= 23.57) return;
    const fg = P.fg, idx = t < 2.13 ? 0 : t < 10.37 ? 1 : t < 14.97 ? 2 : t < 20.99 ? 3 : 4;
    ctx.save(); ctx.font = F.mono(22); ctx.letterSpacing = '4px'; ctx.fillStyle = rgba(fg, 0.8);
    ctx.textAlign = 'left'; ctx.fillText('CARE VISIT', 64, 92); ctx.textAlign = 'right'; ctx.fillText(idx === 0 ? 'CHECKLIST' : idx === 4 ? 'ALL SET' : pad2(idx) + ' / 03', W - 64, 92);
    const x0 = 64, x1 = W - 64, y = 1840, gw = (x1 - x0 - 40) / 3;
    for (let i = 0; i < 3; i++) { const on = idx === 4 || i + 1 <= idx; ctx.fillStyle = rgba(fg, on ? (i + 1 === idx ? 1 : 0.75) : 0.28); ctx.fillRect(x0 + i * (gw + 20), y - (i + 1 === idx ? 4 : 0), gw, i + 1 === idx ? 10 : 4); }
    ctx.restore();
  }
  function wrap(ctx, s, max) { const out = []; let cur = ''; for (const w of s.split(' ')) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > max && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }
  function subtitles(ctx, t, P) {
    const c = CUES.find((q, i) => t >= q.t0 && t < q.t1 && !(CUES[i + 1] && t >= CUES[i + 1].t0)); if (!c) return;
    const lt = t - c.t0, out = c.t1 - t, band = light(P) ? PAL.navy.t[0] : P.t[0];
    ctx.save(); ctx.font = F.en(700, 40); const L = wrap(ctx, c.en, 860), bw = Math.max(...L.map((l) => ctx.measureText(l).width)) + 60, bh = L.length * 52 + 34, x = 64, y = 1590;
    const p = E.oExp(inv(0, 0.22, lt)) * E.oExp(inv(0, 0.2, out));
    ctx.fillStyle = band; ctx.fillRect(x, y, bw * p, bh); ctx.beginPath(); ctx.rect(x, y, bw * p, bh); ctx.clip();
    L.forEach((l, k) => G.maskText(ctx, l, x + 30, y + 58 + k * 52, F.en(700, 40), CREAM, inv(0.04 + k * 0.04, 0.3 + k * 0.04, lt)));
    ctx.restore();
  }

  // ───────── transitions + frame ─────────
  const TA = 0.12, TB = 0.26, bufA = G.canvas(), bufB = G.canvas(), bufSub = G.canvas();
  const shotIdx = (t) => { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return i; return 0; };
  const DRAW = { hook, meds, nums, ques, recap, end: endCard };
  const drawShot = (ctx, s, t) => { ctx.save(); DRAW[s.kind](ctx, t); ctx.restore(); };
  function composite(ctx, type, p, A, B) {
    const S = CELL;
    if (type === 'rows') {
      ctx.drawImage(A, 0, 0);
      for (let j = 0; j * S < H; j++) { const pj = E.ioExp(clamp(p * 1.5 - (j % 6) * 0.08)), dir = j % 2 ? 1 : -1;
        ctx.drawImage(A, 0, j * S, W, S, dir * W * 0.25 * pj, j * S, W, S); ctx.drawImage(B, 0, j * S, W, S, -dir * W * (1 - pj), j * S, W, S); }
    } else if (type === 'cols') {
      const cw = S; ctx.drawImage(A, 0, 0);
      for (let i = 0; i * cw < W; i++) { const pj = E.ioExp(clamp(p * 1.5 - i * 0.08)), dir = i % 2 ? 1 : -1; ctx.drawImage(B, i * cw, 0, cw, H, i * cw, -dir * H * (1 - pj), cw, H); }
    } else if (type === 'quarter') {
      ctx.drawImage(A, 0, 0); ctx.save(); ctx.beginPath();
      for (let j = 0; j * S < H; j++) for (let i = 0; i * S < W; i++) { const d = (i + j) * 0.03, r = S * 1.42 * E.o3(clamp((p - d) / 0.5)); if (r <= 0) continue;
        const corner = (i + j) % 4, cx = i * S + (corner === 1 || corner === 2 ? S : 0), cy = j * S + (corner >= 2 ? S : 0); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); }
      ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    }
  }
  function frame(ctx, t) {
    const i = shotIdx(t), s = SHOTS[i], nx = SHOTS[i + 1]; let tr = null;
    if (nx && TRANS[nx.t0] && t >= nx.t0 - TA) tr = [s, nx]; else if (i > 0 && TRANS[s.t0] && t < s.t0 + TB) tr = [SHOTS[i - 1], s];
    if (tr) {
      const ca = bufA.getContext('2d'), cb = bufB.getContext('2d'); ca.setTransform(1, 0, 0, 1, 0, 0); cb.setTransform(1, 0, 0, 1, 0, 0);
      const [a, b] = tr, p = clamp((t - (b.t0 - TA)) / (TA + TB));
      drawShot(ca, a, t); drawShot(cb, b, Math.max(t, b.t0)); composite(ctx, TRANS[b.t0], p, bufA, bufB);
    } else drawShot(ctx, s, t);
    const P = PAL[SHOTS[i].pk]; hud(ctx, t, P); subtitles(ctx, t, P);
  }
  const isFast = (t) => SHOTS.some((s) => s.t0 > 0 && t >= s.t0 - TA && t < s.t0 + TB);

  // ───────── page contract ─────────
  const EV = [{ t: 0.15, type: 'vo' }];
  SHOTS.forEach((s) => { if (s.t0 > 0) EV.push({ t: s.t0, type: 'cut', kind: TRANS[s.t0] }); });
  [0.05, 0.55, 0.75, 0.95, 2.2, T.rx, T.dose, T.when, T.otc, T.supp, 10.45, T.sum, T.bp, T.pulse, 15.05, T.q - 0.25, T.q - 0.09, T.q + 0.07, 23.6, 23.8, 23.95, 24.1].forEach((t) => EV.push({ t: +t.toFixed(3), type: 'pop' }));
  [T.list, T.numbers, T.questions].forEach((t) => EV.push({ t, type: 'tick' }));
  [0.12, 2.23, 10.47, 15.07, T.list - 0.05, T.numbers - 0.05, T.questions - 0.05, 23.62].forEach((t) => EV.push({ t: +t.toFixed(3), type: 'title' }));
  EV.push({ t: T.written, type: 'write', d: 1.4 }, { t: 24.4, type: 'logo' }, { t: T.sum, type: 'write', d: 0.6 }, { t: T.bp, type: 'write', d: 1.2 });
  const ctxMain = document.getElementById('c').getContext('2d');
  window.DUR = DUR; window.EV = EV.sort((a, b) => a.t - b.t);
  window.render = (t) => {
    const ctx = ctxMain; ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!isFast(t)) { frame(ctx, t); return; }
    const N = 5, sh = 0.45 / 30, sc = bufSub.getContext('2d'), i0 = shotIdx(t);
    for (let k = 0; k < N; k++) { sc.setTransform(1, 0, 0, 1, 0, 0); let ts = t - sh / 2 + (sh * k) / (N - 1); if (shotIdx(ts) !== i0) ts = t; frame(sc, ts); ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(bufSub, 0, 0); }
    ctx.globalAlpha = 1;
  };
  window.TEXTS = (t) => {
    const s = SHOTS[shotIdx(t)], out = [], add = (id, text, x0, y0, x1, y1) => out.push({ id, text, x0, y0, x1, y1 });
    if (s.kind === 'hook' && t > 0.7) add('h', '3 THINGS', 70, 1090, 1000, 1310);
    if (s.kind === 'meds' && t > 2.7) add('m', 'MED LIST', 70, 1040, 1000, 1230);
    if (s.kind === 'nums' && t > 10.9) add('n', 'NUMBERS', 70, 1040, 1000, 1230);
    if (s.kind === 'ques' && t > 15.5) add('q', 'QUESTIONS', 70, 1040, 1000, 1230);
    if (s.kind === 'end' && t > 24.2) add('e', '3 THINGS', 70, 1090, 1000, 1310);
    return out;
  };
})();

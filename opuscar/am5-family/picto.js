// picto.js: shared Pictogram Motion film kit for the vertical LynxFlow shorts (needs engine.js = window.G).
// Lifted from opuscar/adv6-pictogram/film.js and generalized: cards on a drifting motif pattern, a stage disc,
// pictograms, mask-slide titles, chips on the spoken words, grid transitions, a HUD and phrase captions.
// A film calls PictoFilm({ DUR, SHOTS: [{ t0, pk, draw(ctx, t, lt) }], TRANS: { t0: 'rows'|'cols'|'quarter' }, caps, hud, EV }).
(function () {
  const { W, H, E, PAL, clamp, lerp, inv, rgba, CELL } = G;
  const F = G.F, CREAM = G.CREAM, INK = G.INK;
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
  function chip(ctx, x, y, text, fg, bg, p, px = 28) {
    if (p <= 0) return 0;
    ctx.save(); ctx.font = F.mono(px); ctx.letterSpacing = '3px';
    const tw = ctx.measureText(text).width + 34, q = E.oExp(clamp(p));
    ctx.fillStyle = bg; ctx.fillRect(x, y, tw * q, px + 22);
    ctx.beginPath(); ctx.rect(x, y, tw * q, px + 22); ctx.clip();
    ctx.fillStyle = fg; ctx.fillText(text, x + 17, y + px + 5);
    ctx.restore(); return tw;
  }
  function fitPx(ctx, s, px, max, w = 900) { ctx.save(); ctx.font = F.en(w, px); ctx.letterSpacing = -0.02 * px + 'px'; while (ctx.measureText(s).width > max && px > 40) { px -= 4; ctx.font = F.en(w, px); ctx.letterSpacing = -0.02 * px + 'px'; } ctx.restore(); return px; }
  function textBlock(ctx, lt, o) {     // meta · title (mask-slide) · sub (heavy); o.k < 0 = already revealed at the shot's first frame
    const x = 80, fg = o.fg;
    if (o.meta) G.typeText(ctx, o.meta, x + 4, o.y - o.px * 0.86 - 14, F.mono(26), rgba(fg, 0.8), o.k < 0 ? 1 : inv(0.05, 0.4, lt), { ls: '4px' });
    const px = fitPx(ctx, o.title, o.px, 920);
    G.maskText(ctx, o.title, x - 6, o.y, F.en(900, px), fg, o.k < 0 ? 1 : inv(o.k, o.k + 0.45, lt), { ls: -0.02 * px + 'px' });
    if (o.title2) { const p2 = fitPx(ctx, o.title2, o.px, 920); G.maskText(ctx, o.title2, x - 6, o.y + p2 * 0.95, F.en(900, p2), o.fg2 || fg, o.k2 != null ? inv(o.k2, o.k2 + 0.45, lt) : o.k < 0 ? 1 : inv(o.k + 0.1, o.k + 0.55, lt), { ls: -0.02 * p2 + 'px' }); }
    if (o.sub) { const sy = o.y + (o.title2 ? o.px * 0.95 : 0) + 80; G.maskText(ctx, o.sub, x, sy, F.en(800, fitPx(ctx, o.sub, o.spx || 50, 920, 800)), o.subCol || fg, o.k < 0 ? 1 : inv(o.k + 0.12, o.k + 0.57, lt), { ls: '1px' }); }
  }
  // pictograms (unit ~ 1 = 100 px; round caps, discs, capsules; two tones at most)
  const P_ = {
    bag(ctx, a, b) { ctx.strokeStyle = a; ctx.lineWidth = 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -0.9, 0.7, Math.PI, 0); ctx.stroke(); G.rrect(ctx, -1.5, -0.9, 3.0, 2.4, 0.3, a); G.rrect(ctx, -1.5, -0.9, 3.0, 0.42, 0.2, b); },
    bottle(ctx, a, b) { G.rrect(ctx, -0.95, -1.65, 1.9, 0.6, 0.14, b); G.rrect(ctx, -0.8, -1.0, 1.6, 2.55, 0.26, a); G.rrect(ctx, -0.8, -0.35, 1.6, 0.95, 0, b); G.seg(ctx, [-0.45, 0.12], [0.45, 0.12], 0.16, a); },
    capsule(ctx, a, b) { ctx.save(); ctx.rotate(-0.6); G.rrect(ctx, -0.7, -0.3, 0.7, 0.6, [0.3, 0, 0, 0.3], a); G.rrect(ctx, 0, -0.3, 0.7, 0.6, [0, 0.3, 0.3, 0], b); ctx.restore(); },
    clock(ctx, a, b, h = 8) { G.disc(ctx, 0, 0, 0.62, a); G.disc(ctx, 0, 0, 0.48, b); const ha = (h / 12) * Math.PI * 2 - Math.PI / 2; G.seg(ctx, [0, 0], [Math.cos(ha) * 0.26, Math.sin(ha) * 0.26], 0.1, a); G.seg(ctx, [0, 0], [0, -0.36], 0.08, a); },
    board(ctx, a, b) { G.rrect(ctx, -1.25, -1.6, 2.5, 3.3, 0.22, a); G.rrect(ctx, -1.05, -1.35, 2.1, 2.85, 0.1, b); G.rrect(ctx, -0.5, -1.8, 1.0, 0.5, 0.18, a); },
    heart(ctx, a) { ctx.fillStyle = a; ctx.beginPath(); ctx.arc(-0.24, -0.1, 0.27, Math.PI, 0); ctx.arc(0.24, -0.1, 0.27, Math.PI, 0); ctx.lineTo(0, 0.55); ctx.closePath(); ctx.fill(); },
    bubble(ctx, a) { G.rrect(ctx, -1.55, -1.25, 3.1, 2.1, 0.5, a); G.poly(ctx, [[-0.9, 0.7], [-0.2, 0.7], [-1.05, 1.45]], a); },
    pencil(ctx, a, b) { ctx.save(); ctx.rotate(0.75); G.rrect(ctx, -0.17, -1.2, 0.34, 1.6, 0.08, a); G.poly(ctx, [[-0.17, 0.4], [0.17, 0.4], [0, 0.78]], b); G.rrect(ctx, -0.17, -1.35, 0.34, 0.2, 0.06, b); ctx.restore(); },
    person(ctx, a) { G.disc(ctx, 0, -1.25, 0.46, a); G.rrect(ctx, -0.72, -0.62, 1.44, 1.95, [0.62, 0.62, 0.12, 0.12], a); },
    small(ctx, a) { G.disc(ctx, 0, -0.78, 0.33, a); G.rrect(ctx, -0.5, -0.36, 1.0, 1.25, [0.45, 0.45, 0.1, 0.1], a); },
    elder(ctx, a, b) { G.disc(ctx, 0, -1.2, 0.44, a); G.rrect(ctx, -0.7, -0.6, 1.4, 1.9, [0.6, 0.6, 0.12, 0.12], a); G.seg(ctx, [0.95, -0.2], [0.95, 1.3], 0.13, b); G.seg(ctx, [0.95, -0.2], [0.65, -0.2], 0.13, b); },
    gauge(ctx, a, b, k = 0.6) { G.disc(ctx, 0, 0, 0.95, a); G.disc(ctx, 0, 0, 0.74, b); for (let i = 0; i <= 6; i++) { const q = Math.PI * (0.8 + 1.4 * i / 6); G.seg(ctx, [Math.cos(q) * 0.56, Math.sin(q) * 0.56], [Math.cos(q) * 0.66, Math.sin(q) * 0.66], 0.08, a); } const q = Math.PI * (0.8 + 1.4 * k); G.seg(ctx, [0, 0], [Math.cos(q) * 0.5, Math.sin(q) * 0.5], 0.13, a); G.disc(ctx, 0, 0, 0.12, a); },
    cuff(ctx, a, b) { G.rrect(ctx, -1.3, -0.55, 2.6, 1.1, 0.25, a); G.rrect(ctx, -0.9, -0.3, 1.0, 0.6, 0.12, b); G.seg(ctx, [1.3, 0], [1.75, 0.6], 0.12, a); G.disc(ctx, 1.85, 0.85, 0.32, a); },
    calendar(ctx, a, b) { G.rrect(ctx, -1.2, -1.0, 2.4, 2.2, 0.2, a); G.rrect(ctx, -1.2, -1.0, 2.4, 0.6, [0.2, 0.2, 0, 0], b); G.seg(ctx, [-0.6, -1.25], [-0.6, -0.8], 0.16, b); G.seg(ctx, [0.6, -1.25], [0.6, -0.8], 0.16, b); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) G.disc(ctx, -0.78 + c * 0.52, -0.05 + r * 0.42, 0.1, b); },
    briefcase(ctx, a, b) { ctx.strokeStyle = a; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.roundRect(-0.45, -1.05, 0.9, 0.55, 0.15); ctx.stroke(); G.rrect(ctx, -1.25, -0.7, 2.5, 1.7, 0.2, a); G.rrect(ctx, -1.25, -0.25, 2.5, 0.18, 0, b); },
    coin(ctx, a, b) { G.disc(ctx, 0, 0, 0.8, a); G.disc(ctx, 0, 0, 0.62, b); ctx.fillStyle = a; ctx.font = '900 0.9px "Inter Tight"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.05); },
    scale(ctx, a, b) { G.rrect(ctx, -1.2, -0.5, 2.4, 1.3, 0.3, a); G.rrect(ctx, -0.6, -0.3, 1.2, 0.45, 0.1, b); G.seg(ctx, [-0.1, -0.1], [0.2, -0.22], 0.08, a); },
    hand(ctx, a) { G.rrect(ctx, -0.6, -0.3, 1.3, 1.2, 0.35, a); for (let i = 0; i < 4; i++) G.rrect(ctx, -0.55 + i * 0.32, -1.1 + Math.abs(i - 1.5) * 0.12, 0.26, 1.0, 0.13, a); G.rrect(ctx, -1.05, -0.1, 0.6, 0.28, 0.14, a); },
    house(ctx, a, b) { G.poly(ctx, [[-1.3, -0.1], [0, -1.25], [1.3, -0.1]], a); G.rrect(ctx, -1.0, -0.2, 2.0, 1.4, 0.1, a); G.rrect(ctx, -0.25, 0.4, 0.5, 0.8, 0.08, b); },
    phone(ctx, a, b) { G.rrect(ctx, -0.6, -1.1, 1.2, 2.2, 0.22, a); G.rrect(ctx, -0.48, -0.9, 0.96, 1.6, 0.06, b); G.disc(ctx, 0, 0.88, 0.09, b); },
    check(ctx, a) { G.seg(ctx, [-0.5, 0], [-0.12, 0.38], 0.22, a); G.seg(ctx, [-0.12, 0.38], [0.6, -0.45], 0.22, a); },
  };
  function tick(ctx, x, y, s, col, p) {
    if (p <= 0) return; const a = [x - 0.5 * s, y], b = [x - 0.12 * s, y + 0.38 * s], c = [x + 0.6 * s, y - 0.45 * s];
    const u = E.o3(p), m = clamp(u * 2), n = clamp(u * 2 - 1);
    G.seg(ctx, a, [lerp(a[0], b[0], m), lerp(a[1], b[1], m)], 0.2 * s, col); if (n > 0) G.seg(ctx, b, [lerp(b[0], c[0], n), lerp(b[1], c[1], n)], 0.2 * s, col);
  }
  function ground(ctx, pk, seed, lt, spread = 0.42) {
    const P = PAL[pk]; ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, G.pattern(pk, seed, { spread, density: 0.42, set: 'care' }), rowDrift(lt, seed));
    return P;
  }
  function logoPlate(ctx, y, p, w = 420) {
    const L = window.LOGO; if (!L || !L.naturalWidth || p <= 0) return;
    const h = w * L.naturalHeight / L.naturalWidth; ctx.save(); ctx.globalAlpha = clamp(p); G.rrect(ctx, W / 2 - w / 2 - 28, y, w + 56, h + 40, 14, CREAM); ctx.drawImage(L, W / 2 - w / 2, y + 20, w, h); ctx.restore();
  }
  function wrap(ctx, s, max) { const out = []; let cur = ''; for (const w of s.split(' ')) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > max && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }
  window.PK = { pop, at, chip, textBlock, stageDisc, ground, P_, tick, STG, logoPlate, fitPx, wrap, F, CREAM, INK, PAL, E, clamp, lerp, inv, rgba, W, H };

  window.PictoFilm = function (S) {
    const { DUR, SHOTS, TRANS } = S;
    SHOTS.forEach((s, i) => (s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR));
    const CAPS = S.caps || [];
    function subtitles(ctx, t, P) {
      const c = window.capAt(CAPS, t); if (!c) return;
      const lt = t - c.t0, out = c.t1 - t, band = P.fg !== CREAM ? PAL.navy.t[0] : (S.band || INK);
      ctx.save(); ctx.font = F.en(800, 48); const bw = ctx.measureText(c.s).width + 64, bh = 82, x = 64, y = S.capY || 1560;
      const p = E.oExp(inv(0, 0.14, lt)) * E.oExp(inv(0, 0.08, out));
      ctx.fillStyle = band; ctx.fillRect(x, y, bw * p, bh); ctx.beginPath(); ctx.rect(x, y, bw * p, bh); ctx.clip();
      G.maskText(ctx, c.s, x + 32, y + 60, F.en(800, 48), CREAM, inv(0.02, 0.2, lt));
      ctx.restore();
    }
    const TA = 0.12, TB = 0.26, bufA = G.canvas(), bufB = G.canvas(), bufSub = G.canvas();
    const shotIdx = (t) => { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return i; return 0; };
    const drawShot = (ctx, s, t) => { ctx.save(); s.draw(ctx, t, t - s.t0); ctx.restore(); };
    function composite(ctx, type, p, A, B) {
      const S_ = CELL;
      if (type === 'rows') {
        ctx.drawImage(A, 0, 0);
        for (let j = 0; j * S_ < H; j++) { const pj = E.ioExp(clamp(p * 1.5 - (j % 6) * 0.08)), dir = j % 2 ? 1 : -1;
          ctx.drawImage(A, 0, j * S_, W, S_, dir * W * 0.25 * pj, j * S_, W, S_); ctx.drawImage(B, 0, j * S_, W, S_, -dir * W * (1 - pj), j * S_, W, S_); }
      } else if (type === 'cols') {
        ctx.drawImage(A, 0, 0);
        for (let i = 0; i * S_ < W; i++) { const pj = E.ioExp(clamp(p * 1.5 - i * 0.08)), dir = i % 2 ? 1 : -1; ctx.drawImage(B, i * S_, 0, S_, H, i * S_, -dir * H * (1 - pj), S_, H); }
      } else {
        ctx.drawImage(A, 0, 0); ctx.save(); ctx.beginPath();
        for (let j = 0; j * S_ < H; j++) for (let i = 0; i * S_ < W; i++) { const d = (i + j) * 0.03, r = S_ * 1.42 * E.o3(clamp((p - d) / 0.5)); if (r <= 0) continue;
          const corner = (i + j) % 4, cx = i * S_ + (corner === 1 || corner === 2 ? S_ : 0), cy = j * S_ + (corner >= 2 ? S_ : 0); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); }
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
      const P = PAL[SHOTS[i].pk]; if (S.hud) S.hud(ctx, t, P, i); subtitles(ctx, t, P);
    }
    const isFast = (t) => SHOTS.some((s) => s.t0 > 0 && t >= s.t0 - TA && t < s.t0 + TB);
    const EV = (S.EV || []).slice();
    SHOTS.forEach((s) => { if (s.t0 > 0) EV.push({ t: s.t0, type: 'cut', kind: TRANS[s.t0] }); });
    const ctxMain = document.getElementById('c').getContext('2d');
    window.DUR = DUR; window.EV = EV.sort((a, b) => a.t - b.t);
    window.render = (t) => {
      const ctx = ctxMain; ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!isFast(t)) { frame(ctx, t); return; }
      const N = 5, sh = 0.45 / 30, sc = bufSub.getContext('2d'), i0 = shotIdx(t);
      for (let k = 0; k < N; k++) { sc.setTransform(1, 0, 0, 1, 0, 0); let ts = t - sh / 2 + (sh * k) / (N - 1); if (shotIdx(ts) !== i0) ts = t; frame(sc, ts); ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(bufSub, 0, 0); }
      ctx.globalAlpha = 1;
    };
    window.TEXTS = (t) => { const c = window.capAt(CAPS, t); return c ? [c.s] : []; };
  };
})();

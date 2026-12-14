// stick.js: Stick-figure Explainer kit for the vertical LynxFlow story series (week of 15 Dec 2026). window.ST
// The rig is ported from the Lemo-Opuscar demo (styles/stick-explainer/demo/index.html): even-hose figures,
// one quadratic curve per limb, the head on the neck, damped springs per joint. Re-laid for 1080x1920.
// Accent = LynxFlow orange and always means THE DATA (a dose, a reading, a signal).
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const C = { paper: '#F3F0EA', ink: '#24242C', mute: '#9C978C', tint: '#E2DDD2', sig: '#F2683A', soft: '#F8C9B4' };
  const EN = 'Jost';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const eo = (u) => 1 - Math.pow(1 - clamp(u), 3);
  const back = (u, s = 1.9) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2));
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- paper ----------
  let paperC = null;
  function paper() {
    if (!paperC) {
      paperC = document.createElement('canvas'); paperC.width = W; paperC.height = H;
      const x = paperC.getContext('2d'); x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
      const id = x.getImageData(0, 0, W, H), d = id.data, r = mulberry(11);
      for (let i = 0; i < d.length; i += 4) { const n = (r() + r() - 1) * 3.2; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      x.putImageData(id, 0, 0);
    }
    g.drawImage(paperC, 0, 0);
  }

  // ---------- skeleton (units: figure height = 1; angle 0 points down, +pi/2 right) ----------
  const GEO = { thigh: .215, shin: .215, hipH: .42, spine: .285, sh: .065, upper: .18, fore: .155, headR: .112, stance: .09 };
  const rest = () => ({ hx: 0, hy: 0, lean: 0, bend: 0, head: 0, la: -.56, lb: .24, ra: .56, rb: -.24, lfx: 0, lfy: 0, rfx: 0, rfy: 0, hdx: 0, hdy: 0 });
  const KEYS = Object.keys(rest());
  const dirv = (a) => [Math.sin(a), Math.cos(a)];
  function ik(Hp, F, L1, L2, side) {
    let dx = F[0] - Hp[0], dy = F[1] - Hp[1], d = Math.hypot(dx, dy); const m = (L1 + L2) * .9995;
    if (d > m) { F = [Hp[0] + dx / d * m, Hp[1] + dy / d * m]; dx = F[0] - Hp[0]; dy = F[1] - Hp[1]; d = m; }
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const px = Hp[0] + a * dx / d, py = Hp[1] + a * dy / d; let nx = -dy / d, ny = dx / d;
    if (nx * side < 0) { nx = -nx; ny = -ny; }
    return [[px + nx * h, py + ny * h], F];
  }
  function joints(f, p, S) {
    const bx = f.x, gy = f.gy;
    const Hp = [bx + p.hx * S, gy - (GEO.hipH - p.hy) * S];
    const sd = dirv(Math.PI - p.lean);
    const N = [Hp[0] + sd[0] * GEO.spine * S, Hp[1] + sd[1] * GEO.spine * S];
    const mid = [(Hp[0] + N[0]) / 2, (Hp[1] + N[1]) / 2], perp = [-sd[1], sd[0]];
    const Cc = [mid[0] + perp[0] * p.bend * S, mid[1] + perp[1] * p.bend * S];
    const u = 1 - GEO.sh / GEO.spine;
    const Sh = [(1 - u) * (1 - u) * Hp[0] + 2 * (1 - u) * u * Cc[0] + u * u * N[0], (1 - u) * (1 - u) * Hp[1] + 2 * (1 - u) * u * Cc[1] + u * u * N[1]];
    const lag = clamp(p.hdx / GEO.headR * .9, -.35, .35);
    const hd = dirv(Math.PI - (p.lean + p.head + lag)), hr = GEO.headR * S;
    const Hd = [N[0] + hd[0] * hr, N[1] + hd[1] * hr];
    const arm = (a, b) => { const e = dirv(a), E = [Sh[0] + e[0] * GEO.upper * S, Sh[1] + e[1] * GEO.upper * S]; const w = dirv(a + b); return [E, [E[0] + w[0] * GEO.fore * S, E[1] + w[1] * GEO.fore * S]]; };
    const footL = [bx + (-GEO.stance + p.lfx) * S, gy - p.lfy * S], footR = [bx + (GEO.stance + p.rfx) * S, gy - p.rfy * S];
    return { Hp, N, Cc, Sh, Hd, aL: arm(p.la, p.lb), aR: arm(p.ra, p.rb), lL: ik(Hp, footL, GEO.thigh * S, GEO.shin * S, -1), lR: ik(Hp, footR, GEO.thigh * S, GEO.shin * S, 1) };
  }
  function ctrl(A, B, E, k) { const m = [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2]; return [B[0] + (B[0] - m[0]) * k, B[1] + (B[1] - m[1]) * k]; }
  // f: {x, gy, S, col, fill}; p: pose; grow: 0..1 pop-in scale (grows out of the ground)
  function figure(f, p, grow = 1, alpha = 1) {
    if (grow <= 0.001 || alpha <= 0) return null;
    const S = f.S * grow, j = joints(f, p, S), col = f.col || C.ink, fill = f.fill || C.paper;
    const sc = clamp(Math.sqrt(f.S / 380), .6, 1.15) * Math.min(1, grow * 1.2);
    const w = Math.max(3, 8.5 * sc), hw = Math.max(3, 8 * sc), k = .8;
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.beginPath();
    for (const [K, F] of [j.lL, j.lR]) { const Q = ctrl(j.Hp, K, F, k); g.moveTo(j.Hp[0], j.Hp[1]); g.quadraticCurveTo(Q[0], Q[1], F[0], F[1]); }
    g.moveTo(j.Hp[0], j.Hp[1]); g.quadraticCurveTo(j.Cc[0], j.Cc[1], j.N[0], j.N[1]);
    for (const [El, Hn] of [j.aL, j.aR]) { const Q = ctrl(j.Sh, El, Hn, k); g.moveTo(j.Sh[0], j.Sh[1]); g.quadraticCurveTo(Q[0], Q[1], Hn[0], Hn[1]); }
    g.stroke();
    g.beginPath(); g.arc(j.Hd[0], j.Hd[1], GEO.headR * S, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); g.lineWidth = hw; g.stroke();
    g.restore();
    return j;
  }

  // ---------- springs ----------
  const SPR = { hx: [20, .8], hy: [24, .62], lean: [13, .6], bend: [12, .55], head: [9, .42], la: [13, .58], ra: [13, .58], lb: [9.5, .46], rb: [9.5, .46], lfx: [30, .85], lfy: [30, .85], rfx: [30, .85], rfy: [30, .85] };
  // sim(target(t) -> pose, t0, t1): pre-integrated, repeatable; returns at(t) -> pose
  function sim(target, t0, t1) {
    const dt = 1 / 1200, every = 5, out = [];
    const s = { p: { ...target(t0) }, v: {} }; for (const k of KEYS) s.v[k] = 0;
    let step = 0;
    for (let t = t0; t <= t1 + 1e-9; t += dt, step++) {
      if (step % every === 0) out.push({ ...s.p });
      const tg = target(t);
      for (const k in SPR) { const [w, z] = SPR[k]; const a = w * w * (tg[k] - s.p[k]) - 2 * z * w * s.v[k]; s.v[k] += a * dt; s.p[k] += s.v[k] * dt; }
      s.p.hdx = clamp(-s.v.hx * .004, -.03, .03);
    }
    return (t) => { const f = (t - t0) * 240, i = clamp(Math.floor(f), 0, out.length - 2), u = clamp(f - i); const A = out[i], B = out[i + 1], q = {}; for (const k of KEYS) q[k] = lerp(A[k], B[k], u); return q; };
  }
  // pose helpers: each returns a partial pose to merge over rest()
  const POSE = {
    rest: {},
    up: { la: -2.25, lb: -.5, ra: 2.25, rb: .5 },                       // both arms up (cheer / lift)
    shrug: { la: -.62, lb: -1.05, ra: .62, rb: 1.05, head: .14, hy: .01 },  // elbows in, forearms out flat, palms up
    pointR: { ra: 1.75, rb: -.1, lean: .05 },                           // right arm points right
    pointL: { la: -1.75, lb: .1, lean: -.05 },
    think: { ra: .55, rb: 2.6, head: .18, lean: .03 },                   // hand to chin
    reachR: { ra: 1.45, rb: -.35, lean: .12, hx: .02 },
    slump: { la: -.25, lb: .05, ra: .25, rb: -.05, lean: .0, bend: -.03, head: -.35, hy: .02 },
  };
  // breathing + sway, unique per figure
  function idle(p, t, ph) { p.hx += .005 * Math.sin(t * 1.25 + ph); p.lean += .012 * Math.sin(t * 1.05 + ph * 1.3); p.hy += .004 * (.5 + .5 * Math.sin(t * 2.1 + ph)); p.la -= .03 * Math.sin(t * 1.5 + ph); p.ra += .03 * Math.sin(t * 1.5 + ph + .7); return p; }
  // keyed poses: keys = [[t, 'name' or {..}], ...]; anticipation dip on each change
  function keyed(keys, ph = 0) {
    return (t) => {
      let cur = keys[0];
      for (const k of keys) if (t >= k[0]) cur = k;
      const p = rest(); Object.assign(p, typeof cur[1] === 'string' ? POSE[cur[1]] : cur[1]);
      for (const k of keys) { const dip = Math.sin(Math.PI * seg(t, k[0] - .16, k[0] + .02)); if (k[0] > 0.01 && dip > 0) p.hy += .025 * dip; }
      return idle(p, t, ph);
    };
  }

  // ---------- type ----------
  const F = (w, px) => `${w} ${px}px ${EN}`;
  function text(s, x, y, font, col = C.ink, a = 1, al = 'left', track = 0) {
    if (a <= 0) return; g.save(); g.globalAlpha *= a; g.font = font; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'alphabetic';
    if (track) g.letterSpacing = track + 'px'; g.fillText(s, x, y); g.restore();
  }
  // arrive: slide up 18 px + fade over .4 s; leave: fade
  function title(lines, x, y, px, t0, t1 = 1e9, t = 0, col = C.ink, w = 600, lh = 1.04, stagger = .12) {
    lines.forEach((s, i) => {
      const u = eo(seg(t, t0 + i * stagger, t0 + i * stagger + .4)), out = 1 - seg(t, t1, t1 + .3);
      const c = Array.isArray(col) ? col[i] : col;
      text(s, x, y + i * px * lh + 18 * (1 - u), F(w, px), c, u * out, 'left', -2);
    });
  }
  function label(s, x, y, t0, t = 0, col = C.mute, px = 24, al = 'left') { const u = eo(seg(t, t0, t0 + .35)); text(s.toUpperCase(), x, y + 10 * (1 - u), F(500, px), col, u, al, 3); }

  // ---------- props (one weight, ink lines, accent only for data) ----------
  function line(x0, y0, x1, y1, col = C.tint, w = 6) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); }
  // ground line drawn left->right by u
  function ground(x0, x1, y, u = 1, col = C.tint) { if (u > 0) line(x0, y, lerp(x0, x1, u), y, col, 6); }
  // accent run along a polyline path P up to fraction u (round front)
  function run(P, u, col = C.sig, w = 11) {
    if (u <= 0) return; let L = 0; const d = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); d.push(l); L += l; }
    let rem = L * clamp(u); g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length && rem > 0; i++) { const k = Math.min(1, rem / d[i - 1]); g.lineTo(lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)); rem -= d[i - 1]; }
    g.stroke(); g.restore();
  }
  function node(x, y, r, on, col = C.sig) { g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = on ? col : C.paper; g.fill(); g.lineWidth = 5; g.strokeStyle = on ? col : C.tint; g.stroke(); g.restore(); }
  // pill bottle centred at (x, y-bottom), height h; capOn 0..1 accent ring on the cap (the smart cap)
  function bottle(x, y, h, o = {}) {
    const w = h * .62, cap = h * .2, s = o.s ?? 1; if (s <= 0) return;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 7; g.strokeStyle = C.ink; g.lineJoin = 'round';
    g.beginPath(); g.roundRect(-w / 2, -h + cap, w, h - cap, 14); g.fillStyle = C.paper; g.fill(); g.stroke();       // body
    g.beginPath(); g.roundRect(-w / 2 - 8, -h - (o.open || 0) * h * .35, w + 16, cap, 8); g.fillStyle = o.smart ? C.sig : C.paper; g.fill(); g.stroke(); // cap
    g.beginPath(); g.roundRect(-w / 2 + 12, -h * .62, w - 24, h * .32, 6); g.fillStyle = C.tint; g.fill();                 // label
    if (o.pills) for (let i = 0; i < o.pills; i++) pill(-w / 4 + (i % 2) * w / 2, -h * .15 - Math.floor(i / 2) * 26, 30, 0);
    g.restore();
  }
  function pill(x, y, L, rot = 0, col = C.ink, fill = C.paper) { g.save(); g.translate(x, y); g.rotate(rot); g.lineWidth = 5; g.strokeStyle = col; g.fillStyle = fill; g.beginPath(); g.roundRect(-L / 2, -L * .22, L, L * .44, L * .22); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -L * .22); g.lineTo(0, L * .22); g.stroke(); g.restore(); }
  function envelope(x, y, w, col = C.ink, fill = C.paper) { const h = w * .66; g.save(); g.translate(x, y); g.lineWidth = 5; g.strokeStyle = col; g.fillStyle = fill; g.lineJoin = 'round'; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(0, h * .1); g.lineTo(w / 2, -h / 2); g.stroke(); g.restore(); }
  // a "scan" frame with a growing mass (grey; it is not data)
  function scan(x, y, s, grow, a = 1) {
    if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = C.paper;
    g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, 18); g.fill(); g.stroke();
    g.strokeStyle = C.tint; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, s * .36, s * .4, 0, 0, Math.PI * 2); g.stroke();
    const r = s * (.07 + .13 * clamp(grow)); g.fillStyle = C.mute; g.beginPath(); for (let i = 0; i <= 24; i++) { const a2 = i / 24 * Math.PI * 2, rr = r * (1 + .12 * Math.sin(a2 * 5 + 1)); g.lineTo(s * .08 + Math.cos(a2) * rr, -s * .05 + Math.sin(a2) * rr); } g.fill();
    g.restore();
  }
  function qmark(x, y, px, a = 1, col = C.sig) { text('?', x, y, F(700, px), col, a, 'center'); }
  function tag(s, x, y, u, col = C.sig, px = 34) {
    if (u <= 0) return; g.save(); g.font = F(600, px); g.letterSpacing = '2px'; const w = g.measureText(s).width + 36, h = px * 1.6;
    g.globalAlpha *= clamp(u); g.translate(x, y + 12 * (1 - u)); g.fillStyle = col; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill();
    g.fillStyle = C.paper; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 2); g.restore();
  }

  // ---------- captions: the style's subtitle, bottom-left with an accent bar ----------
  const CAP_Y = 1585;
  function captions(caps, t, a = 1) {
    const c = window.capAt(caps, t); if (!c || a <= 0) return;
    const u = eo(seg(t, c.t0, c.t0 + .18));
    g.save(); g.globalAlpha *= u * a; g.fillStyle = C.sig; g.fillRect(96, CAP_Y - 48, 6, 62);
    g.font = F(600, 50); g.fillStyle = C.ink; g.textBaseline = 'alphabetic'; g.fillText(c.s, 124, CAP_Y); g.restore();
  }
  // corner: series label + logo
  function logo(x, y, w, a = 1) { const L = window.LOGO; if (!L || !L.naturalWidth || a <= 0) return; g.save(); g.globalAlpha *= a; g.drawImage(L, x, y, w, w * L.naturalHeight / L.naturalWidth); g.restore(); }
  function cam(z, cx, cy) { g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); }

  // ---------- more props (week of 15 Dec) ----------
  const stroke = (w = 7, col = C.ink) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = 'round'; };
  // a shipping box (bottom-centre x,y)
  function box(x, y, s, o = {}) { if ((o.s ?? 1) <= 0) return; g.save(); g.translate(x, y); g.scale(o.s ?? 1, o.s ?? 1); stroke(7); g.fillStyle = C.paper; g.beginPath(); g.rect(-s / 2, -s * .75, s, s * .75); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-s / 2, -s * .75); g.lineTo(-s * .4, -s * .92); g.lineTo(s * .6, -s * .92); g.lineTo(s / 2, -s * .75); g.moveTo(s * .6, -s * .92); g.lineTo(s * .6, -s * .17); g.lineTo(s / 2, 0); g.stroke(); g.fillStyle = C.tint; g.fillRect(-s * .1, -s * .75, s * .2, s * .75); g.restore(); }
  // bathroom scale (bottom-centre)
  function scaleProp(x, y, w, data = false) { g.save(); g.translate(x, y); stroke(7); g.fillStyle = C.paper; g.beginPath(); g.roundRect(-w / 2, -w * .16, w, w * .16, 10); g.fill(); g.stroke(); g.fillStyle = data ? C.sig : C.tint; g.fillRect(-w * .12, -w * .12, w * .24, w * .07); g.restore(); }
  // a blood-pressure cuff (centred), with tube to a small gauge
  function cuff(x, y, s, data = false) { g.save(); g.translate(x, y); stroke(7); g.fillStyle = data ? C.sig : C.paper; g.beginPath(); g.roundRect(-s * .22, -s * .32, s * .44, s * .64, 12); g.fill(); g.stroke(); g.beginPath(); g.moveTo(s * .22, s * .1); g.quadraticCurveTo(s * .6, s * .3, s * .55, s * .62); g.stroke(); g.fillStyle = C.paper; g.beginPath(); g.arc(s * .55, s * .72, s * .12, 0, 7); g.fill(); g.stroke(); g.restore(); }
  // device icons (centred, size s): watch, band, ring, phone
  function device(kind, x, y, s, a = 1) {
    if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); stroke(7); g.fillStyle = C.paper;
    if (kind === 'watch') { g.beginPath(); g.rect(-s * .17, -s * .5, s * .34, s); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-s * .28, -s * .28, s * .56, s * .56, s * .12); g.fill(); g.stroke(); }
    else if (kind === 'band') { g.beginPath(); g.ellipse(0, 0, s * .5, s * .26, 0, 0, 7); g.stroke(); g.beginPath(); g.roundRect(-s * .2, -s * .34, s * .4, s * .2, 6); g.fill(); g.stroke(); }
    else if (kind === 'ring') { g.beginPath(); g.arc(0, 0, s * .34, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, s * .24, 0, 7); g.stroke(); }
    else if (kind === 'phone') { g.beginPath(); g.roundRect(-s * .28, -s * .5, s * .56, s, s * .08); g.fill(); g.stroke(); g.fillStyle = C.tint; g.fillRect(-s * .2, -s * .38, s * .4, s * .7); }
    else if (kind === 'scale') { g.beginPath(); g.roundRect(-s * .45, -s * .45, s * .9, s * .9, 14); g.fill(); g.stroke(); g.fillStyle = C.tint; g.fillRect(-s * .18, -s * .32, s * .36, s * .16); }
    g.restore();
  }
  // a dashboard card (top-left x,y; w,h) with rows of [label, value] revealed by u (0..1 per row count)
  function dash(x, y, w, h, rows, u = 1, a = 1) {
    if (a <= 0) return; g.save(); g.globalAlpha *= a; stroke(7); g.fillStyle = C.paper; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill(); g.stroke();
    g.fillStyle = C.tint; g.fillRect(x + 4, y + 4, w - 8, 52); text('LYNXFLOW', x + 26, y + 41, F(600, 26), C.ink, 1, 'left', 3);
    rows.forEach(([k, v], i) => { const r = clamp(u * rows.length - i); if (r <= 0) return; const yy = y + 110 + i * 74; text(k.toUpperCase(), x + 26, yy, F(500, 24), C.mute, r, 'left', 2); text(v, x + w - 26, yy, F(600, 40), C.sig, r, 'right'); });
    g.restore();
  }
  function strike(x0, y0, x1, y1, u, col = C.sig) { if (u > 0) line(x0, y0, lerp(x0, x1, u), lerp(y0, y1, u), col, 9); }
  // walking: legs alternate, arms counter-swing (call inside a pose target)
  function walk(p, t, speed = 1.6, amp = .08) { const s = Math.sin(t * speed * Math.PI * 2); p.lfx += amp * s; p.rfx -= amp * s; p.lfy = Math.max(0, .03 * Math.sin(t * speed * Math.PI * 2 + 1.6)); p.rfy = Math.max(0, -.03 * Math.sin(t * speed * Math.PI * 2 + 1.6)); p.la = -.3 - .35 * s; p.ra = .3 - .35 * s; p.lean = .06; return p; }
  // word timing helper + shot index
  function words(WD) {
    const at = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w + ' #' + n); };
    return { at, end: WD[WD.length - 1][2] };
  }
  const shotOf = (SH, t) => { let i = 0; for (let k = 0; k < SH.length; k++) if (t >= SH[k]) i = k; return i; };
  // header (logo + series label) and the episode end card
  function header(t, part, show = true) { if (show) logo(96, 96, 300, 1); label('Why we’re building LynxFlow · Part ' + part + ' of 7', 96, 210, -1, t, C.mute, 26); }
  function endCard(t, t0, next) { const u = eo(seg(t, t0, t0 + .45)); if (next) text(next, 96, 700, F(500, 40), C.mute, u); logo(W / 2 - 300, 1480, 600, u); }

  window.ST = { W, H, g, C, clamp, lerp, seg, ss, eo, back, mulberry, paper, figure, sim, keyed, rest, POSE, F, text, title, label, line, ground, run, node, bottle, pill, envelope, scan, qmark, tag, captions, logo, cam, GEO,
    box, scaleProp, cuff, device, dash, strike, walk, words, shotOf, header, endCard };
})();

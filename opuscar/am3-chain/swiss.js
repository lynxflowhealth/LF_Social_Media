// swiss.js: Swiss Motion Graphics helpers for the vertical LynxFlow shorts (from opuscar/eve4-bp-rhythm/film.js).
// A 6-column grid (72 px margins, 24 px gutters), one sans (Inter), black on warm paper, ONE signal colour for the one exception.
// Type rises from below its baseline on the precise ease and leaves by a knife cut to the midline. Captions are flush left at
// column 1, each word revealed on its spoken time (window.WORDS).
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById('c'), c = cv.getContext('2d');
  const PAGE = '#F2F0EA', INK = '#141414', G1 = '#D9D6CE', G2 = '#A8A49A', SIG = '#F2683A';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => clamp((t - a) / (b - a));
  function bez(u) { if (u <= 0) return 0; if (u >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, x = 3 * (1 - m) * (1 - m) * m * 0.7 + 3 * (1 - m) * m * m * 0.2 + m * m * m; x < u ? (lo = m) : (hi = m); } const m = (lo + hi) / 2; return 3 * (1 - m) * m * m + m * m * m; }
  const snap = (t, tA, d = 0.25) => bez(seg(t, tA - d, tA));
  const F = (w, s) => `${w} ${s}px Inter`;
  const M = 72, GUT = 24, COLW = (1080 - 2 * M - 5 * GUT) / 6, colX = (i) => M + i * (COLW + GUT);
  // rise: clip-reveal from below the baseline (t0 <= -1: already set at the first frame); exit = [t] knife cut to the midline
  function rise(txt, x, y, font, t0, t, col = INK, d = 0.3, exit = null) {
    const u = t0 <= -1 ? 1 : bez(seg(t, t0, t0 + d)); if (u <= 0) return 0;
    c.save(); c.font = font; c.textBaseline = 'alphabetic'; const m = c.measureText(txt), w = m.width, a = m.actualBoundingBoxAscent, dsc = m.actualBoundingBoxDescent + 4;
    let k = 1; if (exit) { k = 1 - bez(seg(t, exit[0], exit[0] + 0.18)); if (k <= 0) { c.restore(); return w; } }
    const mid = y - a / 2;
    c.beginPath(); c.rect(x - 2, y - a - 6, w + 6, a + dsc + 6); c.clip();
    if (exit && k < 1) { c.translate(0, mid); c.scale(1, k); c.translate(0, -mid); }
    c.fillStyle = col; c.fillText(txt, x, y + (1 - u) * (a + dsc)); c.restore();
    if (exit) { const kl = seg(t, exit[0] - 0.16, exit[0]); if (kl > 0 && k > 0) { c.save(); c.fillStyle = INK; c.fillRect(x - 20, mid - 1.5, (w + 40) * kl, 3); c.restore(); } }
    return w;
  }
  function fit(txt, w, px, max) { c.save(); c.font = F(w, px); while (c.measureText(txt).width > max && px > 20) { px -= 2; c.font = F(w, px); } c.restore(); return px; }
  function rule(x, y, w, t0, t, d = 0.3, col = INK, lw = 1.5) { const u = t0 <= -1 ? 1 : bez(seg(t, t0, t0 + d)); if (u <= 0) return; c.fillStyle = col; c.fillRect(x, y, w * u, lw); }
  function block(x, y, w, h, t0, t, col = INK, d = 0.3) { const u = t0 <= -1 ? 1 : bez(seg(t, t0, t0 + d)); if (u <= 0) return; c.fillStyle = col; c.fillRect(x, y, w * u, h); }
  function strike(x, y, w, t0, t, col = SIG, lw = 10) { const u = bez(seg(t, t0, t0 + 0.25)); if (u <= 0) return; c.fillStyle = col; c.fillRect(x, y - lw / 2, w * u, lw); }
  function check(x, y, s, t0, t, col = INK) { const u = bez(seg(t, t0, t0 + 0.3)); if (u <= 0) return; c.save(); c.strokeStyle = col; c.lineWidth = s * 0.16; c.lineCap = 'butt'; c.beginPath(); const p = [[x, y], [x + s * 0.35, y + s * 0.35], [x + s, y - s * 0.4]]; const a = clamp(u * 2), b = clamp(u * 2 - 1); c.moveTo(p[0][0], p[0][1]); c.lineTo(lerp(p[0][0], p[1][0], a), lerp(p[0][1], p[1][1], a)); if (b > 0) c.lineTo(lerp(p[1][0], p[2][0], b), lerp(p[1][1], p[2][1], b)); c.stroke(); c.restore(); }
  function logo(x, y, w, t0, t) { const L = window.LOGO; if (!L || !L.naturalWidth) return; const u = bez(seg(t, t0, t0 + 0.4)), h = w * L.naturalHeight / L.naturalWidth; c.save(); c.beginPath(); c.rect(x, y, w * u, h + 4); c.clip(); c.drawImage(L, x, y, w, h); c.restore(); }
  function header(t, a, b) { rule(M, 118, 1080 - 2 * M, -1, t); rise(a, M, 152, F(700, 26), -1, t); rise(b, colX(3), 152, F(500, 26), -1, t, G2); }
  // captions: phrases (makeCaps) laid flush left, words rising on their spoken time
  let CAPS = [];
  function captions(t) {
    const cp = window.capAt(CAPS, t); if (!cp) return;
    const ws = (window.WORDS || []).filter((w) => w[1] >= cp.t0 - 0.01 && w[1] < cp.t1 - 0.01), words = cp.s.split(' ');
    c.save(); c.font = F(800, 50); c.textBaseline = 'alphabetic';
    const y = 1610; c.fillStyle = 'rgba(242,240,234,.95)'; c.fillRect(0, y - 70, W, 100); c.fillStyle = INK; c.fillRect(M, y - 74, 1080 - 2 * M, 1.5);
    let x = M;
    words.forEach((w, i) => {
      const tw = (ws[Math.min(i, ws.length - 1)] || [0, cp.t0])[1], u = bez(seg(t, tw - 0.08, tw + 0.1)), mw = c.measureText(w).width;
      if (u > 0) { c.save(); c.beginPath(); c.rect(x - 2, y - 52, mw + 8, 66); c.clip(); c.fillStyle = INK; c.fillText(w, x, y + (1 - u) * 56); c.restore(); }
      x += c.measureText(w + ' ').width;
    });
    c.restore();
  }
  window.SW = { c, W, H, PAGE, INK, G1, G2, SIG, clamp, lerp, seg, bez, snap, F, M, GUT, COLW, colX, rise, fit, rule, block, strike, check, logo, header, captions,
    setCaps: (x) => (CAPS = x), word: (w, n = 1) => { let k = 0; for (const x of window.WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9$]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); } };
})();

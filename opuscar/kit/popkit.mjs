// popkit.mjs: vertical Pop Art kit for the LynxFlow 7 PM provocation series (week of 15 Dec 2026).
// Built on the library's print engine (pop_engine.mjs = styles/pop-art/demo/engine/pop.js): plates (red/yellow/blue densities,
// Ben-Day dots fixed to the page), a black key plate and a spot layer (used only for the LynxFlow logo).
// Page = screen at zoom 1 (camera centred on 540,960); push the camera in to grow the dots.
import { createPop, T, rectPts, ellipsePts } from './pop_engine.mjs';
export { T, rectPts, ellipsePts };

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, b) => clamp((t - a) / (b - a)), eo = (u) => 1 - Math.pow(1 - clamp(u), 3), eio = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const back = (u, s = 1.7) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2));
export const hash = (x) => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };

export function makePop(canvas) {
  const pop = createPop(canvas, { W, H });
  const K = {};
  K.pop = pop;
  K.begin = (cam = {}) => pop.begin({ x: 540, y: 960, zoom: 1, ...cam }, { desk: null });
  K.present = (fx = {}) => pop.present({ cell: 6.2, age: .1, rough: .1, ...fx });
  // a printed poster tile: ground ink, black frame; content(drawn in tile-local coords, origin at centre)
  K.tile = (x, y, w, h, ground, content, o = {}) => {
    const s = o.s ?? 1; if (s <= 0) return;
    pop.save(); pop.translate(x, y); if (o.rot) pop.rotate(o.rot); pop.scale(s);
    const r = rectPts(-w / 2, -h / 2, w, h);
    pop.fill(r, ground); if (content) content(w, h);
    pop.line(r, o.frame ?? 10, { closed: true, taper: 0, weight: .2 });
    pop.restore();
  };
  // headline type (Anton), printed: black by default, or plate-coloured with a black inline
  K.head = (s, x, y, size, o = {}) => pop.text(s, x, y, { size, font: 'Anton', align: o.align || 'left', lh: o.lh || 1.0, letter: o.letter ?? 1, ...(o.fill ? { fill: o.fill, outline: o.outline ?? 0 } : {}), ...(o.shadow ? { shadow: o.shadow } : {}) });
  K.small = (s, x, y, size = 36, o = {}) => pop.text(s, x, y, { size, font: 'ArchivoBlack', align: o.align || 'left', letter: o.letter ?? 2, ...(o.fill ? { fill: o.fill } : {}) });
  // a paper label block with an offset red plate (the caption block of the style)
  K.label = (s, x, y, size, o = {}) => {
    const w = (o.w ?? measure(s, size, 'ArchivoBlack')) + size * .9, h = size * 1.55;
    const al = o.align || 'left', x0 = al === 'center' ? x - w / 2 : x;
    pop.fill(rectPts(x0 + 10, y - h / 2 + 10, w, h), o.plate || T.red);
    pop.fill(rectPts(x0, y - h / 2, w, h), T.white);
    pop.line(rectPts(x0, y - h / 2, w, h), 5, { closed: true, taper: 0 });
    pop.text(s, x0 + w / 2, y + 2, { size, font: 'ArchivoBlack', align: 'center', letter: 1 });
  };
  const mctx = document.createElement('canvas').getContext('2d');
  const measure = (s, size, font) => { mctx.font = `${size}px ${font}`; return mctx.measureText(s).width; };
  K.measure = measure;

  // ---------- icons (centred at 0,0, size ~ s) ----------
  K.watch = (s, face = T.yellow, strap = T.blue) => {
    pop.fill(rectPts(-s * .2, -s * .62, s * .4, s * 1.24), strap); pop.line(rectPts(-s * .2, -s * .62, s * .4, s * 1.24), 7, { closed: true, taper: 0 });
    const f = ellipsePts(0, 0, s * .36, s * .36); pop.fill(f, face); pop.line(f, 9, { closed: true });
    const g = ellipsePts(0, 0, s * .28, s * .28); pop.fill(g, T.white); pop.line(g, 5, { closed: true });
    pop.line([[0, 0], [0, -s * .2]], 7, { taper: 0 }); pop.line([[0, 0], [s * .14, s * .05]], 7, { taper: 0 });
  };
  K.ring = (s, band = T.yellow, gem = T.blue) => {
    const o = ellipsePts(0, s * .1, s * .42, s * .42), i = ellipsePts(0, s * .1, s * .3, s * .3);
    pop.fill(o, band); pop.fill(i, T.white); pop.line(o, 9, { closed: true }); pop.line(i, 7, { closed: true });
    const d = [[0, -s * .55], [s * .17, -s * .38], [0, -s * .22], [-s * .17, -s * .38], [0, -s * .55]]; pop.fill(d, gem); pop.line(d, 7, { closed: true, taper: 0 });
  };
  K.scale = (s, body = T.white, screen = T.red) => {
    const b = rectPts(-s * .5, -s * .5, s, s); pop.fill(b, body); pop.line(b, 9, { closed: true, taper: 0 });
    const d = rectPts(-s * .22, -s * .36, s * .44, s * .2); pop.fill(d, screen); pop.line(d, 5, { closed: true, taper: 0 });
    pop.line([[-s * .3, s * .1], [-s * .12, s * .3]], 7); pop.line([[s * .3, s * .1], [s * .12, s * .3]], 7);
  };
  // price tag on a string (hangs from hx,hy, swings by angle a)
  K.tag = (hx, hy, a, txt, size = 90, ink = T.yellow) => {
    pop.save(); pop.translate(hx, hy); pop.rotate(a);
    pop.line([[0, 0], [0, 120]], 5, { taper: 0 });
    const w = measure(txt, size, 'Anton') + 90, h = size * 1.45, y0 = 120;
    const p = [[-w / 2 + 40, y0], [w / 2, y0], [w / 2, y0 + h], [-w / 2 + 40, y0 + h], [-w / 2, y0 + h / 2], [-w / 2 + 40, y0]];
    pop.fill(p, ink); pop.line(p, 8, { closed: true, taper: 0 });
    const hole = ellipsePts(-w / 2 + 40, y0 + h / 2, 11, 11); pop.fill(hole, T.white); pop.line(hole, 4, { closed: true });
    pop.text(txt, 20, y0 + h / 2 + 4, { size, font: 'Anton', align: 'center' });
    pop.restore();
  };

  // ---------- screen space (call after the page content, before present) ----------
  const screen = (fn) => { [pop.P, pop.L, pop.S].forEach((c) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); }); fn(); [pop.P, pop.L, pop.S].forEach((c) => c.restore()); };
  K.screen = screen;
  // captions: a paper strip with black type, bottom, above the Instagram UI
  K.caption = (cap, t, y = 1590) => {
    if (!cap) return; const u = eo(seg(t, cap.t0, cap.t0 + .12));
    screen(() => {
      const size = 52, w = measure(cap.s, size, 'ArchivoBlack') + 60, h = 88;
      pop.fill(rectPts(540 - w / 2 + 8, y - h / 2 + 8 + 10 * (1 - u), w, h), T.red);
      pop.fill(rectPts(540 - w / 2, y - h / 2 + 10 * (1 - u), w, h), T.white);
      pop.text(cap.s, 540, y + 4 + 10 * (1 - u), { size, font: 'ArchivoBlack', align: 'center' });
    });
  };
  // the LynxFlow logo, printed as a spot colour on a paper plate (never screened)
  K.logo = (x, y, w, a = 1, plate = true) => {
    const L = window.LOGO; if (!L || !L.naturalWidth || a <= 0) return;
    const h = w * L.naturalHeight / L.naturalWidth;
    screen(() => {
      if (plate) { const r = rectPts(x - 26, y - 20, w + 52, h + 40); pop.fill(r, T.white); pop.line(r, 6, { closed: true, taper: 0 }); }
      pop.S.save(); pop.S.globalAlpha = a; pop.S.drawImage(L, x, y, w, h); pop.S.restore();
    });
  };
  // ---------- more icons (week of 15 Dec) ----------
  K.bottle = (s, body = T.white, cap = T.red, lab = T.yellow) => {
    const b = rectPts(-s * .32, -s * .32, s * .64, s * .82); pop.fill(b, body); pop.line(b, 8, { closed: true, taper: 0 });
    const c = rectPts(-s * .38, -s * .5, s * .76, s * .2); pop.fill(c, cap); pop.line(c, 8, { closed: true, taper: 0 });
    const l = rectPts(-s * .24, -s * .12, s * .48, s * .34); pop.fill(l, lab); pop.line(l, 5, { closed: true, taper: 0 });
  };
  // crescent moon: a disc with a bite filled in the ground ink
  K.moon = (s, ink = T.yellow, ground = T.blue) => {
    const o = ellipsePts(0, 0, s * .45, s * .45, 64), cut = ellipsePts(s * .22, -s * .14, s * .37, s * .37, 64);
    pop.fill(o, ink); pop.line(o, 9, { closed: true });
    pop.save(); pop.clip(o); pop.fill(cut, ground); pop.line(cut, 9, { closed: true }); pop.restore();
  };
  K.chair = (s, seat = T.red) => {
    const back = rectPts(-s * .3, -s * .6, s * .6, s * .5), sp = rectPts(-s * .36, -s * .1, s * .72, s * .16);
    pop.fill(back, seat); pop.line(back, 8, { closed: true, taper: 0 }); pop.fill(sp, seat); pop.line(sp, 8, { closed: true, taper: 0 });
    [[-s * .3, s * .06, -s * .3, s * .5], [s * .3, s * .06, s * .3, s * .5]].forEach(([a, b, c, d]) => pop.line([[a, b], [c, d]], 9, { taper: 0 }));
  };
  K.calendar = (s, month, ink = T.white, head = T.blue) => {
    const b = rectPts(-s / 2, -s / 2, s, s * .95); pop.fill(b, ink); const h = rectPts(-s / 2, -s / 2, s, s * .24); pop.fill(h, head);
    pop.line(b, 8, { closed: true, taper: 0 }); pop.line([[-s / 2, -s * .26], [s / 2, -s * .26]], 6, { taper: 0 });
    pop.text(month, 0, -s * .38, { size: s * .15, font: 'Anton', fill: T.white, outline: 4 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) pop.line(rectPts(-s * .4 + c * s * .17, -s * .16 + r * s * .15, s * .1, s * .08), 3, { closed: true, taper: 0 });
  };
  K.cuff = (s, band = T.blue, gauge = T.white) => {
    const b = rectPts(-s * .42, -s * .22, s * .5, s * .44); pop.fill(b, band); pop.line(b, 8, { closed: true, taper: 0 });
    pop.line([[s * .08, 0], [s * .2, s * .1], [s * .26, s * .02]], 7, { taper: 0 });
    const g = ellipsePts(s * .32, -s * .1, s * .16, s * .16); pop.fill(g, gauge); pop.line(g, 7, { closed: true });
    pop.line([[s * .32, -s * .1], [s * .4, -s * .18]], 5, { taper: 0 });
  };
  K.trophy = (s, ink = T.yellow) => {
    const cup = [[-s * .32, -s * .45], [s * .32, -s * .45], [s * .24, -s * .05], [s * .06, s * .08], [-s * .06, s * .08], [-s * .24, -s * .05]];
    pop.fill(cup, ink); pop.line(cup, 9, { closed: true, taper: 0 });
    const st = rectPts(-s * .06, s * .08, s * .12, s * .18), base = rectPts(-s * .24, s * .26, s * .48, s * .12);
    pop.fill(st, ink); pop.line(st, 7, { closed: true, taper: 0 }); pop.fill(base, T.red); pop.line(base, 8, { closed: true, taper: 0 });
    pop.line(ellipsePts(-s * .34, -s * .28, s * .1, s * .14, 24, Math.PI * .5, Math.PI * 1.5), 7); pop.line(ellipsePts(s * .34, -s * .28, s * .1, s * .14, 24, -Math.PI * .5, Math.PI * .5), 7);
  };
  K.phone = (s, body = T.white, screen = T.blue) => {
    const b = rectPts(-s * .28, -s * .5, s * .56, s); pop.fill(b, body); pop.line(b, 9, { closed: true, taper: 0 });
    const sc = rectPts(-s * .21, -s * .4, s * .42, s * .74); pop.fill(sc, screen); pop.line(sc, 5, { closed: true, taper: 0 });
  };
  // an app tile with a label under it
  K.app = (s, ink, lab, glyph) => {
    const b = rectPts(-s / 2, -s / 2, s, s); pop.fill(b, ink); pop.line(b, 8, { closed: true, taper: 0 });
    if (glyph) { pop.save(); pop.scale(.55); glyph(s); pop.restore(); }
    pop.text(lab, 0, s * .68, { size: s * .2, font: 'ArchivoBlack', align: 'center' });
  };
  // a white band with a headline (screen space: call inside K.screen)
  K.band = (y, h, lines, o = {}) => {
    const b = rectPts(60, y, 960, h); pop.fill(rectPts(74, y + 14, 960, h), o.plate || T.red); pop.fill(b, T.white); pop.line(b, 8, { closed: true, taper: 0 });
    lines.forEach(([s, size, fill], i) => K.head(s, 540, y + (i + .5) * h / lines.length + 4, size, { align: 'center', ...(fill ? { fill, outline: 9 } : {}) }));
  };
  // the shared CTA poster: JOIN LYNXFLOW HEALTH · link in bio · logo (t0 = 'join'; tLink = 'link')
  K.cta = (t, t0, tLink, DUR) => {
    K.begin({ zoom: 1 + .03 * seg(t, t0, DUR) });
    pop.fill(rectPts(-60, -60, W + 120, H + 120), T.red);
    for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.fill([[540, 760], [540 + Math.cos(a0) * 1500, 760 + Math.sin(a0) * 1500], [540 + Math.cos(a1) * 1500, 760 + Math.sin(a1) * 1500]], { r: 1, y: .45 }); }
    [['JOIN', 520, 190], ['LYNXFLOW', 740, 210], ['HEALTH.', 960, 210]].forEach(([s, y, size], k) => {
      const v = back(seg(t, t0 + k * .12, t0 + k * .12 + .3)); if (v <= 0) return;
      pop.save(); pop.translate(540, y); pop.scale(v); K.head(s, 0, 0, size, { align: 'center', fill: T.yellow, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); pop.restore();
    });
    K.screen(() => { if (t >= tLink - .1) K.label('LINK IN BIO  ·  LYNXFLOWHEALTH.COM', 540, 1180, 40, { align: 'center', plate: T.blue }); });
    K.logo(540 - 280, 1330, 560, eo(seg(t, t0 + .5, t0 + .9)));
  };
  K.stamp = (t, t0) => (t < t0 ? 0 : 1 + .06 * (1 - eo(seg(t, t0, t0 + .16))));
  return K;
}
export function words(WD) {
  const at = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w + ' #' + n); };
  return { at, end: WD[WD.length - 1][2] };
}
export const shotOf = (SH, t) => { let i = 0; for (let k = 0; k < SH.length; k++) if (t >= SH[k]) i = k; return i; };
export const OFF = (s) => [[0, 0], [1.4 + hash(s) * 1.2, -1 + hash(s + 1)], [-1.2 + hash(s + 2), 1.1 + hash(s + 3)]];

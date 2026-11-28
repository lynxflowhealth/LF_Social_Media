// Page (adapted from the Chalkboard demo's compositor for a vertical 1080×1920 film with one board):
// wall, slate, chalk, the one wipe, window light, chalk front grains, then the WebGL2 post pass; English subtitles on
// a soft plate above the platform UI. window.render(t) depends on t only.
import { clamp } from '/core/lib.js';
import { bake, drawStroke } from './chalk.js';
import { installDeposit, grainTile } from './r2d.js';
import { Post } from './post.js';
import { loadSvgFont } from './hand.js';
import { bakeWall, bakeSlate, WALL, BW, BH } from './stage.js';
import { drawFront } from './props.js';

const Q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
await loadSvgFont('fonts/EMSDelight.svg');
await loadSvgFont('fonts/EMSCasualHand.svg', 'child');
installDeposit();

const { build } = await import('./film.js');
const F = build(W, H);
for (const s of F.S) bake(s, s.o.R || 2);
window.DUR = F.DUR; window.EV = F.EV;

const WALLI = bakeWall(), SLATE = bakeSlate(BW, BH, 81, true), TILE = grainTile();
// the LynxFlow sign on the wall above the board: a printed card pinned up (logo from public/brand, copied to img/)
const LOGO = await createImageBitmap(await (await fetch('img/lynxflow-wordmark.png')).blob());
const SIGN = { x: 150, y: -470, w: 920, h: 230 };

const post = new Post(cv, W, H);
const main = new OffscreenCanvas(W, H), mx = main.getContext('2d');
const la = new OffscreenCanvas(W, H), lx = la.getContext('2d');
const PAT = mx.createPattern(TILE, 'repeat');
const KS = W / 1080;                                     // camera scales are given for a 1080-wide frame
const view = c0 => { const c = { ...c0, s: c0.s * KS }; return { ...c, m: [c.s, 0, 0, c.s, W / 2 - c.cx * c.s, H / 2 - c.cy * c.s], toScreen: (x, y) => [W / 2 + (x - c.cx) * c.s, H / 2 + (y - c.cy) * c.s], W, H }; };

function drawSign(ctx) {
  const { x, y, w, h } = SIGN;
  ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = 'rgba(30,26,20,.35)'; ctx.fillRect(x + 10, y + 14, w, h); ctx.restore();
  ctx.fillStyle = '#f7f4ec'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  const lw = w - 100, lh = lw * LOGO.height / LOGO.width;
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(LOGO, x + 50, y + (h - lh) / 2, lw, lh);
  for (const px of [x + 26, x + w - 26]) { ctx.fillStyle = '#b8462a'; ctx.beginPath(); ctx.arc(px, y + 22, 9, 0, 6.29); ctx.fill(); }   // two pins
}

function wipePath(t) {
  const w = F.wipe; if (!w || t <= w.t0) return null;
  const P = w.path, n = Math.max(2, Math.round(P.length * clamp((t - w.t0) / (w.t1 - w.t0))));
  const p = new Path2D(); P.slice(0, n).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
  return p;
}

function frame(t) {
  const c = F.camAt(t), v = view(c);
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.filter = 'none';
  mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
  mx.setTransform(...v.m); mx.imageSmoothingQuality = 'high';
  mx.drawImage(WALLI.cv, WALL[0], WALL[1], WALL[2], WALL[3]);
  drawSign(mx);
  mx.drawImage(SLATE.cv, -SLATE.m, 0, SLATE.cv.width, BH);
  // chalk that can be wiped: on its own layer, cut by the wipe
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.filter = 'none'; lx.globalCompositeOperation = 'source-over';
  lx.setTransform(...v.m);
  const hp = wipePath(t);
  for (const s of F.S) if (s.phase === 'pre' && s.wiped && t > s.t0) drawStroke(lx, s, t);
  if (hp) {
    lx.globalCompositeOperation = 'destination-out'; lx.filter = `blur(${Math.max(1, 16 * v.s)}px)`; lx.lineCap = 'round'; lx.lineJoin = 'round'; lx.lineWidth = F.wipe.w; lx.strokeStyle = '#000';
    lx.stroke(hp); lx.globalCompositeOperation = 'source-over'; lx.filter = 'none';
  }
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(la, 0, 0);
  if (hp) {                                               // the thin even haze a damp cloth leaves
    mx.save(); mx.setTransform(...v.m); mx.filter = `blur(${Math.max(1, 12 * v.s)}px)`;
    mx.strokeStyle = 'rgba(160,176,168,.012)'; mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = F.wipe.w * .9; mx.stroke(hp); mx.restore();
  }
  mx.setTransform(...v.m);
  for (const s of F.S) if (!(s.phase === 'pre' && s.wiped) && t > s.t0) drawStroke(mx, s, t);
  // slate micro grain where it can be seen
  if (v.s / KS > .6) {
    mx.save(); mx.beginPath(); mx.rect(0, 0, BW, BH); mx.clip();
    PAT.setTransform(new DOMMatrix([.25, 0, 0, .25, 0, 0])); mx.globalCompositeOperation = 'soft-light'; mx.globalAlpha = Math.min(.2, (v.s / KS - .6) * .3);
    mx.fillStyle = PAT; mx.fillRect(0, 0, BW, BH); mx.restore();
  }
  // evening light: a lamp from the upper right, a soft falloff to the left and down
  mx.save(); mx.setTransform(...v.m);
  const lg = mx.createLinearGradient(2600, -1200, -900, 3400); lg.addColorStop(0, 'rgb(255,244,226)'); lg.addColorStop(.5, 'rgb(232,228,220)'); lg.addColorStop(1, 'rgb(180,182,186)');
  mx.globalCompositeOperation = 'multiply'; mx.fillStyle = lg; mx.fillRect(WALL[0], WALL[1], WALL[2], WALL[3]);
  mx.restore();
  // the chalk's front: a few bright grains where the writing is now
  for (const s of F.S) {
    if (t <= s.t0 || t >= s.t1) continue;
    const p = s.at(s.prog(t) * s.len);
    drawFront(mx, t, v, p[0], p[1], s.color, Math.min(s.w, 9), .5);
  }
  return c;
}

// ───────── subtitles: the spoken line on a soft dark plate, centred above the platform UI (wraps to two lines)
await document.fonts.load('60px Sub');
const sc = document.getElementById('s'); sc.width = W; sc.height = H; const sx = sc.getContext('2d');
const SZ = Math.round(56 * KS), LH = Math.round(70 * KS), MAXW = 900 * KS, BASE = Math.round(1590 * KS);
const subAt = t => F.SUBS.find(q => t >= q.t0 && t < q.t1);
const wrap = txt => {
  sx.font = `${SZ}px Sub`; const words = txt.split(' '), out = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (sx.measureText(n).width > MAXW && cur) { out.push(cur); cur = w; } else cur = n; }
  out.push(cur); return out;
};
const NOSUBS = Q.has('nosubs');
function subtitle(t) {
  sx.clearRect(0, 0, W, H); if (NOSUBS) return;
  const q = subAt(t); if (!q) return;
  const a = Math.min(1, (t - q.t0) / .12, (q.t1 - t) / .12), L = wrap(q.en);
  sx.font = `${SZ}px Sub`; const w = Math.max(...L.map(l => sx.measureText(l).width)) + 60 * KS;
  const y1 = BASE + 26 * KS, y0 = BASE - (L.length - 1) * LH - SZ - 14 * KS;
  sx.globalAlpha = a * .66; sx.fillStyle = '#0a0f0c'; sx.beginPath(); sx.roundRect((W - w) / 2, y0, w, y1 - y0, 18 * KS); sx.fill();
  sx.globalAlpha = a; sx.textAlign = 'center'; sx.textBaseline = 'alphabetic'; sx.fillStyle = '#f3efe4';
  L.forEach((l, i) => sx.fillText(l, W / 2, BASE - (L.length - 1 - i) * LH));
  sx.globalAlpha = 1;
}
const shotOf = t => F.camAt(t).shot;
window.render = t => {
  const c = frame(t);
  const tp = t - .5 / 30, pc = shotOf(tp) === c.shot ? F.camAt(tp) : c, k = pc.s / c.s;
  const bl = [k, 0, 0, 0, k, 0, W / 2 - k * W / 2 + pc.s * KS * (c.cx - pc.cx), H / 2 - k * H / 2 + pc.s * KS * (c.cy - pc.cy), 1];
  post.draw(main, bl, t, .3);
  subtitle(t);
};
window.TEXTS = t => {
  const v = view(F.camAt(t)), out = [];
  for (const q of F.TX) {
    if (t < q.t0 || t >= q.t1) continue;
    const [a, b] = v.toScreen(q.box[0], q.box[1]), [d, e] = v.toScreen(q.box[2], q.box[3]);
    out.push({ id: q.id, text: q.text, x0: a, y0: b, x1: d, y1: e });
  }
  return out;
};
window.F = F;
window.render(+(Q.get('t') || 0));
window.READY = true;

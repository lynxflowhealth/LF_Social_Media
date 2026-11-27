// "Your devices don't talk" — timeline: cameras, light, labels, subtitles, sound events. render(t) depends on t only.
// One board (world.js). Vertical 1080×1920, 30 fps.
import { Board, setSize, camMatrix } from './render.js';
import * as WD from './world.js';
import { makePost } from './post.js';
import { at, sub } from './geo.js';
import { PAL } from './palette.js';
import { clamp, lerp, seg, ss, eio, eo } from '/core/lib.js';

const W = 1080, H = 1920;
setSize(W, H);
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const board = new Board(cv, WD, { unit: 2 });
const post = makePost(W, H);
document.fonts.add(await new FontFace('Sub', 'url(fonts/NotoSans.ttf)', { weight: '100 900' }).load());
const LOGO = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'img/lynxflow-wordmark.png'; });
const LINES = await fetch('lines.json').then(r => r.json());
const TIMING = await fetch('vo/timing.json').then(r => r.json());          // the ElevenLabs take's line spans (vo_critique.py)
LINES.forEach(L => { L.t = TIMING[L.id].t; });
const DURS = Object.fromEntries(Object.entries(TIMING).map(([k, v]) => [k, v.d]));
// The picture was cut to an earlier voice; WARP maps film time (this take) → picture time, anchored on the key words.
const WARP = [[0, 0], [0.29, 0.28], [1.13, 0.96], [2.29, 1.76], [3.49, 2.44], [4.85, 3.4], [5.93, 4.12], [6.91, 4.8], [8.63, 6.4], [9.23, 7.1],
  [10.29, 8.2], [10.69, 8.72], [11.41, 9.32], [12.51, 10.6], [15.11, 13.6], [16.15, 14.62], [17.67, 16.6], [20.5, 20.0]];
const pw = (t, A, B) => { for (let i = 0; i < WARP.length - 1; i++) { const a = WARP[i], b = WARP[i + 1]; if (t <= b[A]) return a[B] + (b[B] - a[B]) * (t - a[A]) / ((b[A] - a[A]) || 1); } return WARP.at(-1)[B]; };
const warp = t => pw(t, 0, 1), unwarp = t => pw(t, 1, 0);

export const DUR = 20.0;                 // picture time; the film runs FILM_DUR
const FILM_DUR = 20.5;
const T = WD.byId;
const CY = { h: [228, 246, 252], g: [170, 214, 226] };                 // data light (silver-cyan)
const RED = { h: [255, 214, 200], g: [230, 64, 52] };                  // the one fault
const DEVS = ['watch', 'cuff', 'scale'];
const SEEN = { watch: 0.15, cuff: 0.92, scale: 1.66 };                  // when each device first lights (its word)
const ARRIVE = { cuff: [7.1, 7.85], watch: [8.2, 8.85], scale: [8.72, 9.3], new: [11.9, 12.6] };
const T_HUB = 6.4, T_OUT = 9.4, T_RIDE = 13.6, T_SPLIT = 14.4, T_STICK = 18.2;

// ---------------- labels (plot progress) ----------------
const PLOT = {
  dev_watch: [0.25, 0.75], dev_cuff: [1.0, 1.5], dev_scale: [1.72, 2.2],
  app_watch: [3.42, 3.7], app_cuff: [3.62, 3.9], app_scale: [3.82, 4.1],
  q: [4.8, 5.1], hub: [T_HUB, T_HUB + 0.6], new: [10.75, 11.35], tl: [14.5, 15.1], cta1: [16.75, 17.35], cta2: [17.3, 17.9],
};
'MTWTFSS'.split('').forEach((_, i) => PLOT['day' + i] = [14.55 + i * 0.07, 14.85 + i * 0.07]);
function labels(t) {
  const L = {};
  for (const [id, [a, b]] of Object.entries(PLOT)) L[id] = ss(seg(t, a, b));
  L.q = t < T_HUB ? L.q : 0;                     // the question mark is replaced by the hub
  return L;
}

// ---------------- cameras ----------------
const FULL = { x: 450, y: 790, z: 1.0, r: 0 };
const MAC = id => ({ x: WD.DEV[id].c[0], y: WD.DEV[id].c[1] + 20, z: 2.55, r: 0 });
const HUBV = { x: 450, y: 650, z: 1.5, r: 0 };
const NEWV = { x: 200, y: 860, z: 1.9, r: 0 };
const BUSV = { x: 450, y: 1230, z: 1.12, r: 0 };
const mix = (a, b, f) => ({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), f)), r: lerp(a.r || 0, b.r || 0, f) });
const feedLen = () => T('feed').m.len;
const rideS = t => feedLen() * eio(seg(t, T_RIDE, T_SPLIT));
const RIDE = t => { const p = at(T('feed').m, rideS(t)); return { x: 450, y: p[1] - 0.12 * H / 1.9, z: 1.9, r: 0 }; };
function camAt(t) {
  if (t < 0.9) return mix(MAC('watch'), { ...MAC('watch'), z: 2.7 }, seg(t, 0, 0.9));
  if (t < 1.64) return mix(MAC('cuff'), { ...MAC('cuff'), z: 2.7 }, seg(t, 0.9, 1.64));            // matched cut
  if (t < 2.6) return mix(MAC('scale'), { ...MAC('scale'), z: 2.75 }, seg(t, 1.64, 2.6));          // matched cut
  if (t < 6.2) return mix(MAC('scale'), FULL, eio(seg(t, 2.6, 3.7)));                                // rise
  if (t < 10.3) return mix(FULL, HUBV, eio(seg(t, 6.2, 6.9)));
  if (t < 12.95) return mix(HUBV, NEWV, eio(seg(t, 10.3, 10.75)));
  if (t < T_RIDE) return mix(NEWV, RIDE(T_RIDE), eio(seg(t, 12.95, 13.45)));                       // whip back
  if (t < T_SPLIT) return RIDE(t);
  if (t < 16.5) return mix(RIDE(T_SPLIT), BUSV, eio(seg(t, T_SPLIT, 15.1)));
  return mix(BUSV, FULL, eio(seg(t, 16.5, 17.4)));
}

// ---------------- light ----------------
function dashes(out, tr, t, o) {         // a flow of short dashes moving along a trace (data)
  const m = tr.m, lam = o.lam || 34, dl = o.dl || 12, v = o.v || 140, s1 = Math.min(m.len, o.s1 ?? m.len);
  if (s1 <= 0.5) return;
  out.push({ pts: sub(m, 0, s1), w: tr.w * 0.45, a: 0.14 * o.a, c: o.c.g });
  const off = (t * v) % lam;
  for (let s = off - lam; s < s1; s += lam) { const q = sub(m, Math.max(0, s), Math.min(s1, s + dl)); if (q.length > 1) out.push({ pts: q, w: tr.w * 0.75, a: 0.85 * o.a, c: o.c.g }); }
}
function scene(t) {
  const sc = { t, labels: labels(t), glow: [], flashes: [], dc: [], after: null };
  // each device's own loop: device → its APP chip → a dead end
  for (const k of DEVS) {
    if (t < SEEN[k]) continue;
    const on = ss(seg(t, SEEN[k], SEEN[k] + 0.25)) * (t > T_HUB + 1.5 ? 0.45 : 1);
    dashes(sc.glow, T('local_' + k), t + SEEN[k], { a: on, c: CY, v: 120 });
    const dead = T('dead_' + k), ph = ((t - SEEN[k]) % 1.1) / 1.1;      // a blip dies at the dead end every 1.1 s
    if (t < T_HUB) { const p = at(dead.m, dead.m.len * ph); sc.flashes.push({ p, r: 14, a: 0.7 * on * (1 - ph), c: CY, maxPx: 40 }); }
    // pad flash when the device first lights
    const f = 1 - seg(t, SEEN[k], SEEN[k] + 0.5); if (f > 0) sc.flashes.push({ p: WD.DEV[k].out, r: 40, a: f, c: CY, maxPx: 120 });
  }
  // zero answers: the one red fault, on the empty hub
  const fa = Math.exp(-Math.max(0, t - 4.82) * 4) * (t >= 4.82 && t < 6.2 ? 1 : 0);
  if (fa > 0.01) sc.flashes.push({ p: WD.U1.c, r: 110, a: 0.9 * fa, c: RED, maxPx: 260 });
  // data streams into the hub
  for (const [k, [a, b]] of Object.entries(ARRIVE)) {
    if (t < a) continue;
    const tr = T('r_' + k), head = tr.m.len * eo(seg(t, a, b));
    dashes(sc.glow, tr, t, { a: 1, c: CY, v: 260, s1: head });
    if (t < b) sc.flashes.push({ p: at(tr.m, head), r: 22, a: 0.95, c: CY, maxPx: 60 });
    const af = 1 - seg(t, b, b + 0.45); if (af > 0 && t >= b) sc.flashes.push({ p: tr.pts[tr.pts.length - 1], r: 40, a: af, c: CY, maxPx: 110 });
  }
  // the hub conducts (amber) once all three are in; one timeline lights
  if (t >= T_OUT - 0.1) {
    const hf = 0.35 + 0.65 * Math.exp(-(t - (T_OUT - 0.1)) * 3);
    sc.flashes.push({ p: WD.U1.c, r: 80, a: hf, c: PAL.cur, maxPx: 220 });
    const feed = T('feed'), hd = feed.m.len * eo(seg(t, T_OUT, 10.3));
    sc.dc.push({ trace: feed, head: hd, a: 0.9, decay: 400, floor: 0.45, v: 300 });
    for (const id of ['busL', 'busR']) { const tr = T(id), h2 = tr.m.len * eo(seg(t, 10.3, 11.4)); if (h2 > 0) sc.dc.push({ trace: tr, head: h2, a: 0.85, decay: 300, floor: 0.4, v: 300 }); }
    for (const d of WD.DAYS) {                 // each day pad lights when the stream passes it
      const tr = T(d.x < 450 ? 'busL' : 'busR'), sAt = Math.abs(d.x - 450), tArr = 10.3 + 1.1 * Math.min(1, sAt / tr.m.len);
      if (t > tArr) sc.flashes.push({ p: [d.x, d.y], r: 22, a: 0.55 + 0.45 * Math.exp(-(t - tArr) * 5), c: PAL.cur, maxPx: 70 });
    }
  }
  // the ride: one bright packet down the feed, then out along the bus both ways
  if (t >= T_RIDE && t < 15.6) {
    if (t < T_SPLIT) sc.flashes.push({ p: at(T('feed').m, rideS(t)), r: 26, a: 1, c: PAL.cur, maxPx: 90 });
    else for (const id of ['busL', 'busR']) { const tr = T(id); sc.flashes.push({ p: at(tr.m, tr.m.len * eo(seg(t, T_SPLIT, 15.4))), r: 24, a: 1 - seg(t, 15.3, 15.6), c: PAL.cur, maxPx: 80 }); }
  }
  // the LynxFlow Health label applied to the board at the end (a white sticker, not silkscreen)
  if (t >= T_STICK && LOGO) sc.after = (c, M) => {
    const k = clamp((t - T_STICK) / 0.18), sc2 = lerp(1.25, 1, eo(k)), x0 = 592, y0 = 560, w = 280, h = 62;
    c.save(); c.setTransform(...M); c.translate(x0 + w / 2, y0 + h / 2); c.scale(sc2, sc2); c.rotate(-0.025);
    c.globalAlpha = Math.min(1, k * 2); c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = lerp(30, 6, eo(k)); c.shadowOffsetY = lerp(14, 3, eo(k));
    c.fillStyle = '#F7F5EE'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 8); c.fill(); c.shadowColor = 'transparent';
    const lw = 246, lh = LOGO.height * lw / LOGO.width; c.drawImage(LOGO, -lw / 2, -lh / 2, lw, lh);
    c.restore();
  };
  return sc;
}

// ---------------- subtitles ----------------
const SUBS = LINES.map((L, i) => { const nx = LINES[i + 1]; const end = L.t + (DURS[L.id] || 2.5) + 0.25; return { id: L.id, t0: L.t - 0.05, t1: nx ? Math.min(end, nx.t - 0.08) : Math.min(FILM_DUR, end + 0.6), text: L.text }; });
const SUB_SIZE = 42, SUB_Y = 1600;
function wrapSub(text) {
  ctx.font = `600 ${SUB_SIZE}px Sub`; const words = text.split(' '), lines = ['']; for (const w of words) { const tryL = lines.at(-1) ? lines.at(-1) + ' ' + w : w; if (ctx.measureText(tryL).width > 900 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = tryL; }
  return lines;
}
function drawSubs(t) {
  for (const s of SUBS) {
    const a = ss(seg(t, s.t0, s.t0 + 0.12)) * (1 - ss(seg(t, s.t1 - 0.12, s.t1))); if (a <= 0) continue;
    const L = wrapSub(s.text), lh = SUB_SIZE * 1.22; ctx.font = `600 ${SUB_SIZE}px Sub`; const w = Math.max(...L.map(l => ctx.measureText(l).width));
    const top = SUB_Y - (L.length * lh) / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(3,14,9,0.66)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2 - 26, top - 18, w + 52, L.length * lh + 30, 8); ctx.fill();
    ctx.fillStyle = '#F7F4EA'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    L.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lh));
    ctx.restore();
  }
}

// ---------------- frame ----------------
const acc = new OffscreenCanvas(W, H), actx = acc.getContext('2d');
const dofAt = t => t < 2.6 ? 0.7 : t < 3.7 ? lerp(0.7, 0.15, seg(t, 2.6, 3.7)) : t < 6.2 ? 0.12 : t < 10.3 ? 0.25 : t < 13.5 ? 0.35 : t < 15 ? 0.22 : 0.1;
function drawAt(t) { const cam = camAt(t); board.frame(cam, scene(t)); return cam; }
function speedPx(t) { const a = camAt(Math.max(0, t - 1 / 60)), b = camAt(Math.min(DUR, t + 1 / 60)); return Math.hypot((a.x - b.x) * b.z, (a.y - b.y) * b.z) + Math.abs(Math.log(b.z / a.z)) * 600; }
const CUTS = [0.9, 1.64];
const Q = new URLSearchParams(location.search);
window.DUR = FILM_DUR;
window.render = tf => {
  const t = warp(tf);
  const v = speedPx(t), near = CUTS.some(c => Math.abs(t - c) < 1 / 45);
  const N = near ? 1 : Math.min(10, Math.max(1, Math.ceil(v / 4)));
  let cam;
  if (N <= 1) cam = drawAt(t);
  else {
    actx.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) { const ti = clamp(t + (i / (N - 1) - 0.5) / 60, 0, DUR); cam = drawAt(ti); actx.globalAlpha = 1 / (i + 1); actx.drawImage(cv, 0, 0); }
    actx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(acc, 0, 0);
  }
  post(ctx, { t, dof: dofAt(t), motes: 1, px: cam.x * cam.z * 0.6, py: cam.y * cam.z * 0.6 });
  if (!Q.has('nosub')) drawSubs(tf);
};
window.TEXTS = tf => board.texts(camAt(warp(tf)), scene(warp(tf)));
window.SUBS = SUBS;

// ---------------- sound events ----------------
const EV = [];
for (const k of DEVS) EV.push({ t: SEEN[k], type: 'device', k });
for (const [id, [a, b]] of Object.entries(PLOT)) if (!id.startsWith('day')) EV.push({ t: a, type: 'plot', d: b - a, big: ['hub', 'tl', 'cta1', 'cta2'].includes(id) });
EV.push({ t: 2.6, type: 'rise' }, { t: 4.82, type: 'fault' }, { t: T_HUB, type: 'hub' });
for (const [k, [a, b]] of Object.entries(ARRIVE)) EV.push({ t: a, type: 'stream', k, d: b - a }, { t: b, type: 'arrive', k });
EV.push({ t: T_OUT - 0.1, type: 'conduct' }, { t: 10.3, type: 'pan' }, { t: 12.95, type: 'whip' }, { t: T_RIDE, type: 'ride' }, { t: T_SPLIT, type: 'split' });
for (const d of WD.DAYS) { const tArr = 10.3 + 1.1 * Math.min(1, Math.abs(d.x - 450) / 340); EV.push({ t: tArr, type: 'day', i: d.i }); }
for (let i = 0; i < 7; i++) EV.push({ t: T_SPLIT + 0.14 * i, type: 'ridday', i });
EV.push({ t: 16.5, type: 'pullout' }, { t: T_STICK, type: 'stick' }, { t: DUR, type: 'end' });
for (const e of EV) { const t2 = unwarp(e.t); if (e.d) e.d = unwarp(e.t + e.d) - t2; e.t = Math.round(t2 * 1000) / 1000; }
LINES.forEach(L => EV.push({ t: L.t, type: 'vo', id: L.id, d: DURS[L.id] || 2.5 }));
window.EV = EV.sort((a, b) => a.t - b.t);
window.READY = true;

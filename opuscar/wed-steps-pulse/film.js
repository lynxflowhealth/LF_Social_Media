// "Steps and your pulse" — the film. Story, camera and timing; all drawing goes through engine.js.
import * as E from './engine.js';
import { P, W, H } from './engine.js';
import { B, T, K, DUR, DAYS, STEPS, PULSE, BOX, barX, BARW, yStep, xStep, yPulse, FULL } from './timeline.js';
import { clamp, lerp, seg, ss, eio, eo, hash, vnoise } from '/core/lib.js';
export { DUR };

let LOGO = null;
export function setLogo(img) { LOGO = img; }
let _g = null;
const _mw = new Map();
const handW = (s, size) => { const k = s + size; if (!_mw.has(k)) _mw.set(k, E.measureHand(_g, s, size)); return _mw.get(k); };
const typeW = (s, size, font = 'Newsreader', weight = 500) => { _g.save(); _g.font = `${weight} ${size}px ${font}`; const w = _g.measureText(s).width; _g.restore(); return w; };

// sequential blue ramp for steps (colour encodes one thing: the step count)
const stepCol = s => E.rgb(E.rampRGB(-(0.2 + 0.75 * (s - 3200) / 5000)));

// ---------- text placements ----------
const Q = { text: 'Walked more this week?', x: BOX.x0, y: -505, size: 56, col: P.blue };
const NOTE = { text: 'Sun · 8,200 steps · 68 bpm', x: 400, y: 72, size: 36, col: P.blue };    // right-aligned
const LABEL = { text: 'Illustrative example — not real patient data', x: BOX.x0, y: 252, size: 40, col: P.red };
const HEAD = { x: BOX.x0, y: -700, size: 72 };
const CORR = { text: '& your resting pulse', size: 48, col: P.blue };
const CTA = [{ text: 'Save this for', x: 70, y: -478 }, { text: 'your next walk ↓', x: 70, y: -428 }];
const CTA_SIZE = 46;

// ---------- the morph: every mark's position at time t ----------
function ratchet(t) { let v = 0; for (const tk of K.ratchet) v += eo(clamp((t - tk) / .14)) / K.ratchet.length; return v; }
function mark(i, t) {
  const r = ratchet(t), st = i * .06;
  const x = lerp(barX(i), xStep(STEPS[i]), r);
  const topS = yStep(STEPS[i]);
  const col = seg(t, K.collapse[0] + st, K.collapse[1] + st);          // bar height → 0 (bottom rises to the top)
  const mv = eio(seg(t, K.move[0] + st, K.move[1] + st));
  const y = lerp(topS, yPulse(PULSE[i]), mv);
  return { x, y, col: ss(col), mv, settle: K.move[1] + st };
}

// ---------- camera ----------
const mixc = (a, b, f) => ({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), f)), roll: lerp(a.roll || 0, b.roll || 0, f) });
const C_Q0 = { x: -150, y: -500, zoom: 1.9 }, C_Q1 = { x: -140, y: -485, zoom: 1.7 };
function trackCam(t) {                     // newest bar at ~60 % of the frame width
  const zoom = 1.22, n = clamp((t - K.land(0) + .5) / B, 0, 6), bx = lerp(barX(0), barX(6), n / 6);
  return { x: clamp(bx - .1 * W / zoom, -40, -20), y: -170, zoom, roll: 0 };
}
const C_SUN = { x: 230, y: -40, zoom: 1.7, roll: 0 };
const C_LAB = { x: -90, y: 262, zoom: 1.3, roll: -1.5 * Math.PI / 180 };
function camAt(t) {
  let c;
  if (t < 2.6) c = mixc(C_Q0, C_Q1, ss(seg(t, 0, 2.6)));
  else if (t < 3.4) c = mixc(C_Q1, trackCam(3.4), eio(seg(t, 2.6, 3.4)));
  else if (t < K.pull[0]) c = trackCam(t);
  else if (t < 12.0) c = mixc(trackCam(K.pull[0]), FULL, eio(seg(t, K.pull[0], K.pull[1])));
  else if (t < 13.4) c = mixc(FULL, C_SUN, eio(seg(t, 11.9, 12.6)));
  else if (t < 16.0) c = mixc(C_SUN, C_LAB, eio(seg(t, 13.35, 14.1)));
  else c = mixc(C_LAB, FULL, eio(seg(t, 15.95, 17.0)));
  c.sx = 0; c.sy = 0;
  const amp = t >= K.stamp && t < K.stamp + .6 ? 7 * Math.exp(-(t - K.stamp) * 9) : 0;     // the stamp lands
  if (amp > 0) { c.sx = (vnoise(t * 22 + 3) - .5) * 2 * amp; c.sy = (vnoise(t * 22 + 43) - .5) * 2 * amp; }
  return c;
}

// ---------- pencil ----------
function writeTip(text, x, y, size, u, align = 'left') {
  const w = handW(text, size), left = align === 'right' ? x - w : x, f = clamp(u) * w;
  const wig = Math.sin(f * .55) * .5 + Math.sin(f * 1.31 + 1) * .3;
  return [left + f, y - size * (.28 + .22 * wig)];
}
const HOP = .16;   // right-aligned text: the pen hops to the first letter
const noteGeo = () => { const d = mark(6, 99), w = handW(NOTE.text, NOTE.size); return { dot: [d.x, d.y], r: 16, la: [NOTE.x - w + 30, NOTE.y - NOTE.size * .8], ts: [NOTE.x - w, NOTE.y - NOTE.size * .3] }; };
const notePh = () => { const [a, b] = K.note, d = b - a; return { ring: [a, a + d * .2], lead: [a + d * .2, a + d * .32], text: [a + d * .32, b] }; };
const strikeX = () => { const x0 = HEAD.x + typeW('Steps ', HEAD.size); return [x0 - 6, HEAD.x + typeW('Steps per day', HEAD.size) + 6]; };
let ACTS = null;
function buildActs() {
  const A = [];
  A.push([...K.question, t => writeTip(Q.text, Q.x, Q.y, Q.size, seg(t, ...K.question)), () => .05 + .04 * Math.abs(Math.sin(_t * 29))]);
  for (let i = 0; i < 7; i++) {             // the pencil pulls each bar up from the baseline and taps its top
    const t1 = K.land(i), t0 = t1 - .42;
    A.push([t0, t1, t => [barX(i), lerp(BOX.bot, yStep(STEPS[i]), ss(seg(t, t0, t1)))], t => { const u = seg(t, t0, t1); return u > .75 ? .2 * Math.sin((u - .75) / .25 * Math.PI) : .03; }]);
  }
  // the held breath: hover over Sunday's bar, frozen
  A.push([7.55, K.resume, () => [barX(6) + 10, yStep(STEPS[6]) - 30], t => .55 + .25 * ss(seg(t, 7.55, 8.0))]);
  // the trend line through the settled dots
  A.push([...K.trend, t => { const u = seg(t, ...K.trend) * 6, i = Math.min(5, Math.floor(u)), f = u - i, a = mark(i, 99), b = mark(i + 1, 99); return [lerp(a.x, b.x, f), lerp(a.y, b.y, f) + 14]; }, () => .04]);
  // Sunday note: ring, leader, text (right-aligned: hop first)
  A.push([K.note[0], K.note[1], t => {
    const G = noteGeo(), ph = notePh();
    if (t < ph.ring[1]) { const p = E.ringPath(G.dot[0], G.dot[1], G.r, 6); return p[Math.floor(seg(t, ...ph.ring) * (p.length - 1))]; }
    if (t < ph.lead[1]) { const u = seg(t, ...ph.lead), lb = [G.dot[0] - 12, G.dot[1] + 14]; return [lerp(lb[0], G.la[0], u), lerp(lb[1], G.la[1], u)]; }
    const u = seg(t, ...ph.text);
    if (u < HOP) { const q = eio(u / HOP); return [lerp(G.la[0], G.ts[0], q), lerp(G.la[1], G.ts[1], q) - Math.sin(q * Math.PI) * 12]; }
    return writeTip(NOTE.text, NOTE.x, NOTE.y, NOTE.size, (u - HOP) / (1 - HOP), 'right');
  }, t => { const u = seg(t, ...notePh().text); return u > 0 && u < HOP ? .04 + .3 * Math.sin(u / HOP * Math.PI) : .05; }]);
  // flip to the red lead, then write the label
  A.push([K.flip[0], K.label[0], t => { const s = writeTip(LABEL.text, LABEL.x, LABEL.y, LABEL.size, 0); const u = seg(t, K.flip[0], K.label[0]); return [lerp(s[0] + 60, s[0], ss(u)), s[1] - 60 * Math.sin(u * Math.PI)]; }, t => .3 + .6 * Math.sin(seg(t, K.flip[0], K.label[0]) * Math.PI)]);
  A.push([...K.label, t => writeTip(LABEL.text, LABEL.x, LABEL.y, LABEL.size, seg(t, ...K.label)), () => .05 + .04 * Math.abs(Math.sin(_t * 31))]);
  // strike the headline and write the true one above it
  A.push([...K.strike, t => { const [a, b] = strikeX(); return [lerp(a, b, eio(seg(t, ...K.strike))), HEAD.y - HEAD.size * .3]; }, () => .03]);
  A.push([...K.correct, t => writeTip(CORR.text, strikeX()[0] + 8, HEAD.y - 62, CORR.size, seg(t, ...K.correct)), () => .05 + .04 * Math.abs(Math.sin(_t * 27))]);
  A.push([K.cta[0], K.cta[0] + .7, t => writeTip(CTA[0].text, CTA[0].x, CTA[0].y, CTA_SIZE, seg(t, K.cta[0], K.cta[0] + .7)), () => .05]);
  A.push([K.cta[0] + .78, K.cta[1], t => writeTip(CTA[1].text, CTA[1].x, CTA[1].y, CTA_SIZE, seg(t, K.cta[0] + .78, K.cta[1])), () => .05]);
  return A.sort((a, b) => a[0] - b[0]);
}
let _t = 0;
function penAt(t, cam) {
  if (!ACTS) ACTS = buildActs();
  _t = t;
  const off = tt => E.s2w(camAt(tt), W + 260, H * .62);
  let cur = null, prev = null, next = null;
  for (const a of ACTS) { if (t >= a[0] && t <= a[1]) { cur = a; break; } if (a[1] < t) prev = a; if (a[0] > t) { next = a; break; } }
  let p, lift;
  if (t >= K.exit[0]) { const u = eio(seg(t, ...K.exit)), q = ACTS[ACTS.length - 1][2](K.cta[1]), o = off(t); p = [lerp(q[0], o[0], u), lerp(q[1], o[1], u)]; lift = lerp(.05, .9, u); }
  else if (cur) { p = cur[2](t); lift = cur[3](t); }
  else {
    const pa = prev ? prev[2](prev[1]) : off(t), na = next ? next[2](next[0]) : off(t);
    const t0 = prev ? prev[1] : 0, t1 = next ? next[0] : DUR, gap = t1 - t0;
    if (gap > 1.6 || !prev || !next) {      // leave the frame and come back
      if (!prev || (next && t > (t0 + t1) / 2)) { const u = eio(clamp((t - Math.max(t0, t1 - .8)) / Math.min(.8, t1 - t0))), o = off(t); p = [lerp(o[0], na[0], u), lerp(o[1], na[1], u)]; lift = lerp(.9, next ? next[3](next[0]) : .9, u); }
      else { const u = eio(clamp((t - t0) / .8)), o = off(t); p = [lerp(pa[0], o[0], u), lerp(pa[1], o[1], u)]; lift = lerp(prev[3](prev[1]), .9, u); }
    } else {
      const u = eio(seg(t, t0, t1)); p = [lerp(pa[0], na[0], u), lerp(pa[1], na[1], u)];
      lift = Math.max(lerp(prev[3](prev[1]), next[3](next[0]), u), Math.sin(u * Math.PI) * Math.min(.5, gap * .9));
    }
  }
  const flip = eio(seg(t, K.flip[0] + .05, K.flip[1]));
  return { p, lift: clamp(lift, 0, 1.2), flip, ang: t < 8 ? 1.05 : .98 };
}

// ---------- captions ----------
let CAPS = [];
export function setCaptions(lines, dur, words) {
  CAPS = lines.map(L => {
    const d = dur?.[L.id] ?? L.text.length * .06;
    let ws;
    if (words?.[L.id]) ws = words[L.id].map(w => ({ w: w.w, t: L.t + w.t }));
    else {                                   // no whisper timings: place words by character position over the take
      const toks = L.text.split(' '), tot = L.text.length; let acc = 0;
      ws = toks.map(w => { const r = { w, t: L.t + d * acc / tot }; acc += w.length + 1; return r; });
    }
    const t1 = L.hold ? L.t + L.hold : Math.max(L.t + 1.8, L.t + d + .6);
    return { id: L.id, t0: L.t - .05, t1, words: ws, text: L.text };
  });
  for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].t1 = Math.min(CAPS[i].t1, CAPS[i + 1].t0 - .05);
}
export const subs = () => CAPS.map(c => ({ t0: c.t0, t1: c.t1, text: c.text }));
function kickerAt(t) {
  if (t < K.land(0)) return 'THIS WEEK';
  if (t < K.stop) { let d = 0; for (let i = 0; i < 7; i++) if (t >= K.land(i)) d = i; return `STEPS · MON–${DAYS[d].toUpperCase()}`; }
  if (t < 13.3) return 'STEPS × RESTING PULSE';
  return 'ILLUSTRATIVE EXAMPLE';
}

// ---------- chart ----------
function drawAxes(g, t) {
  const r = ratchet(t), base = seg(t, ...K.base), ya = seg(t, ...K.yaxis), pa = seg(t, ...K.pulseAxis);
  g.save();
  // gridlines (steps phase → pulse phase)
  const gridA = ya * (1 - pa), gridB = pa;
  g.strokeStyle = P.rule; g.lineWidth = 1;
  for (const s of [3000, 6000, 9000]) { const y = yStep(s); g.globalAlpha = gridA; g.beginPath(); g.moveTo(BOX.x0, y); g.lineTo(lerp(BOX.x0, BOX.x1, eo(ya)), y); g.stroke(); }
  for (const p of [70, 74]) { const y = yPulse(p); g.globalAlpha = gridB; g.beginPath(); g.moveTo(BOX.x0, y); g.lineTo(lerp(BOX.x0, BOX.x1, eo(pa)), y); g.stroke(); }
  g.globalAlpha = 1;
  // baseline
  if (base > 0) { g.strokeStyle = P.ink; g.lineWidth = 1.8; g.beginPath(); g.moveTo(BOX.x0, BOX.bot); g.lineTo(lerp(BOX.x0, BOX.x1, eo(base)), BOX.bot); g.stroke(); }
  // y axis line
  if (ya > 0) { g.strokeStyle = P.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(BOX.x0, BOX.bot); g.lineTo(BOX.x0, lerp(BOX.bot, BOX.top, eo(ya))); g.stroke(); }
  // y labels
  for (const s of [0, 3000, 6000, 9000]) if (ya > 0) E.setType(g, s ? `${s / 1000}k` : '0', BOX.x0 - 12, yStep(s) + 6, { size: 20, align: 'right', progress: ya, alpha: 1 - pa, color: P.inkSoft });
  if (ya > 0) E.setType(g, 'steps / day', BOX.x0, BOX.top - 18, { size: 20, progress: ya, alpha: 1 - pa, color: P.ink });
  for (const p of [66, 70, 74]) if (pa > 0) E.setType(g, String(p), BOX.x0 - 12, yPulse(p) + 6, { size: 20, align: 'right', progress: pa, color: P.inkSoft });
  if (pa > 0) E.setType(g, 'resting pulse, bpm', BOX.x0, BOX.top - 18, { size: 20, progress: pa, color: P.ink });
  // x labels: days → steps (the rescale)
  for (let i = 0; i < 7; i++) { const s = clamp((t - K.land(i) + .2) / .3); if (s > 0) E.setType(g, DAYS[i], barX(i), BOX.bot + 34, { size: 20, align: 'center', progress: s, alpha: 1 - r, color: P.inkSoft }); }
  if (r > 0) {
    for (const s of [3000, 5000, 7000, 8500]) {
      const x = xStep(s); g.globalAlpha = r; g.strokeStyle = P.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, BOX.bot); g.lineTo(x, BOX.bot + 8); g.stroke(); g.globalAlpha = 1;
      E.setType(g, s.toLocaleString('en-US'), x, BOX.bot + 34, { size: 20, align: 'center', progress: r, color: P.inkSoft });
    }
    E.setType(g, 'steps that day →', BOX.x1, BOX.bot + 70, { size: 18, align: 'right', progress: r, color: P.ink });
  }
  g.restore();
}
function drawMarks(g, t) {
  for (let i = 0; i < 7; i++) {
    const t1 = K.land(i), t0 = t1 - .42; if (t < t0) continue;
    const m = mark(i, t), fill = stepCol(STEPS[i]);
    if (m.col < 1) {                          // the bar (pulled up by the pencil, then folding upward into a dot)
      const top = lerp(BOX.bot, yStep(STEPS[i]), ss(seg(t, t0, t1)));
      const bot = lerp(BOX.bot, top + 1, m.col), w = lerp(BARW, 22, m.col);
      const path = [[m.x - w / 2, bot], [m.x - w / 2, top], [m.x + w / 2, top], [m.x + w / 2, bot]];
      E.inkShape(g, path, { fill, hatch: .45, progress: 1, seed: 11 + i, width: 1.5 });
      if (t >= t1) E.dataDot(g, m.x, top, 7, fill, { fresh: t - t1, ripple: 1 });
    } else {
      E.dataDot(g, m.x, m.y, 11, fill, { fresh: m.mv < 1 ? 9 : t - m.settle, ripple: .9 });
    }
  }
  // the trend line (pencil, ink), drawn through the settled dots
  const tr = seg(t, ...K.trend);
  if (tr > 0) { const pts = Array.from({ length: 7 }, (_, i) => { const m = mark(i, 99); return [m.x, m.y + 14]; }); E.pencilStroke(g, pts, { color: P.graphite, width: 2, progress: tr, seed: 4, passes: 2, wobble: .5 }); }
}
function drawNotes(g, t, cam) {
  // the question (top-left of the plot, stays as the bookend)
  if (t > K.question[0]) E.handText(g, Q.text, Q.x, Q.y, { size: Q.size, color: Q.col, progress: seg(t, ...K.question), zoom: cam.zoom });
  // Sunday note
  if (t >= K.note[0]) {
    const G = noteGeo(), ph = notePh();
    E.pencilStroke(g, E.ringPath(G.dot[0], G.dot[1], G.r, 6), { color: NOTE.col, width: 1.7, progress: seg(t, ...ph.ring), seed: 6, passes: 1 });
    if (t >= ph.lead[0]) E.leader(g, [G.dot[0] - 12, G.dot[1] + 14], G.la, { color: NOTE.col, progress: seg(t, ...ph.lead), seed: 9 });
    const u = seg(t, ...ph.text); if (u > HOP) E.handText(g, NOTE.text, NOTE.x, NOTE.y, { size: NOTE.size, color: NOTE.col, progress: (u - HOP) / (1 - HOP), align: 'right', zoom: cam.zoom });
  }
  // red label
  if (t >= K.label[0]) {
    E.handText(g, LABEL.text, LABEL.x, LABEL.y, { size: LABEL.size, color: LABEL.col, progress: seg(t, ...K.label), zoom: cam.zoom });
    const ul = seg(t, K.label[1] - .1, K.label[1] + .35);   // underline flick
    if (ul > 0) E.pencilStroke(g, [[LABEL.x, LABEL.y + 12], [LABEL.x + handW(LABEL.text, LABEL.size) * .52, LABEL.y + 16]], { color: P.red, width: 1.6, progress: ul, seed: 13, passes: 1 });
  }
  // CTA
  for (const [j, c] of CTA.entries()) {
    const a = j ? K.cta[0] + .78 : K.cta[0], b = j ? K.cta[1] : K.cta[0] + .7;
    if (t >= a) E.handText(g, c.text, c.x, c.y, { size: CTA_SIZE, color: P.blue, progress: seg(t, a, b), zoom: cam.zoom });
  }
}
function drawHead(g, t, cam) {
  const tIn = seg(t, ...K.title), sIn = seg(t, ...K.sub);
  if (tIn > 0) E.setType(g, 'Steps per day', HEAD.x, HEAD.y, { size: HEAD.size, font: 'Newsreader', weight: 500, color: P.ink, progress: tIn, rise: 10 });
  const subA = 'An illustrative week · one bar per day', subB = 'An illustrative week · one dot per day';
  const sw = seg(t, 9.0, 9.5);
  if (sIn > 0) { E.setType(g, subA, HEAD.x + 2, HEAD.y + 38, { size: 19, progress: sIn, alpha: 1 - sw }); if (sw > 0) E.setType(g, subB, HEAD.x + 2, HEAD.y + 38, { size: 19, progress: sw }); }
  const st = seg(t, ...K.strike);
  if (st > 0) { const [a, b] = strikeX(); E.pencilStroke(g, [[a, HEAD.y - HEAD.size * .3], [b, HEAD.y - HEAD.size * .3 + 3]], { color: P.blue, width: 3, progress: st, seed: 17, passes: 2 }); }
  const cr = seg(t, ...K.correct);
  if (cr > 0) {
    const x = strikeX()[0] + 8;
    E.pencilStroke(g, [[x - 14, HEAD.y - 8], [x - 4, HEAD.y - 34], [x + 6, HEAD.y - 8]], { color: P.blue, width: 2, progress: clamp(cr * 5), seed: 19, passes: 1 });   // caret
    E.handText(g, CORR.text, x, HEAD.y - 62, { size: CORR.size, color: CORR.col, progress: cr, zoom: cam.zoom });
  }
}
function drawLogo(g, t) {
  if (!LOGO || t < K.stamp - .05) return;
  const u = seg(t, K.stamp - .05, K.stamp + .12), sc = lerp(1.35, 1, eo(u)) * 1.5;
  const w = LOGO.width * sc, h = LOGO.height * sc, y = -862;
  g.save(); g.globalAlpha = clamp(u * 3);
  g.shadowColor = 'rgba(70,50,30,.18)'; g.shadowBlur = lerp(24, 2, eo(u)); g.shadowOffsetY = lerp(14, 1, eo(u));
  g.drawImage(LOGO, -w / 2, y - h / 2, w, h); g.restore();
}

// ---------- main render ----------
export function renderFilm(g, t, opt = {}) {
  _g = g;
  const cam = camAt(t);
  E.drawPaper(g, cam, { dots: .85 });
  E.applyCam(g, cam);
  drawLogo(g, t);
  drawHead(g, t, cam);
  drawAxes(g, t);
  drawMarks(g, t);
  drawNotes(g, t, cam);
  // screen space: caption band, pencil, caption
  if (!opt.nosub) {
    let vis = 0; for (const c of CAPS) vis = Math.max(vis, clamp((t - c.t0) / .25) * (1 - clamp((t - c.t1) / .3)));
    if (vis > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createLinearGradient(0, 1400, 0, 1470); gr.addColorStop(0, 'rgba(246,243,236,0)'); gr.addColorStop(1, `rgba(246,243,236,${.95 * vis})`); g.fillStyle = gr; g.fillRect(0, 1400, W, 320); g.restore(); }
  }
  const pen = penAt(t, cam);
  if (pen) { const s = E.w2s(cam, pen.p[0], pen.p[1]); E.drawPencil(g, { tip: s, s: .58 * Math.pow(cam.zoom, .6), lift: pen.lift, flip: pen.flip, ang: pen.ang }); }
  if (!opt.nosub) for (const c of CAPS) E.caption(g, c.words, t, { t0: c.t0, t1: c.t1, kicker: kickerAt(t), x: 72, y: 1572, size: 46, maxW: 930 });
}

// ---------- events for the score and the mix ----------
export function buildEvents() {
  const ev = [];
  ev.push({ t: K.question[0], type: 'write', d: K.question[1] - K.question[0], pan: -.3 });
  ev.push({ t: K.question[1], type: 'qmark' });
  ev.push({ t: K.base[0], type: 'ruler', d: .5 }, { t: K.yaxis[0], type: 'ruler', d: .7 });
  for (let i = 0; i < 7; i++) { ev.push({ t: K.land(i) - .42, type: 'pull', d: .42, i }); ev.push({ t: K.land(i), type: 'bar', i, v: STEPS[i] }); }
  ev.push({ t: K.stop, type: 'stop' }, { t: K.resume, type: 'resume' });
  for (const [i, tk] of K.ratchet.entries()) ev.push({ t: tk, type: 'ratchet', i });
  ev.push({ t: K.collapse[0], type: 'morph', d: K.move[1] + .4 - K.collapse[0] });
  for (let i = 0; i < 7; i++) ev.push({ t: mark(i, 0).settle, type: 'dot', i, v: PULSE[i] });
  ev.push({ t: K.pulseAxis[0], type: 'ruler', d: .8 });
  ev.push({ t: K.trend[0], type: 'write', d: K.trend[1] - K.trend[0], pan: .1 });
  const ph = notePh();
  ev.push({ t: ph.ring[0], type: 'write', d: ph.ring[1] - ph.ring[0], pan: .3 }, { t: ph.text[0], type: 'write', d: ph.text[1] - ph.text[0], pan: .3 });
  ev.push({ t: K.flip[0], type: 'flip' }, { t: K.flip[1], type: 'flipland' });
  ev.push({ t: K.label[0], type: 'write', d: K.label[1] - K.label[0], pan: -.1 });
  ev.push({ t: K.stamp, type: 'stamp' });
  ev.push({ t: K.strike[0], type: 'strike', d: K.strike[1] - K.strike[0] });
  ev.push({ t: K.correct[0], type: 'write', d: K.correct[1] - K.correct[0], pan: -.1 });
  ev.push({ t: K.cta[0], type: 'write', d: K.cta[1] - K.cta[0], pan: -.1 });
  ev.push({ t: K.exit[0], type: 'exit' }, { t: 19.33, type: 'end' });
  return ev.sort((a, b) => a.t - b.t);
}

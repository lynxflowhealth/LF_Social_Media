// "Know. Track. Report." (LynxFlow midday advocacy 2), style Mid-century Cartoon, vertical 1080x1920. A rules card in 1950s
// limited animation: three numbered medallions are the hook and return at the end; each habit gets its own colour-block scene.
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, star, sparkle, text, fit, arrow, dashed, paperFinish, twos, seg, eo, eio, back, lerp, clamp, TAU } from './engine/toon.js';
import { drawOwner, NAVY, NAVYD } from './engine/chars.js';

const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const DUR = 26.6; window.DUR = DUR;
let LINES = {}, LOGO = null;
const SAY = { l1: 'Being your own health advocate takes three habits.', l2: 'Know. Track. Report.', l3: 'Know your numbers: blood pressure, pulse, weight, and your medications.', l4: 'Track them the same way, at the same times, so a trend can show.', l5: 'Report them: share the pattern with your care team, not just one reading.', l6: 'Know. Track. Report.', l7: 'Three habits that make you your own best advocate.' };
const T = { k1: 3.45, t1: 4.15, r1: 4.75, know: 5.85, bp: 7.05, pulse: 8.1, weight: 8.75, meds: 9.6, track: 10.9, same: 11.35, trend: 13.6, report: 15.0, team: 16.8, one: 17.6, again: 19.3, habits: 21.6 };
const SLAB = p => `${p}px Slab`, JOST = (p, w = 500) => `${w} ${p}px Jost`, OLEO = p => `700 ${p}px Oleo`;
const pop = (t, t0, d = .25) => back(seg(t, t0, t0 + d), 2.4);

// ── helpers in the style
function ground(top, bottom, horizon = 1260) {
  plane(c, rect(0, 0, 1080, horizon), top); plane(c, rect(0, horizon, 1080, 1920 - horizon), bottom);
  ink(c, [[0, horizon], [380, horizon]], 4, { seed: 3 }); ink(c, [[440, horizon], [1080, horizon]], 4, { seed: 4 });
}
function wipe(t, t0, col) { const u = eio(seg(t, t0 - .35, t0)); if (u <= 0 || u >= 1) return; plane(c, rect(0, 1920 * (1 - u), 1080, 1920 * u), col); }
function title(str, x, y, size, t, t0, o = {}) { const k = pop(t, t0); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); text(c, str, 0, 0, { font: SLAB(size), fill: o.fill || PAL.ink, plate: o.plate || PAL.coral, align: o.align || 'center' }); c.restore(); }
function kicker(str, x, y, size, t, t0, o = {}) { const u = seg(t, t0, t0 + .45); if (u <= 0) return; c.save(); c.font = OLEO(size); const w = c.measureText(str).width; c.beginPath(); c.rect(x - w / 2 - 10, y - size, (w + 20) * u, size * 1.5); c.clip(); text(c, str, x, y, { font: OLEO(size), fill: o.fill || PAL.white, plate: o.plate || PAL.coral, align: 'center' }); c.restore(); }
function tag(str, x, y, t, t0, o = {}) {
  const k = pop(t, t0); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.font = JOST(o.size || 40, 600); const w = c.measureText(str).width + 80;
  shape(c, rrect(-w / 2, -40, w, 74, 18), { fill: PAL.white, line: 3.5, seed: 21 }); star(c, -w / 2 + 28, -3, 13, { fill: o.star || PAL.coral, n: 4, inner: .35 });
  text(c, str, 14, 12, { font: JOST(o.size || 40, 600), fill: PAL.ink, align: 'center' }); c.restore();
}
function clockFace(x, y, r, hh, mm, o = {}) {
  if (o.burst) rays(c, x, y, 30, r * 1.7, o.burst, { alpha: .35, rot: twos(o.t || 0) * .2 });
  shape(c, ellipse(x, y, r, r, 60), { fill: o.fill || PAL.white, line: 5, seed: 31, shade: [{ pts: ellipse(x + r * .12, y + r * .12, r, r, 60), color: 'rgba(0,0,0,.06)' }] });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(c, [[x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8], [x + Math.sin(a) * r * .9, y - Math.cos(a) * r * .9]], i % 3 ? 3 : 6, { seed: 40 + i }); }
  const ah = (hh % 12 + mm / 60) / 12 * TAU, am = mm / 60 * TAU;
  ink(c, [[x, y], [x + Math.sin(ah) * r * .5, y - Math.cos(ah) * r * .5]], 12, { seed: 60 }); ink(c, [[x, y], [x + Math.sin(am) * r * .75, y - Math.cos(am) * r * .75]], 8, { seed: 61 });
  shape(c, ellipse(x, y, 12, 12, 16), { fill: PAL.coral, line: 2.5, seed: 62, grain: 0 });
}
function sun(x, y, r, t) { rays(c, x, y, 26, r * 2.1, PAL.mustardL, { alpha: .6, rot: twos(t) * .25, r0: r * 1.15 }); shape(c, ellipse(x, y, r, r, 40), { fill: PAL.mustard, line: 4, seed: 71 }); }
function moon(x, y, r) { shape(c, ellipse(x, y, r, r, 40), { fill: PAL.mustardL, line: 4, seed: 72 }); shape(c, ellipse(x + r * .45, y - r * .2, r * .85, r * .85, 40), { fill: NAVY, line: 0, seed: 73, grain: 0 }); }
function phone(x, y, s, t, glow) {
  if (glow) rays(c, x, y, 24, 260 * s, PAL.white, { alpha: .28 * glow, rot: twos(t) * .3, r0: 80 * s });
  shape(c, rrect(x - 70 * s, y - 130 * s, 140 * s, 260 * s, 26 * s), { fill: PAL.ink, line: 0, seed: 80, off: [0, 0] });
  shape(c, rrect(x - 56 * s, y - 110 * s, 112 * s, 210 * s, 12 * s), { fill: PAL.white, line: 0, seed: 81 });
  sun(x, y - 10 * s, 26 * s, t);
}

function medal(n, word, x, y, t, t0, col, s = 1) {
  const k = pop(t, t0); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k * s, k * s);
  rays(c, 0, 0, 20, 150, PAL.white, { alpha: .35, rot: twos(t) * .3, r0: 95 });
  shape(c, ellipse(0, 0, 110, 110, 48), { fill: col, line: 4.5, seed: 300 + n });
  shape(c, ellipse(0, -18, 46, 46, 30), { fill: PAL.ink, line: 0, seed: 310 + n, grain: 0 }); text(c, String(n), 0, 6, { font: SLAB(56), fill: PAL.white, align: 'center' });
  text(c, word, 0, 78, { font: SLAB(42), fill: PAL.ink, plate: PAL.white, align: 'center' }); c.restore();
}
function card(label, x, y, t, t0, icon) {
  const k = pop(t, t0); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k);
  shape(c, rrect(-200, -110, 400, 220, 22), { fill: PAL.white, line: 4, seed: 330 + Math.round(x) });
  icon(); text(c, label, 0, 80, { font: JOST(40, 600), align: 'center' }); c.restore();
}
function frame(t) {
  setClock(twos(t)); c.setTransform(K, 0, 0, K, 0, 0);
  // ── A · the hook: three habits; KNOW · TRACK · REPORT stamp in on their words
  if (t < T.know + .05) {
    ground(PAL.tealL, PAL.teal, 1380);
    kicker('be your own', 540, 250, 64, t, .1, { plate: PAL.tealD });
    title('HEALTH ADVOCATE', 540, 360, 86, t, .4, { fill: PAL.ink, plate: PAL.mustard });
    text(c, '3 habits', 540, 470, { font: JOST(52, 600), align: 'center', alpha: seg(t, 1.6, 2.0) });
    const b3 = pop(t, .8) * (1 - seg(t, T.k1 - .3, T.k1)); if (b3 > 0) { c.save(); c.translate(540, 900); c.scale(b3, b3); rays(c, 0, 0, 26, 380, PAL.white, { alpha: .4, rot: twos(t) * .3, r0: 160 }); star(c, 0, 0, 250, { n: 16, inner: .78, fill: PAL.mustard, line: 4 }); text(c, '3', 0, 95, { font: SLAB(280), fill: PAL.ink, plate: PAL.coral, align: 'center' }); c.restore(); }
    medal(1, 'KNOW', 270, 760, t, T.k1, PAL.mustard, .85); medal(2, 'TRACK', 810, 760, t, T.t1, PAL.coralL, .85); medal(3, 'REPORT', 540, 1110, t, T.r1, PAL.blueL, .85);
  }
  // ── B · KNOW your numbers: four cards pop on their words
  if (t >= T.know - .35 && t < T.track + .05) {
    if (t >= T.know) {
      ground(PAL.mustardL, PAL.mustard, 1420);
      medal(1, 'KNOW', 180, 260, t, T.know, PAL.mustard, .75);
      text(c, 'your numbers', 330, 290, { font: JOST(58, 600) });
      const ic = (f) => () => f();
      card('blood pressure', 300, 640, t, T.bp, () => { shape(c, rrect(-70, -80, 140, 70, 12), { fill: PAL.tealL, line: 3.5, seed: 341 }); ink(c, [[-50, -45], [50, -45]], 4, { seed: 342 }); });
      card('pulse', 780, 640, t, T.pulse, () => { ink(c, [[-90, -45], [-40, -45], [-25, -90], [-5, -5], [10, -60], [25, -45], [90, -45]], 6, { seed: 343, color: PAL.coral }); });
      card('weight', 300, 920, t, T.weight, () => { shape(c, rrect(-70, -85, 140, 80, 16), { fill: PAL.white, line: 3.5, seed: 344 }); shape(c, ellipse(0, -55, 22, 22, 20), { fill: PAL.mustardL, line: 3, seed: 345 }); });
      card('medications', 780, 920, t, T.meds, () => { shape(c, rrect(-60, -80, 120, 46, 23), { fill: PAL.coralL, line: 3.5, seed: 346 }); shape(c, rrect(0, -80, 60, 46, 23), { fill: PAL.white, line: 3.5, seed: 347 }); });
    }
    wipe(t, T.know, PAL.mustardL);
  }
  // ── C · TRACK: same way, same times; a week of dots becomes a trend
  if (t >= T.track - .35 && t < T.report + .05) {
    if (t >= T.track) {
      ground(PAL.pink, PAL.coralL, 1420);
      medal(2, 'TRACK', 180, 260, t, T.track, PAL.coralL, .75);
      text(c, 'same way, same times', 330, 290, { font: JOST(52, 600) });
      shape(c, rrect(90, 470, 900, 640, 24), { fill: PAL.white, line: 4, seed: 351 });
      const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], v = [62, 58, 66, 60, 55, 57, 52];
      days.forEach((d, i) => { const x = 190 + i * 117, k = pop(t, T.same + i * .12, .2); text(c, d, x, 1070, { font: SLAB(40), align: 'center', plate: PAL.tealL }); if (k > 0) { c.save(); c.translate(x, 560); c.scale(k * .3, k * .3); clockFace(0, 0, 130, 8, 0, {}); c.restore(); } });
      const u = seg(t, T.trend - .4, T.trend + .6), P = v.map((y, i) => [190 + i * 117, 700 + y * 3.2]);
      P.forEach(([x, y], i) => { if (seg(t, T.same + .9 + i * .1, T.same + 1.0 + i * .1) > 0) shape(c, ellipse(x, y, 16, 16, 16), { fill: PAL.teal, line: 3, seed: 360 + i }); });
      if (u > 0) ink(c, P, 6, { seed: 370, upto: u, color: PAL.coral });
      if (t > T.trend + .3) tag('a trend shows', 540, 1210, t, T.trend + .3);
    }
    wipe(t, T.track, PAL.pink);
  }
  // ── D · REPORT: the pattern to the care team, not one reading
  if (t >= T.report - .35 && t < T.again + .05) {
    if (t >= T.report) {
      ground(PAL.blueL, PAL.blue, 1420);
      medal(3, 'REPORT', 180, 260, t, T.report, PAL.blueL, .75);
      text(c, 'the pattern', 330, 290, { font: JOST(58, 600) });
      shape(c, rrect(110, 480, 440, 520, 22), { fill: PAL.white, line: 4, seed: 381 });
      ink(c, [[170, 900], [250, 860], [330, 880], [410, 820], [490, 800]], 6, { seed: 382, color: PAL.coral, upto: seg(t, T.report + .3, T.report + 1.1) });
      text(c, 'pattern', 330, 560, { font: SLAB(44), align: 'center', plate: PAL.mustardL });
      arrow(c, [570, 740], [700, 740], { u: seg(t, T.team - .4, T.team + .2), bob: (t * 2) % 1, fill: PAL.mustard });
      drawOwner(c, { x: 850, y: 1130, s: .85, dir: -1, view: 'q', face: 'smile', blink: 0, armF: { a1: 1.4, a2: 1.5 } }, t);
      tag('care team', 850, 1230, t, T.team);
      const one = seg(t, T.one, T.one + .2); if (one > 0) { c.save(); c.globalAlpha = one; shape(c, ellipse(330, 820, 18, 18, 16), { fill: PAL.teal, line: 3, seed: 391 }); ink(c, [[300, 790], [360, 850]], 7, { seed: 392, color: PAL.coral }); ink(c, [[360, 790], [300, 850]], 7, { seed: 393, color: PAL.coral }); c.restore(); tag('not one reading', 330, 1110, t, T.one + .1); }
    }
    wipe(t, T.report, PAL.blueL);
  }
  // ── E · the hook again: KNOW · TRACK · REPORT in a row; three habits; the wordmark (no ask)
  if (t >= T.again - .35) {
    if (t >= T.again) {
      plane(c, rect(0, 0, 1080, 1920), PAL.paper); rays(c, 540, 760, 30, 900, PAL.paperD, { alpha: .6 });
      medal(1, 'KNOW', 200, 640, t, T.again, PAL.mustard, .72); medal(2, 'TRACK', 540, 640, t, T.again + .45, PAL.coralL, .72); medal(3, 'REPORT', 880, 640, t, T.again + 1.0, PAL.blueL, .72);
      title('3 HABITS', 540, 1000, 110, t, T.habits, { fill: PAL.ink, plate: PAL.coral });
      kicker('your own best advocate', 540, 1110, 58, t, T.habits + .5, { fill: PAL.ink, plate: PAL.mustardL });
      if (LOGO && t > T.habits + 1.2) { const w = 520, h = w * LOGO.height / LOGO.width, k = pop(t, T.habits + 1.2); c.save(); c.translate(540, 1290); c.scale(k, k); shape(c, rrect(-w / 2 - 26, -h / 2 - 22, w + 52, h + 44, 16), { fill: PAL.white, line: 3.5, seed: 399 }); c.drawImage(LOGO, -w / 2, -h / 2, w, h); c.restore(); }
    }
    wipe(t, T.again, PAL.paper);
  }
  paperFinish(c, W, H, 1);
  caption(t);
}

// ── caption card: paper slab, thin ink border, stars at the ends, bottom-centre above the platform UI
function caption(t) {
  const ids = Object.keys(LINES); const id = ids.find((k, i) => t >= LINES[k].t - .05 && t < Math.max(LINES[k].t + LINES[k].d + .6, LINES[k].t + 1.8) && !(ids[i + 1] && t >= LINES[ids[i + 1]].t - .05)); if (!id) return;
  const L = LINES[id], u = eo(seg(t, L.t - .05, L.t + .15));
  c.setTransform(K, 0, 0, K, 0, 0);
  const f = fit(c, SAY[id], '500 {px}px Jost', 42, 860, 2, 34), lh = f.px * 1.25, h = f.lines.length * lh + 40, y0 = 1650 - h + (1 - u) * 20;
  c.save(); c.globalAlpha = u; shape(c, rrect(70, y0, 940, h, 24), { fill: PAL.paper, line: 3, seed: 201, grain: .15 });
  star(c, 70, y0 + h / 2, 18, { n: 4, inner: .3, fill: PAL.coral }); star(c, 1010, y0 + h / 2, 18, { n: 4, inner: .3, fill: PAL.coral });
  f.lines.forEach((l, i) => text(c, l, 540, y0 + 20 + f.px + i * lh - 6, { font: f.font, fill: PAL.ink, align: 'center' })); c.restore();
}

await Promise.all([fetch('vo/timing.json').then(r => r.json()).then(j => { LINES = j; }),
  new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; }),
  document.fonts.load(SLAB(60)), document.fonts.load(JOST(40)), document.fonts.load(JOST(40, 600)), document.fonts.load(OLEO(60))]);
window.render = frame;
const EV = [{ t: .15, type: 'vo' }]; for (const [k, v] of Object.entries(T)) EV.push({ t: v, type: k });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => [];
frame(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

// "Monday sends the bill" (LynxFlow evening lesson 7), style Mid-century Cartoon, vertical 1080x1920.
// A rules card in 1950s limited animation: colour planes, off-register cels on twos, a held presenter whose hand does the job,
// round call-outs, medallions, colour-block wipes, a caption card. Engine: engine/toon.js and engine/chars.js from the
// Lemo-Opuscar demo; the film below is written for this lesson (body clock, light, screens, weekend shift, steady wake-up).
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, star, sparkle, text, fit, arrow, dashed, paperFinish, twos, seg, eo, eio, back, lerp, clamp, TAU } from './engine/toon.js';
import { drawOwner, NAVY, NAVYD } from './engine/chars.js';

const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
const DUR = 26.6; window.DUR = DUR;
let LINES = {}, LOGO = null;
const SAY = { l1: 'Going to bed late on the weekend feels harmless.', l2: 'But your body runs on a clock of its own… and Monday morning is when it sends the bill.', l3: 'That clock sets itself by light.', l4: 'Bright screens late at night tell it it’s still daytime, so sleepiness arrives later.', l5: 'Shift it every weekend, and you get jet lag without the trip.', l6: 'Keep your wake-up time steady, and get some morning light.', l7: 'Comment your usual bedtime.' };
const T = { clock: 3.15, bill: 5.65, light: 8.2, sun: 9.4, screen: 10.35, later: 13.3, week: 15.3, plane: 16.85, steady: 18.85, morning: 20.75, end: 21.3 };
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

function frame(t) {
  setClock(twos(t)); c.setTransform(K, 0, 0, K, 0, 0);
  // ── A · the weekend night: a held presenter with a bright phone; the title
  if (t < T.clock + .05) {
    ground(NAVY, NAVYD);
    moon(880, 640, 70); for (const [x, y, r] of [[160, 220, 22], [300, 420, 14], [700, 180, 16], [980, 520, 12], [560, 300, 10]]) sparkle(c, x, y, r, { fill: PAL.mustardL, rot: twos(t) * .4 });
    const glow = .7 + .3 * Math.sin(twos(t) * 7);
    rays(c, 610, 820, 22, 330, PAL.white, { alpha: .18 * glow, rot: twos(t) * .2, r0: 40 });
    drawOwner(c, { x: 470, y: 1262, s: 1.25, dir: 1, view: 'q', face: 'neutral', blink: (twos(t) % 2.4) < .12 ? 1 : 0, look: [4, -2], armF: { a1: 1.05, a2: -.55 }, handF: 'grip', prop: { kind: 'phone', hand: 'F', screen: PAL.white } }, t);
    kicker('on the weekend', 540, 250, 64, t, .1);
    title('LATE NIGHTS', 540, 360, 104, t, .35, { fill: PAL.white, plate: PAL.coral });
    tag('1:30 AM', 820, 1420, t, 1.0);
  }
  // ── B · the body clock, and Monday's bill
  if (t >= T.clock - .4 && t < T.screen + .05) {
    if (t >= T.clock) ground(PAL.tealL, PAL.teal, 1380);
    if (t >= T.clock) {
      const hm = 7 + seg(t, T.clock, T.clock + 2) * 0;
      clockFace(540, 760, 250, t < T.light + .6 ? 7 : lerp(7, 7, 1), 0, { burst: PAL.white, t });
      kicker('your body', 540, 340, 62, t, T.clock + .3, { plate: PAL.tealD });
      title('CLOCK', 540, 440, 100, t, T.clock + .7, { fill: PAL.ink, plate: PAL.mustard });
      // the bill: a paper card slides in and a stamp lands
      const u = eo(seg(t, T.bill, T.bill + .4)); if (u > 0 && t < T.light) {
        c.save(); c.translate(lerp(1300, 600, u), 1130); c.rotate(-.06);
        shape(c, rrect(-280, -160, 560, 320, 16), { fill: PAL.white, line: 4, seed: 91 });
        text(c, 'MONDAY', -240, -80, { font: SLAB(70), plate: PAL.coralL }); text(c, '7:00 AM · the bill', -240, -20, { font: JOST(40, 600) });
        ink(c, [[-240, 20], [240, 20]], 3, { seed: 92 }); text(c, 'groggy start, slow focus', -240, 80, { font: JOST(36) });
        const s = pop(t, T.bill + 1.3, .2); if (s > 0) { c.save(); c.translate(170, 95); c.rotate(-.15); c.scale(s, s); shape(c, rrect(-90, -36, 180, 72, 10), { fill: null, line: 7, lineColor: PAL.coral, seed: 93 }); text(c, 'DUE', 0, 18, { font: SLAB(50), fill: PAL.coral, align: 'center' }); c.restore(); }
        c.restore();
      }
      // light sets the clock: the sun and a manual arrow into the clock
      if (t >= T.light) { sun(240, 1150, 80, t); arrow(c, [320, 1090], [430, 930], { u: seg(t, T.light + .3, T.light + .9), bob: (t * 2) % 1, fill: PAL.mustard }); tag('light sets it', 760, 1180, t, T.sun); }
    }
    wipe(t, T.clock, PAL.tealL);
  }
  // ── D · bright screens at night: a fake sun; sleepiness slides later on the clock strip
  if (t >= T.screen - .35 && t < T.week + .05) {
    if (t >= T.screen) {
      ground(NAVY, NAVYD, 1400);
      moon(160, 220, 50);
      phone(300, 700, 1.25, t, 1);
      clockFace(780, 600, 170, 12, 0, { t });
      arrow(c, [420, 600], [600, 600], { u: seg(t, T.screen + .5, T.screen + 1.0), bob: (t * 2) % 1, fill: PAL.white, bend: -.2 });
      tag('"still daytime?"', 760, 860, t, T.screen + 1.6);
      // the bedtime strip: 10 PM .. 2 AM, a moon marker for sleepiness sliding later
      const x0 = 170, x1 = 910, y = 1180, hrs = ['10', '11', '12', '1', '2'];
      shape(c, rrect(x0 - 30, y - 70, x1 - x0 + 60, 170, 22), { fill: PAL.white, line: 4, seed: 101 });
      hrs.forEach((h, i) => { const x = lerp(x0, x1, i / 4); ink(c, [[x, y - 20], [x, y + 20]], 4, { seed: 110 + i }); text(c, h, x, y + 70, { font: SLAB(40), align: 'center', plate: PAL.blueL }); });
      const mx = lerp(x0, lerp(x0, x1, .62), eio(seg(t, T.later, T.later + 1.1)));
      if (t > T.later - .6) { shape(c, ellipse(mx, y - 2, 30, 30, 24), { fill: PAL.mustardL, line: 3.5, seed: 120 }); text(c, 'z', mx + 34, y - 30, { font: OLEO(44), fill: PAL.white, plate: PAL.plum }); }
      if (t > T.later + .4) tag('sleepiness, later', 540, 1460, t, T.later + .4);
    }
    wipe(t, T.screen, NAVY);
  }
  // ── E · every weekend: a week of bedtimes; jet lag without the trip
  if (t >= T.week - .35 && t < T.steady + .05) {
    if (t >= T.week) {
      ground(PAL.mustardL, PAL.mustard, 1500);
      title('EVERY WEEKEND', 540, 300, 84, t, T.week + .1, { fill: PAL.ink, plate: PAL.coralL });
      const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], x0 = 140, dx = 133, base = 1050;
      shape(c, rrect(70, 520, 940, 700, 24), { fill: PAL.white, line: 4, seed: 131 });
      text(c, 'bedtime', 110, 590, { font: JOST(34, 600), fill: PAL.inkSoft });
      days.forEach((d, i) => {
        const x = x0 + i * dx, late = i === 4 || i === 5, y = late ? 700 : 880, k = pop(t, T.week + .25 + i * .1, .2);
        text(c, d, x, 1170, { font: SLAB(44), align: 'center', plate: PAL.tealL });
        if (k > 0) { c.save(); c.translate(x, y); c.scale(k, k); shape(c, ellipse(0, 0, 30, 30, 24), { fill: late ? PAL.coral : PAL.teal, line: 3.5, seed: 140 + i }); c.restore(); ink(c, [[x, y + 34], [x, 1120]], 2.5, { seed: 150 + i, breaks: .4 }); }
      });
      ink(c, [[x0 - 40, 880], [x0 + 6 * dx + 40, 880]], 2.5, { seed: 160, breaks: .5, color: PAL.inkSoft });
      // the plane: a dashed hop from Saturday night back to Monday
      const u = seg(t, T.plane, T.plane + 1.2);
      if (u > 0) { const P = []; for (let i = 0; i <= 40; i++) { const s = i / 40; P.push([lerp(x0 + 5 * dx, x0 + 6 * dx + 40, s), 700 - Math.sin(s * Math.PI) * 140]); }
        dashed(c, P, 6, 16, 12, 0, PAL.ink, u); const q = P[Math.round(u * 40)];
        c.save(); c.translate(q[0], q[1]); c.rotate(-.3 + u * .6); shape(c, [[-46, 0], [40, -6], [52, 0], [40, 6]], { fill: PAL.white, line: 3.5, seed: 170 }); shape(c, [[0, -4], [-14, -40], [-4, -40], [16, -4]], { fill: PAL.blueL, line: 3, seed: 171 }); shape(c, [[0, 4], [-14, 40], [-4, 40], [16, 4]], { fill: PAL.blueL, line: 3, seed: 172 }); c.restore(); }
      if (t > T.plane + .6) tag('jet lag, no trip', 540, 1330, t, T.plane + .6);
    }
    wipe(t, T.week, PAL.mustardL);
  }
  // ── F · keep the wake-up steady; get morning light (a medallion opens the rule)
  if (t >= T.steady - .35 && t < T.end + .05) {
    if (t >= T.steady) {
      ground(PAL.pink, PAL.coralL, 1500);
      const m = pop(t, T.steady + .05); if (m > 0) { c.save(); c.translate(150, 300); c.scale(m, m); shape(c, ellipse(0, 0, 70, 70, 40), { fill: PAL.ink, line: 0, seed: 181 }); text(c, '1', 0, 30, { font: SLAB(80), fill: PAL.white, align: 'center' }); c.restore(); }
      text(c, 'same wake-up time', 250, 300, { font: JOST(52, 600), fill: PAL.ink });
      for (let i = 0; i < 7; i++) { const k = pop(t, T.steady + .3 + i * .1, .2); if (k <= 0) continue; c.save(); c.translate(150 + i * 130, 520); c.scale(k * .42, k * .42); clockFace(0, 0, 130, 7, 0, {}); c.restore(); }
      const m2 = pop(t, T.morning - .2); if (m2 > 0) { c.save(); c.translate(150, 780); c.scale(m2, m2); shape(c, ellipse(0, 0, 70, 70, 40), { fill: PAL.ink, line: 0, seed: 182 }); text(c, '2', 0, 30, { font: SLAB(80), fill: PAL.white, align: 'center' }); c.restore();
        text(c, 'morning light', 250, 780, { font: JOST(52, 600), fill: PAL.ink }); sun(780, 1110, 110, t); }
      drawOwner(c, { x: 330, y: 1500, s: .78, dir: 1, view: 'q', face: 'smile', blink: 0, armF: { a1: -.4, a2: -.9 }, handF: 'open' }, t);
    }
    wipe(t, T.steady, PAL.pink);
  }
  // ── G · end card, dead still: the question and the LynxFlow wordmark
  if (t >= T.end - .35) {
    if (t >= T.end) {
      plane(c, rect(0, 0, 1080, 1920), PAL.paper);
      rays(c, 540, 700, 30, 900, PAL.paperD, { alpha: .7 });
      moon(540, 560, 120);
      kicker('your usual', 540, 860, 70, t, T.end + .1, { fill: PAL.ink, plate: PAL.coralL });
      title('BEDTIME?', 540, 990, 120, t, T.end + .4, { fill: PAL.ink, plate: PAL.mustard });
      if (LOGO && t > T.end + 1.2) { const w = 600, h = w * LOGO.height / LOGO.width, k = pop(t, T.end + 1.2); c.save(); c.translate(540, 1200); c.scale(k, k); shape(c, rrect(-w / 2 - 30, -h / 2 - 26, w + 60, h + 52, 18), { fill: PAL.white, line: 3.5, seed: 191 }); c.drawImage(LOGO, -w / 2, -h / 2, w, h); c.restore(); }
    }
    wipe(t, T.end, PAL.paper);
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

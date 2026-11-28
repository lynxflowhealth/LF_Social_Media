// "Same arm. Different number." (LynxFlow evening lesson 6), style Instruction Manual Art, vertical 1080x1920.
// One long printed page in a single column: an opening do/don't box (the same person, the same cuff, two postures, two readings),
// then four steps of the American Heart Association's home set-up, then the footer. True isometric, one angle, line art with
// flat fills; yellow = the one new thing in each step; red only for the ✗, blue only for the ✓. Readings shown are examples.
import { PAL, makeView, setLW, LW, box, cyl, blob, poly3, dashed3, planeArrow, arrow2, cross, tick, roundRect, add3, sub3, mul3, lerp3 } from './iso.js';
import { person } from './rig.js';
import { lp } from './poses.js';

const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
const D2R = Math.PI / 180, NUM = (w, s) => `${w} ${s}px Inter`;
const DUR = 30.0; window.DUR = DUR;
let LINES = {}, WORDS = [];
const SAY = { l1: 'Same person. Same cuff. Five minutes apart…', l2: '…and the readings don’t match.', l3: 'But the cuff isn’t broken. The way you sit is changing the number.', l4: 'Here’s the setup. Sit quietly for five minutes first.', l5: 'Back supported, feet flat, legs uncrossed.', l6: 'Cuff on a bare arm, resting at heart level. No talking.', l7: 'Take two readings, a minute apart.', l8: 'Small habits… a more honest number.', l9: 'Save this for your next reading.' };
const T = { a: .2, b: 2.75, tickCuff: 6.6, cross: 8.3, tickB: 9.2, s1: 10.25, clock: 11.65, s2: 13.85, back: 14.0, feet: 14.85, legs: 15.8, s3: 17.15, cuff: 17.3, heart: 18.9, talk: 19.9, s4: 21.0, r1: 21.3, r2: 22.4, whole: 23.2, end: 25.3, save: 25.5 };

// ───────── the page (units: 1080 wide)
const SEC = { open: 160, s1: 1700, s2: 3200, s3: 4700, s4: 6200, foot: 7550, h: 7900 };
const face = 0;                                              // the sitter faces +x (three-quarter, to the right)
const fwdUp = (up, side = 0) => [Math.cos(face * D2R) + side * Math.sin(face * D2R), up, Math.sin(face * D2R) - side * Math.cos(face * D2R)];
// seated, done right: back against the backrest, both feet flat, left forearm on the table (cuff at heart level), right hand on the lap
const good = (x = {}) => ({ at: [0, 0], face, look: 'a', crouch: 41, pelvisF: -3, hip: 0, side: 0, lean: -5,
  feet: [[44, 12, 0, 6], [44, -12, 0, 6]], knee: [fwdUp(.9, .12), fwdUp(.9, -.12)],
  hands: [lp([0, 0], face, 48, 15, 74.5), lp([0, 0], face, 24, -9, 57)], handDir: [fwdUp(0), fwdUp(-.4, .3)], elbow: [fwdUp(-1, .2), fwdUp(-1, -.3)], head: { pitch: 6 }, ...x });
// done wrong: slumped forward, legs crossed, the cuffed arm hanging by the side, talking
const bad = (x = {}) => ({ at: [0, 0], face, look: 'a', crouch: 39, pelvisF: 8, hip: 0, side: 0, lean: 24,
  feet: [[30, -6, 32, 10], [42, -14, 0, 4]], knee: [fwdUp(1.2, -.7), fwdUp(.8, -.1)],
  hands: [lp([0, 0], face, 2, 22, 34), lp([0, 0], face, 26, -4, 60)], handDir: [[0, -1, 0], fwdUp(-.4, .3)], elbow: [fwdUp(-.2, .6), fwdUp(-1, -.3)], head: { pitch: -4, yaw: 20 }, ...x });

function furniture(v, o = {}) {
  const ch = o.chair || PAL.part, bk = o.back || PAL.part;
  for (const [x, z] of [[-19, -19], [19, -19], [-19, 19], [19, 19]]) cyl(v, [x, 0, z], [x, 42, z], 1.6, PAL.metal);
  box(v, [-22, 42, -22], [22, 47, 22], ch);
  box(v, [-27, 47, -20], [-22, 94, 20], bk);
  for (const [x, z] of [[34, -44], [106, -44], [34, 34], [106, 34]]) cyl(v, [x, 0, z], [x, 68, z], 1.8, PAL.metal);
  box(v, [30, 68, -48], [110, 72, 38]);
}
function monitor(v, pal = PAL.part) { box(v, [70, 72, 12], [96, 84, 34], pal); }
function cuffOn(v, sk, pal = PAL.part, armDown = false) {   // the cuff around the left upper arm, and its tube to the monitor
  const A = sk.arms[0], a = lerp3(A.S, A.E, .28), b = lerp3(A.S, A.E, .78);
  cyl(v, a, b, 6.2, pal);
  const mid = lerp3(a, b, .5), m0 = [72, 78, 22];
  v.add(Math.max(v.depth(mid), v.depth(m0)) + 1, gg => { const p = v.P(mid), q = v.P([52, 70, 6]), r = v.P(m0); gg.save(); gg.strokeStyle = PAL.ink; gg.lineWidth = LW * .8; gg.beginPath(); gg.moveTo(p[0], p[1]); gg.quadraticCurveTo(q[0], q[1] + 30, r[0], r[1]); gg.stroke(); gg.restore(); });
  return mid;
}
function scene(cx, cy, s, P, o = {}) {           // draws a full set-up; returns screen points the signs need
  const v = makeView({ cx, cy, s });
  furniture(v, o); monitor(v, o.mon);
  const sk = person(v, P);
  const cuffP = cuffOn(v, sk, o.cuff);
  v.flush(g);
  return { v, sk, cuff: v.P(cuffP), head: v.P(sk.headC), mon: v.P([83, 84, 23]), heart: v.P(sk.up(6, 5, 30)), feet: [v.P(sk.legs?.[0]?.toe || lp([0, 0], face, 50, 12, 0)), v.P(lp([0, 0], face, 50, -12, 0))], backP: v.P([-22, 70, 0]) };
}
function lcd(x, y, txt, a = 1, s = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; roundRect(g, x - 70 * s, y - 34 * s, 140 * s, 52 * s, 8 * s, '#EEF1EA', LW);
  g.fillStyle = PAL.ink; g.font = NUM(700, 34 * s); g.textAlign = 'center'; g.fillText(txt, x, y + 6 * s); g.restore();
}
function clockIcon(x, y, r, min, pal) {
  g.save(); g.fillStyle = pal || '#FFFFFF'; g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8); g.lineTo(x + Math.sin(a) * r * .92, y - Math.cos(a) * r * .92); g.stroke(); }
  const a = min / 60 * 6.283; g.lineWidth = LW * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * .75, y - Math.cos(a) * r * .75); g.stroke();
  if (min > 0) { g.fillStyle = 'rgba(30,29,27,.12)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .7, -Math.PI / 2, -Math.PI / 2 + a); g.closePath(); g.fill(); }
  g.restore();
}
const pop = (t, t0) => { const u = seg(t, t0, t0 + .28); return u <= 0 ? 0 : (1 + .25 * Math.sin(u * Math.PI)) * u; };
function stamp(fn, t, t0, x, y, s) { const k = pop(t, t0); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); fn(g, 0, 0, s, 9); g.restore(); }
function speech(x, y, a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = PAL.ink; g.lineWidth = LW; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, 14 + i * 12, -.6, .6); g.stroke(); } g.restore(); }
function heartIcon(x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-18, -6, -10, -20, 0, -10); g.bezierCurveTo(10, -20, 18, -6, 0, 8); g.fillStyle = '#FFFFFF'; g.fill(); g.strokeStyle = PAL.ink; g.lineWidth = LW / s; g.stroke(); g.restore(); }
function stepNum(n, x, y) { g.save(); g.fillStyle = PAL.ink; g.font = NUM(700, 130); g.textBaseline = 'alphabetic'; g.fillText(String(n), x, y); g.restore(); }

// ───────── camera over the page
const CAMK = [[0, 540, 680, 1], [6.1, 540, 690, 1.02], [T.s1, 540, 690, 1.02], [T.s1 + .55, 540, SEC.s1 + 520, 1], [T.s2 - .2, 540, SEC.s1 + 525, 1], [T.s2 + .5, 540, SEC.s2 + 520, 1], [T.s3 - .2, 540, SEC.s2 + 525, 1], [T.s3 + .5, 540, SEC.s3 + 520, 1], [T.s4 - .2, 540, SEC.s3 + 525, 1],
  [T.s4 + .5, 540, SEC.s4 + 520, 1], [T.whole, 540, SEC.s4 + 525, 1], [T.whole + 1.1, 540, 3950, .235], [T.end, 540, 3950, .235], [T.end + 1.0, 540, SEC.foot - 80, .95], [DUR, 540, SEC.foot - 75, .96]];
function cam(t) { let k = 0; while (k + 1 < CAMK.length - 1 && t > CAMK[k + 1][0]) k++; const a = CAMK[k], b = CAMK[k + 1], u = eio(seg(t, a[0], b[0])); return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u) }; }

let LOGO = null;
function frame(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.paper; g.fillRect(0, 0, W, H);
  const c = cam(t), z = c.z * K; g.setTransform(z, 0, 0, z, W / 2 - c.x * z, H / 2 - c.y * z); setLW(2.6 * Math.pow(c.z, .55) / c.z);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // ── opening: the do/don't box, two cells
  const O = SEC.open;
  roundRect(g, 50, O + 60, 980, 900, 26, '#FFFFFF', LW); g.save(); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(540, O + 60); g.lineTo(540, O + 960); g.stroke(); g.restore();
  const A = scene(270, O + 600, 2.6, bad()); speech(A.head[0] + 34, A.head[1] - 8, 1);
  lcd(A.mon[0] + 6, A.mon[1] - 60, '141/88', seg(t, T.a + .8, T.a + 1.0));
  if (t >= T.b - .1) { const B = scene(760, O + 600, 2.6, good()); lcd(B.mon[0] + 6, B.mon[1] - 60, '128/79', seg(t, T.b + .6, T.b + .8)); }
  // the five minutes between them, on the divider
  const cl = seg(t, T.b - .3, T.b + .3); if (cl > 0) { g.save(); g.globalAlpha = cl; clockIcon(540, O + 160, 44, 5 * seg(t, T.b - .3, T.b + .6)); g.fillStyle = PAL.ink; g.font = NUM(700, 34); g.textAlign = 'center'; g.fillText('5′', 540, O + 250); g.restore(); }
  stamp((gg, x, y, s, w) => tick(gg, x, y, s, w), t, T.tickCuff, A.mon[0] + 110, A.mon[1] - 60, 26);
  stamp((gg, x, y, s, w) => cross(gg, x, y, s, w), t, T.cross, 470, O + 160, 40);
  stamp((gg, x, y, s, w) => tick(gg, x, y, s, w), t, T.tickB, 960, O + 160, 40);
  // ── step 1: sit quietly for five minutes (new: the five-minute wait, the yellow clock)
  const S1 = SEC.s1; stepNum(1, 70, S1 + 130);
  scene(560, S1 + 520, 3.0, good());
  clockIcon(860, S1 + 200, 70, 5 * seg(t, T.clock, T.clock + 1.3), t >= T.s2 ? '#FFFFFF' : PAL.neu.top);
  g.save(); g.fillStyle = PAL.ink; g.font = NUM(700, 44); g.textAlign = 'center'; g.fillText('5′', 860, S1 + 320); g.restore();
  // ── step 2: back supported, feet flat, legs uncrossed (new: the backrest, yellow)
  const S2 = SEC.s2; stepNum(2, 70, S2 + 130);
  const P2 = scene(560, S2 + 480, 3.0, good(), { back: t < T.s3 ? PAL.neu : PAL.part });
  const ab = seg(t, T.back, T.back + .4); if (ab > 0) { g.save(); g.globalAlpha = ab; arrow2(g, [[P2.backP[0] + 150, P2.backP[1] - 40], [P2.backP[0] + 40, P2.backP[1] - 10]], 26); g.restore(); }
  const af = seg(t, T.feet, T.feet + .4); if (af > 0) { g.save(); g.globalAlpha = af; for (const f of [[680, S2 + 760], [745, S2 + 795]]) arrow2(g, [[f[0], f[1] - 90], [f[0], f[1] - 20]], 22); g.restore(); }
  // legs: a small do/don't strip at the bottom of the step
  if (t >= T.legs - .1) {
    const u = seg(t, T.legs - .1, T.legs + .2); g.save(); g.globalAlpha = u;
    roundRect(g, 110, S2 + 830, 860, 150, 18, '#FFFFFF', LW); g.restore();
    const legs = (x, crossed) => { const v = makeView({ cx: x, cy: S2 + 940, s: 1.1 }); person(v, crossed ? { ...bad(), lean: 0, hands: good().hands, handDir: good().handDir, elbow: good().elbow, head: { pitch: 6 } } : good()); v.flush(g); };
    g.save(); g.beginPath(); g.rect(110, S2 + 830, 860, 150); g.clip(); g.globalAlpha = u; legs(330, true); legs(760, false); g.restore();
    stamp((gg, x, y, s, w) => cross(gg, x, y, s, w), t, T.legs + .25, 480, S2 + 905, 26); stamp((gg, x, y, s, w) => tick(gg, x, y, s, w), t, T.legs + .55, 910, S2 + 905, 26);
  }
  // ── step 3: cuff on a bare arm at heart level, no talking (new: the cuff, yellow)
  const S3 = SEC.s3; stepNum(3, 70, S3 + 130);
  const P3 = scene(560, S3 + 520, 3.0, good(), { cuff: t < T.s4 ? PAL.neu : PAL.part });
  const hl = seg(t, T.heart, T.heart + .5); if (hl > 0) { const y = (P3.cuff[1] + P3.heart[1]) / 2; g.save(); g.setLineDash([12, 10]); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(140, y); g.lineTo(lerp(140, 980, hl), y); g.stroke(); g.restore(); if (hl >= 1) { heartIcon(1010, y, 1.6); g.save(); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.arc(P3.cuff[0], P3.cuff[1], 30, 0, 7); g.stroke(); g.restore(); } }
  const tk = seg(t, T.talk, T.talk + .2); if (tk > 0) { speech(P3.head[0] + 46, P3.head[1] - 10, tk); stamp((gg, x, y, s, w) => cross(gg, x, y, s, w), t, T.talk + .15, P3.head[0] + 70, P3.head[1] - 10, 26); }
  // ── step 4: two readings, a minute apart (new: the monitor's readings, yellow)
  const S4 = SEC.s4; stepNum(4, 70, S4 + 130);
  const P4 = scene(560, S4 + 520, 3.0, good(), { mon: t >= T.s4 - .2 && t < T.end ? PAL.neu : PAL.part });
  lcd(820, S4 + 180, '1', seg(t, T.r1, T.r1 + .2), 1.1); lcd(980, S4 + 180, '2', seg(t, T.r2, T.r2 + .2), 1.1);
  const mn = seg(t, T.r1 + .3, T.r2); if (mn > 0) { g.save(); g.globalAlpha = Math.min(1, mn * 3); clockIcon(900, S4 + 280, 34, 1 * mn); g.fillStyle = PAL.ink; g.font = NUM(700, 30); g.textAlign = 'center'; g.fillText('1′', 900, S4 + 345); g.restore(); }
  roundRect(g, 110, S4 + 830, 240, 110, 16, '#FFFFFF', LW); g.save(); g.fillStyle = PAL.ink; g.font = NUM(600, 40); g.fillText('2×', 140, S4 + 900); g.restore(); lcd(270, S4 + 888, '•••', 1, .8);
  // ── footer: the LynxFlow wordmark, a rule, and the one last yellow part (save)
  const F_ = SEC.foot; g.save(); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(80, F_); g.lineTo(1000, F_); g.stroke(); g.restore();
  if (LOGO) { const w = 520, h = w * LOGO.height / LOGO.width; g.drawImage(LOGO, 80, F_ + 70, w, h); }
  const sv = t >= T.save; g.save(); g.translate(880, F_ + 110); g.fillStyle = sv ? PAL.neu.top : '#FFFFFF'; g.strokeStyle = PAL.ink; g.lineWidth = LW * 1.4;
  g.beginPath(); g.moveTo(-40, -70); g.lineTo(40, -70); g.lineTo(40, 80); g.lineTo(0, 45); g.lineTo(-40, 80); g.closePath(); g.fill(); g.stroke(); g.restore();
  // ── subtitles
  g.setTransform(1, 0, 0, 1, 0, 0); subtitle(t);
}

function subtitle(t) {
  const ids = Object.keys(LINES); const id = ids.find((k, i) => t >= LINES[k].t - .05 && t < Math.max(LINES[k].t + LINES[k].d + .5, LINES[k].t + 1.8) && !(ids[i + 1] && t >= LINES[ids[i + 1]].t - .05)); if (!id) return;
  const L = LINES[id], a = Math.min(1, (t - L.t + .05) / .15);
  g.save(); g.font = NUM(500, 44 * K); const words = SAY[id].split(' '), out = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width > 880 * K && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur);
  const lh = 56 * K, base = 1640 * K, top = base - (out.length - 1) * lh - 44 * K, bw = Math.max(...out.map(l => g.measureText(l).width));
  g.globalAlpha = a * .92; g.fillStyle = PAL.paper; g.filter = `blur(${8 * K}px)`; g.fillRect(50 * K, top - 16 * K, bw + 90 * K, base - top + 40 * K); g.filter = 'none';
  g.globalAlpha = a; g.fillStyle = PAL.neu.top; g.fillRect(70 * K, top - 4 * K, 8 * K, base - top + 16 * K);
  g.fillStyle = 'rgba(30,29,27,.86)'; out.forEach((l, i) => g.fillText(l, 96 * K, base - (out.length - 1 - i) * lh)); g.restore();
}

await Promise.all([fetch('vo/timing.json').then(r => r.json()).then(j => { LINES = j; }), fetch('vo/words.json').then(r => r.json()).then(j => { WORDS = j; }),
  new Promise(r => { const im = new Image(); im.onload = () => { LOGO = im; r(); }; im.onerror = r; im.src = 'img/lynxflow-wordmark.png'; }),
  document.fonts.load(NUM(700, 40)), document.fonts.load(NUM(500, 40)), document.fonts.load(NUM(600, 40))]);
window.render = frame;
const EV = [{ t: .15, type: 'vo' }];
for (const [k, v] of Object.entries(T)) EV.push({ t: v, type: k });
window.EV = EV.sort((a, b) => a.t - b.t);
window.TEXTS = t => [];
frame(+(new URLSearchParams(location.search).get('t') || 0));
window.READY = true;

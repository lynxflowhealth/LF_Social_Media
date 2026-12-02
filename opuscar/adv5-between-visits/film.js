// "Don't save everything for your next appointment" (LynxFlow midday advocacy 5), style Instruction Manual Art, vertical 1080x1920,
// built from opuscar/eve6-cuff-setup: one printed page, true isometric, yellow = the one new thing in each step, red ✗ / blue ✓ only.
import { PAL, makeView, setLW, LW, box, cyl, blob, poly3, dashed3, planeArrow, arrow2, cross, tick, roundRect, add3, sub3, mul3, lerp3 } from './iso.js';
import { person } from './rig.js';
import { lp } from './poses.js';

const W = innerWidth, H = innerHeight, K = W / 1080;
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, u) => a + (b - a) * u;
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, eo = u => 1 - Math.pow(1 - u, 3);
const D2R = Math.PI / 180, NUM = (w, s) => `${w} ${s}px Inter`;
const DUR = 28.0; window.DUR = DUR;
let LINES = {}, WORDS = [];
const SAY = { l1: 'Don\u2019t save everything for your next appointment.', l2: 'Most clinics have a patient portal.', l3: 'Use it: send a message when something changes, instead of waiting months.', l4: 'And if you\u2019re on blood pressure medication, keep a one-page summary: your blood pressure and pulse trend, morning and evening, week by week.', l5: 'It turns \u201cI think it\u2019s fine\u201d into a clear picture.', l6: 'Between visits counts.', l7: 'Don\u2019t save everything for your next appointment.' };
const T = { cross: 1.4, portal: 3.9, tickR: 4.45, s1: 5.3, send: 6.15, months: 8.4, s2: 9.8, summary: 11.95, ampm: 15.3, s3: 17.75, fine: 18.75, clear: 20.2, whole: 21.9, end: 23.7 };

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

// ───────── Saturday's page: the do/don't box (wait 6 months ✗ / message now ✓), then three steps and the footer
const SEC5 = { open: 160, s1: 1700, s2: 3200, s3: 4700, foot: 6350 };
const phoneHand = (x = {}) => good({ hands: [lp([0, 0], face, 48, 15, 74.5), lp([0, 0], face, 30, -6, 96)], handDir: [fwdUp(0), [0, 1, 0]], elbow: [fwdUp(-1, .2), fwdUp(-1, -.6)], head: { pitch: 26 }, ...x });
const waiting = (x = {}) => good({ hands: [lp([0, 0], face, 22, 9, 57), lp([0, 0], face, 22, -9, 57)], handDir: [fwdUp(-.4, -.3), fwdUp(-.4, .3)], elbow: [fwdUp(-1, .3), fwdUp(-1, -.3)], head: { pitch: -8 }, lean: -8, ...x });
function scene5(cx, cy, s, P, o = {}) {
  const v = makeView({ cx, cy, s });
  furniture(v, o); if (o.mon !== false) monitor(v, o.monPal);
  const sk = person(v, P);
  if (o.phone) { const A = sk.arms[1]; box(v, add3(A.palm, [-3, -1, -5]), add3(A.palm, [3, 15, 5]), o.phone); }
  v.flush(g);
  return { v, sk, head: v.P(sk.headC), hand: o.phone ? v.P(sk.arms[1].palm) : null };
}
function clinic(x, y, s, pal) {   // a flat clinic: a house shape with a cross
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = LW / s; g.strokeStyle = PAL.ink;
  g.fillStyle = pal || '#FFFFFF'; g.beginPath(); g.moveTo(-60, -10); g.lineTo(0, -60); g.lineTo(60, -10); g.lineTo(60, 60); g.lineTo(-60, 60); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = PAL.ink; g.fillRect(-7, -2, 14, 40); g.fillRect(-20, 11, 40, 14); g.restore();
}
function envelope(x, y, s, pal) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = pal || '#FFFFFF'; g.strokeStyle = PAL.ink; g.lineWidth = LW / s; g.fillRect(-34, -22, 68, 44); g.strokeRect(-34, -22, 68, 44); g.beginPath(); g.moveTo(-34, -22); g.lineTo(0, 4); g.lineTo(34, -22); g.stroke(); g.restore(); }
function calendar(x, y, s, big) { g.save(); g.translate(x, y); g.scale(s, s); roundRect(g, -70, -70, 140, 150, 10, '#FFFFFF', LW / s); g.fillStyle = PAL.ink; g.fillRect(-70, -70, 140, 30); g.font = NUM(800, 70); g.textAlign = 'center'; g.fillText(big, 0, 50); g.restore(); }
function sheet(x, y, w, h, t, t0, pal) {   // the one-page summary: BP and pulse, AM and PM, weeks 1–4 (example)
  const u = pop(t, t0); if (u <= 0) return; g.save(); g.translate(x + w / 2, y + h / 2); g.scale(u, u); g.translate(-w / 2, -h / 2);
  roundRect(g, 0, 0, w, h, 14, pal || '#FFFFFF', LW); g.fillStyle = PAL.ink; g.fillRect(24, 24, w * .5, 10); g.fillRect(24, 42, w * .3, 6);
  const plot = (y0, col, pts, dash) => { g.save(); g.strokeStyle = col; g.lineWidth = LW * 1.4; if (dash) g.setLineDash([10, 8]); g.beginPath(); pts.forEach((v, i) => { const px = 40 + i * (w - 80) / (pts.length - 1), py = y0 - v; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.restore(); };
  const drawn = seg(t, t0 + .3, t0 + 1.6);
  g.save(); g.beginPath(); g.rect(0, 0, 40 + (w - 80) * drawn + 20, h); g.clip();
  plot(h * .46, PAL.ink, [62, 58, 66, 55, 52, 50, 48, 46], false); plot(h * .46, PAL.grey3, [40, 38, 44, 36, 33, 32, 30, 29], true);
  plot(h * .86, PAL.ink, [44, 46, 40, 42, 38, 40, 36, 37], false); plot(h * .86, PAL.grey3, [30, 32, 28, 29, 27, 28, 25, 26], true);
  g.restore();
  g.fillStyle = PAL.ink; g.font = NUM(600, 24); ['1', '2', '3', '4'].forEach((n, i) => g.fillText(n, 40 + (i * 2 + .5) * (w - 80) / 7 - 6, h - 12));
  g.restore();
}
const CAM5 = [[0, 540, 680, 1], [T.s1 - .2, 540, 690, 1.02], [T.s1 + .5, 540, SEC5.s1 + 520, 1], [T.s2 - .2, 540, SEC5.s1 + 525, 1], [T.s2 + .5, 540, SEC5.s2 + 520, 1],
  [T.s3 - .2, 540, SEC5.s2 + 525, 1], [T.s3 + .5, 540, SEC5.s3 + 520, 1], [T.whole, 540, SEC5.s3 + 525, 1], [T.whole + 1.0, 540, 3330, .255], [T.end, 540, 3330, .255], [T.end + 1.0, 540, SEC5.foot - 90, .95], [DUR, 540, SEC5.foot - 85, .96]];
function cam5(t) { let k = 0; while (k + 1 < CAM5.length - 1 && t > CAM5[k + 1][0]) k++; const a = CAM5[k], b = CAM5[k + 1], u = eio(seg(t, a[0], b[0])); return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u) }; }

let LOGO = null;
function frame(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.paper; g.fillRect(0, 0, W, H);
  const c = cam5(t), z = c.z * K; g.setTransform(z, 0, 0, z, W / 2 - c.x * z, H / 2 - c.y * z); setLW(2.6 * Math.pow(c.z, .55) / c.z);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // ── opening: two cells. Left: waiting for the appointment (6 months on the calendar) ✗. Right: a message through the portal now ✓
  const O = SEC5.open;
  roundRect(g, 50, O + 60, 980, 900, 26, '#FFFFFF', LW); g.save(); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(540, O + 60); g.lineTo(540, O + 960); g.stroke(); g.restore();
  scene5(270, O + 640, 2.4, waiting(), { mon: false });
  calendar(170, O + 240, 1.0, '6'); g.save(); g.fillStyle = PAL.ink; g.font = NUM(700, 34); g.fillText('mo', 250, O + 300); g.restore();
  for (const [x, y, s] of [[330, O + 210, 1], [400, O + 260, .8], [450, O + 200, .7]]) { g.save(); g.fillStyle = PAL.grey2; g.font = NUM(800, 60 * s); g.fillText('?', x, y); g.restore(); }
  if (t >= T.portal - .3) {
    const B = scene5(760, O + 640, 2.4, phoneHand(), { mon: false, phone: t < T.s1 ? PAL.neu : PAL.part });
    clinic(930, O + 230, .75);
    const u = seg(t, T.portal, T.portal + .8); if (u > 0 && B.hand) { g.save(); g.setLineDash([10, 9]); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(B.hand[0], B.hand[1] - 20); g.lineTo(lerp(B.hand[0], 900, u), lerp(B.hand[1] - 20, O + 260, u)); g.stroke(); g.restore(); envelope(lerp(B.hand[0], 880, u), lerp(B.hand[1] - 40, O + 280, u), .7, PAL.neu.top); }
  }
  stamp((gg, x, y, s, w) => cross(gg, x, y, s, w), t, T.cross, 470, O + 140, 40);
  stamp((gg, x, y, s, w) => tick(gg, x, y, s, w), t, T.tickR, 610, O + 140, 40);
  // ── step 1: when something changes, send a message (new: the phone, yellow)
  const S1 = SEC5.s1; stepNum(1, 70, S1 + 130);
  const P1 = scene5(520, S1 + 520, 3.0, phoneHand(), { mon: false, phone: t < T.s2 ? PAL.neu : PAL.part });
  clinic(900, S1 + 220, 1.0);
  const m1 = seg(t, T.send, T.send + 1.0); if (m1 > 0 && P1.hand) { g.save(); g.setLineDash([12, 10]); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(P1.hand[0], P1.hand[1] - 30); g.quadraticCurveTo(820, S1 + 120, lerp(P1.hand[0], 880, m1), lerp(P1.hand[1] - 30, S1 + 250, m1)); g.stroke(); g.restore(); envelope(lerp(P1.hand[0], 860, m1), lerp(P1.hand[1] - 60, S1 + 260, m1), 1, '#FFFFFF'); }
  const cl = seg(t, T.months, T.months + .3); if (cl > 0) { g.save(); g.globalAlpha = cl; calendar(860, S1 + 820, .8, '6'); g.restore(); stamp((gg, x, y, s, w) => cross(gg, x, y, s, w), t, T.months + .25, 860, S1 + 830, 34); }
  // ── step 2: on BP medication, a one-page summary (new: the sheet, yellow): BP and pulse, AM solid / PM dashed, weeks 1–4
  const S2 = SEC5.s2; stepNum(2, 70, S2 + 130);
  scene5(400, S2 + 560, 2.6, good({ hands: [lp([0, 0], face, 46, 14, 74.5), lp([0, 0], face, 46, -14, 74.5)], handDir: [fwdUp(0), fwdUp(0)], elbow: [fwdUp(-1, .3), fwdUp(-1, -.3)], head: { pitch: 30 } }), { mon: true });
  sheet(600, S2 + 150, 400, 520, t, T.summary, t < T.s3 ? PAL.neu.top : '#FFFFFF');
  for (const [lab, y, tk] of [['AM', S2 + 720, T.ampm], ['PM', S2 + 770, T.ampm + .4]]) { const u = seg(t, tk, tk + .2); if (u <= 0) continue; g.save(); g.globalAlpha = u; g.strokeStyle = PAL.ink; g.lineWidth = LW * 1.4; if (lab === 'PM') g.setLineDash([10, 8]); g.beginPath(); g.moveTo(620, y); g.lineTo(700, y); g.stroke(); g.setLineDash([]); g.fillStyle = PAL.ink; g.font = NUM(700, 34); g.fillText(lab, 716, y + 12); g.restore(); }
  // ── step 3: "I think it's fine" (a cloud, ✗) → a clear picture (the sheet, ✓)
  const S3 = SEC5.s3; stepNum(3, 70, S3 + 130);
  roundRect(g, 110, S3 + 220, 860, 560, 22, '#FFFFFF', LW); g.save(); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(540, S3 + 220); g.lineTo(540, S3 + 780); g.stroke(); g.restore();
  const fu = seg(t, T.fine - .2, T.fine + .2); if (fu > 0) { g.save(); g.globalAlpha = fu; g.fillStyle = '#FBF9F4'; g.strokeStyle = PAL.ink; g.lineWidth = LW; const C8 = [...Array(8)].map((_, i) => [325 + Math.cos(i / 8 * 6.283) * 100, S3 + 480 + Math.sin(i / 8 * 6.283) * 60]); for (const [x, y] of C8) { g.beginPath(); g.arc(x, y, 50, 0, 6.283); g.stroke(); } g.beginPath(); g.ellipse(325, S3 + 480, 110, 70, 0, 0, 6.283); for (const [x, y] of C8) { g.moveTo(x + 50 - LW, y); g.arc(x, y, 50 - LW, 0, 6.283); } g.fill('nonzero'); g.fillStyle = PAL.grey2; g.font = NUM(800, 90); g.textAlign = 'center'; g.fillText('?', 325, S3 + 510); g.restore(); }
  sheet(620, S3 + 300, 280, 380, t, T.clear - .2, '#FFFFFF');
  stamp((gg, x, y, s, w) => cross(gg, x, y, s, w), t, T.fine + .5, 470, S3 + 280, 30);
  stamp((gg, x, y, s, w) => tick(gg, x, y, s, w), t, T.clear + .3, 920, S3 + 280, 30);
  // ── footer: the wordmark, a rule, and the last yellow part (the summary sheet, small)
  const F_ = SEC5.foot; g.save(); g.strokeStyle = PAL.ink; g.lineWidth = LW; g.beginPath(); g.moveTo(80, F_); g.lineTo(1000, F_); g.stroke(); g.restore();
  if (LOGO) { const w = 520, h = w * LOGO.height / LOGO.width; g.drawImage(LOGO, 80, F_ + 70, w, h); }
  sheet(800, F_ + 30, 170, 230, t, 0, t >= T.end + .6 ? PAL.neu.top : '#FFFFFF');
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

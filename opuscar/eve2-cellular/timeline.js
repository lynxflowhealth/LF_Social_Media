// Direction of "How your reading travels" (LynxFlow evening lesson 2): growth phases, camera, printed furniture and
// callouts, subtitles and sound cues. Film time = story time (no WARP). Picture timed to vo/timing.json (Roxie, v4).
import { clamp, lerp, seg, ss, eio, eo, back, monotone, hash } from '/core/lib.js';

const DUR = 28.8;
// voice line spans (film time) and the words shown in the subtitle
const VO = { l1: [0.15, 2.2], l2: [2.79, 1.86], l3: [5.29, 1.8], l4: [7.79, 0.54], l5: [9.11, 3.42], l6: [13.23, 3.66], l7: [17.55, 5.26], l8: [23.33, 0.9], l9: [24.71, 1.38] };
const SUB = {
  l1: 'This blood pressure cuff has no Wi-Fi…', l2: '…and it never pairs with a phone.', l3: 'But your reading still lands in the web app.',
  l4: 'Here’s the route.', l5: 'A cellular chip, like the one in your phone, is built into the device.',
  l6: 'Take a reading, and it rides the mobile network to a secure cloud server.',
  l7: 'From there, it appears in the LynxFlow web app, for you, and anyone you choose to share it with.',
  l8: 'Nothing to set up.', l9: 'Comment if you want to see one.',
};
const T = { wifi: 1.95, phone: 4.3, rise: 4.9, go: 8.0, chip: 9.7, tower: 13.6, cloud: 16.4, web: 19.3, you: 20.1, fam: 21.0, care: 21.6, wide: 22.9 };

// ------------------------------------------------------------------ growth
const PHASES = [
  { path: 'N', a: 'WT', b: 'ET', t0: 5.3, t1: 6.9 },
  { path: 'R', a: 'CUFF', b: 'WEB', keys: [[T.go, 'CUFF'], [T.chip, 'CHIP'], [T.tower, 'TOWER'], [T.cloud, 'CLOUD'], [T.web, 'WEB']] },
  { path: 'Y', a: 'WEB', b: 'YOU', t0: T.you, t1: T.you + .7 },
  { path: 'F', a: 'WEB', b: 'FAM', t0: T.fam, t1: T.fam + .7 },
  { path: 'C', a: 'WEB', b: 'CARE', t0: T.care, t1: T.care + .7 },
];

// ------------------------------------------------------------------ camera
const tipY = monotone([[T.go, 0], [T.chip, 120], [T.tower, 340], [T.cloud, 580], [T.web, 800]]);
const A0 = { x: 0, y: -150, z: 1.1, tilt: 18, head: -6, ap: 8 }, A1 = { x: 0, y: -125, z: 1.16, tilt: 22, head: 4, ap: 10 };
const B = { x: 0, y: 380, z: .56, tilt: 14, head: 0, ap: 4 };
const ride = t => ({ x: 55, y: tipY(clamp(t, T.go, T.web)) + 120, z: .9, tilt: 24, head: -3 + 2 * Math.sin(t * .35), ap: 12 });
const D0 = { x: 0, y: 870, z: .9, tilt: 14, head: 0, ap: 6 }, D1 = { x: 0, y: 880, z: .95, tilt: 12, head: 0, ap: 5 };
const E0 = { x: 15, y: 515, z: .57, tilt: 6, head: 0, ap: 1 }, E1 = { x: 15, y: 518, z: .58, tilt: 3, head: 0, ap: 0 };
const EC = { x: -10, y: -440, z: 1.1, tilt: 10, head: 0, ap: 3 };          // end card: the cartouche with the wordmark
const mix = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), tilt: lerp(a.tilt, b.tilt, u), head: lerp(a.head, b.head, u), ap: lerp(a.ap, b.ap, u) });
function camera(t) {
  if (t < T.rise) return mix(A0, A1, seg(t, 0, T.rise));
  if (t < 7.3) return mix(A1, B, eio(seg(t, T.rise, 7.3)));
  if (t < 8.2) return mix(B, ride(t), eio(seg(t, 7.3, 8.2)));
  if (t < 19.6) return ride(t);
  if (t < 20.4) return mix(ride(19.6), D0, eio(seg(t, 19.6, 20.4)));
  if (t < T.wide) return mix(D0, D1, seg(t, 20.4, T.wide));
  if (t < 24.1) return mix(D1, E0, eio(seg(t, T.wide, 24.1)));
  if (t < 26.3) return mix(E0, E1, seg(t, 24.1, 26.3));
  return mix(E1, EC, eio(seg(t, 26.3, 27.3)));
}

// ------------------------------------------------------------------ printed sheet
const SHEET = [-420, -620, 420, 1060];
const ACC = '#F2683A', GREY = '#a19c92';
let LOGO = null;
const ready = new Promise(res => { const im = new Image(); im.onload = () => { LOGO = im; res(); }; im.onerror = () => res(); im.src = 'img/lynxflow-wordmark.png'; });
const BANDS = [['AT HOME', -205, 205], ['MOBILE NETWORK', 250, 430], ['THE CLOUD', 490, 680], ['ON THE WEB', 720, 990]];
const GHOST = [['WIFI', -160, -110, 'Wi-Fi router'], ['PHONE', 160, -110, 'Phone app']];

function furniture(c, t, view, k) {
  const { F, INK, MUTED, regW } = k;
  c.save(); c.textBaseline = 'alphabetic';
  // cartouche (the film's title, printed at the top of the sheet) with the LynxFlow wordmark
  c.fillStyle = INK; c.fillRect(-250, -585, 60, 7);
  c.font = F(800, 38); c.textAlign = 'left'; c.fillText('How your reading travels', -250, -538); regW('title', 'How your reading travels', -250, -572, 230, -530);
  if (LOGO) { const w = 230, h = w * LOGO.height / LOGO.width; c.drawImage(LOGO, -250, -515, w, h); }
  c.font = F(500, 17); c.fillStyle = MUTED; c.fillText('Cellular-connected devices · explanatory diagram', -250, -460);
  // domains, printed as faint bands with small caps at the left
  for (const [name, y0, y1] of BANDS) {
    c.strokeStyle = 'rgba(27,28,30,.16)'; c.lineWidth = 2; c.setLineDash([6, 7]); c.strokeRect(-395, y0, 790, y1 - y0); c.setLineDash([]);
    c.font = F(700, 15); c.fillStyle = 'rgba(74,71,64,.75)'; c.textAlign = 'left'; c.fillText(name.split('').join(' '), -385, y0 + 22);
  }
  // what the cuff does not need: a Wi-Fi router and a phone app, printed in grey with dotted links
  for (const [id, x, y, name] of GHOST) {
    c.fillStyle = GREY; for (let i = 0; i <= 14; i++) { const f = i / 14; c.beginPath(); c.arc(lerp(x, 0, f), lerp(y, 0, f), 2, 0, 7); c.fill(); }
    c.beginPath(); c.arc(x, y, 9, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4.6; c.strokeStyle = GREY; c.stroke();
    c.font = F(600, 19); c.fillStyle = '#8a857b'; c.textAlign = 'center'; c.fillText(name, x, y - 22); regW('g-' + id, name, x - 60, y - 40, x + 60, y - 18);
  }
  // the cuff: printed terminus (the reading starts here) with its label, from the first frame
  c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.textAlign = 'left'; c.font = F(700, 30); c.fillStyle = INK; c.lineJoin = 'round'; c.strokeStyle = 'rgba(242,238,229,.92)'; c.lineWidth = 5;
  c.strokeText('Your BP cuff', 26, 10); c.fillText('Your BP cuff', 26, 10);
  c.font = F(500, 17); c.fillStyle = '#4a4740'; c.strokeText('takes the reading', 26, 32); c.fillText('takes the reading', 26, 32);
  regW('cuff', 'Your BP cuff takes the reading', 26, -14, 210, 36);
  // the destination, printed ahead of the route (dashed ring, grey) until the line reaches it
  const g = seg(t, 6.0, 6.4) * (1 - seg(t, T.web - .1, T.web + .15));
  if (g > 0) {
    c.globalAlpha = g; c.setLineDash([7, 6]); c.lineWidth = 4; c.strokeStyle = MUTED; c.beginPath(); c.arc(0, 800, 17, 0, 7); c.stroke(); c.setLineDash([]);
    c.font = F(700, 30); c.fillStyle = MUTED; c.fillText('LynxFlow web app', 28, 810); regW('dest', 'LynxFlow web app', 28, 784, 300, 816, g);
    // a dotted question between the cuff and the web app, while the route is unknown
    const q = seg(t, 6.2, 6.6) * (1 - seg(t, T.go, T.go + .3));
    if (q > 0) { c.globalAlpha = g * q; c.fillStyle = MUTED; for (let y = 40; y < 770; y += 14) { c.beginPath(); c.arc(0, y, 2, 0, 7); c.fill(); } c.font = F(800, 64); c.textAlign = 'center'; c.strokeText('?', -70, 430); c.fillText('?', -70, 430); }
    c.globalAlpha = 1;
  }
  c.restore();
}

// ------------------------------------------------------------------ printed callouts and stamps
function wipeText(c, F, txt, x, y, size, t0, t, color, weight = 800) {
  const u = eo(seg(t, t0, t0 + .45)); if (u <= 0) return 0;
  c.save(); c.font = F(weight, size); const w = c.measureText(txt).width;
  c.beginPath(); c.rect(x - 4, y - size, (w + 8) * u, size * 1.35); c.clip(); c.fillStyle = color; c.textAlign = 'left'; c.fillText(txt, x, y); c.restore();
  return w;
}
function stamp(c, F, x, y, t0, t, k) {   // an ink cross lands on a grey stop, with "not needed" beside it
  const u = seg(t, t0, t0 + .22); if (u <= 0) return;
  const s = lerp(1.8, 1, eo(u)); c.save(); c.globalAlpha = clamp(u * 3); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = ACC; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-17, -17); c.lineTo(17, 17); c.moveTo(17, -17); c.lineTo(-17, 17); c.stroke();
  c.restore();
  const v = seg(t, t0 + .15, t0 + .5); if (v <= 0) return;
  c.save(); c.globalAlpha = v; c.font = F(700, 17); c.fillStyle = ACC; c.textAlign = 'center'; c.fillText('NOT NEEDED', x, y + 40); c.restore();
  k.regW('nn' + x, 'NOT NEEDED', x - 55, y + 26, x + 55, y + 44, v);
}
function annotations(c, t, view, k) {
  const { F, INK } = k;
  c.save(); c.textBaseline = 'alphabetic';
  // the text hook: a printed callout above the cuff
  const bar = eo(seg(t, .25, .6));
  if (bar > 0) { c.fillStyle = ACC; c.fillRect(-250, -395, 10, 140 * bar); }
  const w1 = wipeText(c, F, 'No Wi-Fi.', -226, -340, 54, .45, t, INK), w2 = wipeText(c, F, 'No phone.', -226, -276, 54, T.phone - .55, t, INK);
  if (w1) k.regW('hook1', 'No Wi-Fi.', -226, -384, -226 + w1, -330, seg(t, .45, .9));
  if (w2) k.regW('hook2', 'No phone.', -226, -320, -226 + w2, -266, seg(t, T.phone - .55, T.phone - .1));
  stamp(c, F, -160, -110, T.wifi, t, k); stamp(c, F, 160, -110, T.phone, t, k);
  // small printed notes as the reading passes
  const n1 = wipeText(c, F, 'inside the cuff', -205, 128, 20, 11.2, t, '#4a4740', 600);
  if (n1) k.regW('n1', 'inside the cuff', -205, 110, -205 + n1, 134, seg(t, 11.2, 11.6));
  c.restore();
}

// ------------------------------------------------------------------ the reading in motion: white capsules on finished track
function trains(c, t, { PATHS, train }) {
  const R = PATHS['R'], N = PATHS['N'];
  if (t > T.web + .4) for (let k = 0; k < 3; k++) { const ph = ((t - T.web - .4) * 190 + k * R.total / 3) % R.total; if (ph > 30 && ph < R.total - 30) train(c, R, ph, ACC, seg(t, T.web + .4, T.web + .8), 1.1); }
  if (t > 7.0) for (let k = 0; k < 2; k++) { const ph = ((t - 7) * 150 + k * N.total / 2) % N.total; if (ph > 30 && ph < N.total - 30) train(c, N, ph, '#24346E', seg(t, 7.0, 7.4), 1); }
}

// ------------------------------------------------------------------ subtitles (pixel space): the spoken line on a soft plate above the platform UI
function subtitle(c, t, { W, H, F }) {
  const id = Object.keys(VO).find(k => t >= VO[k][0] - .05 && t < VO[k][0] + VO[k][1] + .25); if (!id) return;
  const [t0, d] = VO[id], a = Math.min(1, (t - t0 + .05) / .12, (t0 + d + .25 - t) / .12);
  const K = W / 1080, size = Math.round(46 * K), lh = Math.round(58 * K), maxW = 900 * K;
  c.font = F(600, size); const words = SUB[id].split(' '), L = []; let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > maxW && cur) { L.push(cur); cur = w; } else cur = n; } L.push(cur);
  const base = Math.round(1590 * K), bw = Math.max(...L.map(l => c.measureText(l).width)) + 56 * K, y0 = base - (L.length - 1) * lh - size - 14 * K, y1 = base + 22 * K;
  c.save(); c.globalAlpha = a * .8; c.fillStyle = '#1b1c1e'; c.beginPath(); c.roundRect((W - bw) / 2, y0, bw, y1 - y0, 16 * K); c.fill();
  c.globalAlpha = a; c.fillStyle = '#f2eee5'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  L.forEach((l, i) => c.fillText(l, W / 2, base - (L.length - 1 - i) * lh)); c.restore();
}

const CUES = [
  { t: .45, type: 'print' }, { t: T.wifi, type: 'stamp' }, { t: T.phone - .55, type: 'print' }, { t: T.phone, type: 'stamp' },
  { t: T.rise, type: 'rise' }, { t: 6.1, type: 'ghost' }, { t: T.go, type: 'go' }, { t: 11.2, type: 'note' },
  { t: T.web, type: 'arrive' }, { t: T.wide, type: 'wide' }, { t: 26.3, type: 'end' },
];
for (const [id, [t0]] of Object.entries(VO)) CUES.push({ t: t0, type: 'vo', id });

export const DATA = {
  DUR, SHEET, PHASES, camera, furniture, annotations, trains, subtitle, ready, cues: CUES,
  noRoundel: ['N', 'R', 'Y', 'F', 'C'], drops: { TOWER: true, WEB: true },
  labelOnly: t => ['CHIP', 'TOWER', 'CLOUD', 'WEB', 'YOU', 'FAM', 'CARE'],
  forceLabel: () => 1, hubLabelScale: () => 1,
  LABEL_PREF: { CHIP: 'e', TOWER: 'ne', CLOUD: 'e', WEB: 'ne', YOU: 's', FAM: 's', CARE: 's' },
};

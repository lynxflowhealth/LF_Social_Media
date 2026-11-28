// "What your blood pressure numbers mean" (LynxFlow evening lesson 1): the whole film as data.
// One tall board (world units: slate x 0…1600, y 0…2250), camera keys for a 1080-wide frame (s = px per unit).
// Write → wipe → rewrite in place: the pupil's yellow question marks beside 120 and 80 are wiped and the answers
// (push / rest) written in the same spot. Orange chalk is kept for the one thing the lesson tracks: the heartbeat.
import { clamp, lerp, eio } from '/core/lib.js';
import { Stroke, catmull } from './chalk.js';
import { writeLatin, latinWidth } from './hand.js';

// voice (ElevenLabs v4 "Mark", vo/take1_edit.wav placed at 0.15 s): film-time line spans from vo/timing.json
export const VO = { l1: [0.15, 1.22], l2: [2.05, 1.36], l3: [4.07, 2.34], l4: [7.21, 1.04], l5: [8.99, 3.86], l6: [13.63, 2.94], l7: [17.45, 2.42], l8: [20.55, 2.64], l9: [24.05, 2.36] };
export const SAY = {
  l1: 'One twenty over eighty.', l2: 'You’ve heard it a hundred times.', l3: 'But most people can’t say what either number means.',
  l4: 'Here’s the short version.', l5: 'The top number is the push: the pressure in your arteries while your heart beats.',
  l6: 'The bottom number is the rest: the pressure between beats.', l7: 'Under 120 over 80 is the normal range.',
  l8: 'Both numbers matter, and one reading is just a snapshot.', l9: 'Follow for a new health basic every evening.',
};
const at = (id, f) => VO[id][0] + VO[id][1] * f;            // a moment inside a spoken line (f = share of the line)
const end = id => VO[id][0] + VO[id][1];

export function build() {
  const S = [], TX = [], EV = [], SUBS = [];
  const add = (arr, phase = 'pre') => { arr.forEach(s => { s.layer = 'FL'; s.phase = phase; S.push(s); }); return arr; };
  const text = (id, txt, strokes, t1 = 1e9, pad = 8) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of strokes) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    TX.push({ id, text: txt, layer: 'FL', box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad], t0: strokes[0].t0, t1 });
  };
  const line = (pts, o, t0, dur) => { const s = new Stroke(o.smooth ? catmull(pts, 10) : pts, { kind: 'write', taper: .2, taperLen: .2, land: .6, skip: .14, endSpecks: true, specks: .6, ...o }); s.t0 = t0; s.t1 = t0 + dur; return s; };
  const centred = (txt, cx, by, cap, t, o = {}) => writeLatin(txt, cx - latinWidth(txt, cap, o.font) / 2, by, cap, t, o);
  const T = {};

  // ───────── already on the board when the film starts (drawn whole, silent): tonight's topic, top centre
  const title = add(centred('blood pressure', 800, 240, 62, -3, { seed: 3, lspeed: 4000 }));
  title.forEach(s => { s.t0 = -3; s.t1 = -2.9; });
  text('title', 'blood pressure', title);

  // ───────── l1 · 120 / 80 written as it is said
  const N1 = add(centred('120', 500, 620, 175, VO.l1[0] + .02, { seed: 11, lspeed: 34 }));
  const bar = add([line([[250, 720], [760, 714]], { w: 11, color: 'white' }, N1.end + .02, .16)]);
  const N2 = add(centred('80', 500, 980, 175, bar[0].t1 + .03, { seed: 12, lspeed: 34 }));
  text('n120', '120', N1); text('n80', '80', N2);
  T.nums = N2.end;

  // ───────── l2 · "heard it a hundred times": the pupil's tally in yellow, top right
  let t = at('l2', .12);
  const tally = [];
  for (let g = 0; g < 3; g++) {
    const x0 = 1105 + g * 95;
    for (let k = 0; k < 4; k++) { tally.push(line([[x0 + k * 15, 300], [x0 + k * 15 + 3, 365]], { w: 7, color: 'kid', wob: 1.5 }, t, .07)); t += .085; }
    tally.push(line([[x0 - 10, 352], [x0 + 64, 308]], { w: 7, color: 'kid', wob: 1.5 }, t, .09)); t += .14;
  }
  add(tally);

  // ───────── l3 · "can't say what either number means": a yellow ? beside each number (the pupil's hand)
  const q1 = add(writeLatin('?', 930, 620, 170, at('l3', .38), { hand: 'child', font: 'child', seed: 21, lspeed: 30 }));
  const q2 = add(writeLatin('?', 935, 980, 170, at('l3', .68), { hand: 'child', font: 'child', seed: 22, lspeed: 30 }));
  text('q1', '?', q1, 7.4); text('q2', '?', q2, 7.4);

  // ───────── l4 · "here's the short version": one wipe takes both question marks
  T.wipe0 = VO.l4[0] + .1; T.wipe1 = T.wipe0 + .7;
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 250, path: catmull([[985, 430], [1000, 620], [975, 820], [995, 1010], [990, 1050]], 12) };
  [q1, q2].forEach(a => a.forEach(s => s.wiped = true));
  EV.push({ t: T.wipe0, type: 'wipe', d: .7 });

  // ───────── l5 · top = the push, while your heart beats (rewritten where the ? was)
  const push = add(writeLatin('push', 850, 600, 100, at('l5', .3), { seed: 31, lspeed: 40 }), 'post');
  const push2 = add(writeLatin('while it beats', 855, 670, 40, push.end + .1, { seed: 32, lspeed: 110 }), 'post');
  text('push', 'push', push); text('push2', 'while it beats', push2);
  // the heartbeat in orange: two beats on a flat line, drawn as the voice says "while your heart beats"
  const B1 = 470, B2 = 1060, BY = 1290;
  const beat = x => [[x - 50, BY], [x - 20, BY - 40], [x, BY + 30], [x + 30, BY - 170], [x + 62, BY + 90], [x + 88, BY], [x + 140, BY - 28], [x + 190, BY]];
  const trace = line([[200, BY], ...beat(B1), ...beat(B2), [1400, BY]], { w: 10, color: 'orange', taper: .04 }, at('l5', .74), 1.15);
  trace.ease = u => u;
  add([trace], 'post'); T.trace = trace.t0;
  EV.push({ t: trace.t0 + 1.15 * (B1 + 30 - 200) / 1200, type: 'beat' }, { t: trace.t0 + 1.15 * (B2 + 30 - 200) / 1200 + .18, type: 'beat' });

  // ───────── l6 · bottom = the rest, between beats; a white bracket under the flat stretch between the two beats
  const rest = add(writeLatin('rest', 850, 960, 100, at('l6', .4), { seed: 41, lspeed: 40 }), 'post');
  const rest2 = add(writeLatin('between beats', 855, 1030, 40, rest.end + .1, { seed: 42, lspeed: 110 }), 'post');
  text('rest', 'rest', rest); text('rest2', 'between beats', rest2);
  const brk = add([line([[B1 + 220, 1360], [B1 + 222, 1405], [B2 - 70, 1403], [B2 - 68, 1358]], { w: 8, color: 'white', taper: .05 }, Math.max(rest2.end + .05, at('l6', .82)), .4)], 'post');

  // ───────── l7 · under 120/80 = normal
  const nr = add(centred('under 120/80 = normal', 800, 1600, 66, at('l7', .05), { seed: 51, lspeed: 80 }), 'post');
  text('normal', 'under 120/80 = normal', nr);
  const ul = add([line([[1010, 1625], [1330, 1621]], { w: 9, color: 'white' }, nr.end + .05, .25)], 'post');

  // ───────── l8 · both matter (a tick under each number), one reading = a snapshot (viewfinder corners round the trace)
  const tk = n => [line([[260, n], [740, n - 4]], { w: 8, color: 'white' }, 0, .18)];
  const u1 = tk(655), u2 = tk(1015); u1[0].t0 = at('l8', .08); u1[0].t1 = u1[0].t0 + .18; u2[0].t0 = u1[0].t1 + .08; u2[0].t1 = u2[0].t0 + .18;
  add([...u1, ...u2], 'post');
  const snap = add(centred('1 reading = a snapshot', 800, 1730, 56, at('l8', .4), { seed: 61, lspeed: 90 }), 'post');
  text('snap', '1 reading = a snapshot', snap);
  const C = (x, y, dx, dy, t0) => line([[x, y + dy], [x, y], [x + dx, y]], { w: 8, color: 'white', taper: .05 }, t0, .12);
  let tc = Math.max(snap.end + .05, at('l8', .8));
  add([C(170, 1100, 80, 80, tc), C(1430, 1100, -80, 80, tc + .14), C(1430, 1450, -80, -80, tc + .28), C(170, 1450, 80, -80, tc + .42)], 'post');
  EV.push({ t: tc + .5, type: 'shutter' });

  // ───────── l9 · pull back to the wall and its LynxFlow sign; after the voice, the sign-off in chalk
  const fl = add(centred('follow for more', 800, 1930, 66, end('l9') + .15, { seed: 71, lspeed: 70 }), 'post');
  text('follow', 'follow for more', fl);
  T.DUR = +(fl[0].t0 + 3.0).toFixed(2);

  // ───────── subtitles: each spoken line, in and out with the voice
  for (const [id, [t0, d]] of Object.entries(VO)) {
    SUBS.push({ id, t0: t0 - .05, t1: t0 + d + .25, en: SAY[id] });
    EV.push({ t: +(t0 - .05).toFixed(3), type: 'sub', t1: +(t0 + d + .25).toFixed(3), en: SAY[id] });
  }
  EV.push({ t: 0.15, type: 'vo', id: 'take' });

  // ───────── camera (keys [t, cx, cy, s]); each shot cuts to its own keys
  const shots = [
    { t0: 0, keys: [[0, 815, 760, .92], [8.3, 815, 775, .9]] },
    { t0: 8.3, keys: [[8.3, 800, 960, .9], [17.3, 800, 970, .88]] },
    { t0: 17.3, keys: [[17.3, 800, 1160, .74], [23.9, 800, 1170, .72]] },
    { t0: 23.9, keys: [[23.9, 800, 1170, .72], [25.4, 760, 700, .56], [T.DUR, 760, 690, .555]] },
  ];
  EV.push({ t: 23.9, type: 'pull' });
  const camAt = tt => {
    let i = 0; while (i + 1 < shots.length && tt >= shots[i + 1].t0) i++;
    const K = shots[i].keys; let k = 0; while (k + 1 < K.length - 1 && tt > K[k + 1][0]) k++;
    const a = K[k], b = K[Math.min(K.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((tt - a[0]) / (b[0] - a[0]))) : 1;
    return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i };
  };

  // chalk events for the sound: one per stroke drawn on screen during the film
  for (const st of S) {
    if (st.t1 <= 0 || st.t0 >= T.DUR) continue;
    const c = camAt((st.t0 + st.t1) / 2), p = st.at(st.len / 2), sx = (p[0] - c.cx) * c.s / 540;
    EV.push({ t: +st.t0.toFixed(3), type: 'chalk', d: +(st.t1 - st.t0).toFixed(3), len: Math.round(st.len * c.s), color: st.color, pan: +clamp(sx * .5, -.6, .6).toFixed(2) });
  }
  EV.sort((a, b) => a.t - b.t);
  return { S, TX, EV, SUBS, T, wipe, camAt, DUR: T.DUR };
}

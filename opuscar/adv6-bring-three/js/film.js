// "Three things to bring to every appointment" (LynxFlow midday advocacy 6), Chalkboard, built from opuscar/eve1-bp-numbers.
// One tall board (slate x 0…1600, y 0…2250); a numbered list written as the voice names each item, ticked again as the hook
// returns; orange chalk only for the one thing the lesson tracks: your numbers (a BP and pulse trend, illustrative).
import { clamp, lerp, eio } from '/core/lib.js';
import { Stroke, catmull } from './chalk.js';
import { writeLatin, latinWidth } from './hand.js';

export const VO = { l1: [0.15, 1.98], l2: [2.13, 2.54], l3: [5.15, 5.22], l4: [10.37, 4.6], l5: [14.97, 5.46], l6: [20.99, 2.58], l7: [23.57, 2.64] };
export const SAY = {
  l1: 'Three things to bring to every appointment.', l2: 'One: your medication list.', l3: 'Every prescription, the dose, and when you take it, plus over-the-counter medicines and supplements.',
  l4: 'Two: a summary of your numbers, like your blood pressure and pulse trend.', l5: 'Three: your questions, written down before you go, because they’re easy to forget in the room.',
  l6: 'Your list. Your numbers. Your questions.', l7: 'Three things to bring to every appointment.',
};
const T = { title: .15, one: 2.2, list: 3.6, rx: 5.4, dose: 6.45, when: 7.3, otc: 8.5, supp: 10.0, two: 10.4, sum: 12.1, bp: 13.6, three: 15.0, q: 16.5, down: 16.9, room: 19.6, t1: 21.25, t2: 22.2, t3: 23.15, again: 23.57, every: 24.6 };

export function build() {
  const S = [], TX = [], EV = [], SUBS = [];
  const add = (arr, phase = 'post') => { arr.forEach(s => { s.layer = 'FL'; s.phase = phase; S.push(s); }); return arr; };
  const text = (id, txt, strokes, t1 = 1e9, pad = 8) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of strokes) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    TX.push({ id, text: txt, layer: 'FL', box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad], t0: strokes[0].t0, t1 });
  };
  const line = (pts, o, t0, dur) => { const s = new Stroke(o.smooth ? catmull(pts, 10) : pts, { kind: 'write', taper: .2, taperLen: .2, land: .6, skip: .14, endSpecks: true, specks: .6, ...o }); s.t0 = t0; s.t1 = t0 + dur; return s; };
  const centred = (txt, cx, by, cap, t, o = {}) => writeLatin(txt, cx - latinWidth(txt, cap, o.font) / 2, by, cap, t, o);
  const tick = (x, y, t0, col = 'white') => [line([[x - 30, y], [x - 8, y + 26], [x + 40, y - 40]], { w: 11, color: col, taper: .1 }, t0, .22)];

  // ── the hook: "3 things to bring" / "to every appointment"
  const h1 = add(centred('3 things to bring', 800, 280, 96, T.title, { seed: 3, lspeed: 70 }));
  const h2 = add(centred('to every appointment', 800, 380, 60, h1.end + .05, { seed: 4, lspeed: 110 }));
  text('h1', '3 things to bring', h1); text('h2', 'to every appointment', h2);
  // ── 1 · your medication list: name, dose, when; plus OTC and supplements
  const n1 = add(writeLatin('1', 170, 620, 130, T.one, { seed: 11, lspeed: 40 }));
  const r1 = add(writeLatin('medication list', 330, 600, 80, T.list - .1, { seed: 12, lspeed: 70 }));
  const row = (items, x, y, cap, seed) => { let cx = x; items.forEach(([w, t], i) => { add(writeLatin(w, cx, y, cap, t, { seed: seed + i, lspeed: 130 })); cx += latinWidth(w, cap) + 26; }); return cx; };
  row([['every Rx', T.rx], ['· dose', T.dose], ['· when', T.when]], 340, 690, 46, 13);
  row([['+ OTC', T.otc], ['+ supplements', T.supp - .3]], 340, 760, 46, 16);
  text('r1', 'medication list', r1);
  // ── 2 · your numbers: a BP and pulse trend in orange chalk
  const n2 = add(writeLatin('2', 170, 960, 130, T.two, { seed: 21, lspeed: 40 }));
  const r2 = add(writeLatin('your numbers', 330, 940, 80, T.sum - .4, { seed: 22, lspeed: 70 }));
  text('r2', 'your numbers', r2);
  const trend = (y0, amp, ph) => Array.from({ length: 12 }, (_, i) => [360 + i * 72, y0 - amp * Math.sin(i * .9 + ph) - i * 2]);
  const tr1 = line(trend(1030, 16, 0), { w: 8, color: 'orange', smooth: true, taper: .05 }, T.bp, .6); tr1.ease = u => u;
  const tr2 = line(trend(1100, 10, 1.4), { w: 8, color: 'orange', smooth: true, taper: .05 }, T.bp + .5, .6); tr2.ease = u => u;
  add([tr1, tr2]);
  add(writeLatin('BP', 1170, 1045, 36, T.bp + .3, { seed: 23, lspeed: 120 })); add(writeLatin('pulse', 1170, 1115, 36, T.bp + .8, { seed: 24, lspeed: 120 }));
  // ── 3 · your questions: written down first (the pupil's yellow question marks), easy to forget in the room
  const n3 = add(writeLatin('3', 170, 1330, 130, T.three, { seed: 31, lspeed: 40 }));
  const r3 = add(writeLatin('your questions', 330, 1310, 80, T.q - .3, { seed: 32, lspeed: 70 }));
  text('r3', 'your questions', r3);
  const w1 = add(writeLatin('written down first', 340, 1400, 46, T.down, { seed: 33, lspeed: 120 }));
  const qx = 340 + latinWidth('written down first', 46) + 50;
  ['?', '?', '?'].forEach((q, i) => add(writeLatin(q, qx + i * 70, 1410, 80, T.room + i * .15, { hand: 'child', font: 'child', seed: 40 + i, lspeed: 40 })));
  // ── the hook returns: tick each item on its word, underline "every appointment"
  add(tick(1360, 580, T.t1)); add(tick(1360, 920, T.t2)); add(tick(1360, 1290, T.t3));
  EV.push({ t: T.t1, type: 'tick' }, { t: T.t2, type: 'tick' }, { t: T.t3, type: 'tick' });
  add([line([[520, 405], [1080, 401]], { w: 10, color: 'orange' }, T.every, .3)]);
  const DUR = 28.6; T.DUR = DUR;

  for (const [id, [t0, d]] of Object.entries(VO)) { SUBS.push({ id, t0: t0 - .05, t1: t0 + d + .25, en: SAY[id] }); EV.push({ t: +(t0 - .05).toFixed(3), type: 'sub', t1: +(t0 + d + .25).toFixed(3), en: SAY[id] }); }
  EV.push({ t: 0.15, type: 'vo', id: 'take' });
  for (const [k, v] of Object.entries(T)) EV.push({ t: v, type: 'cue', name: k });

  // camera: hook close; then each item; the whole list on the ticks; pull back to the wall with the LynxFlow sign
  const shots = [
    { t0: 0, keys: [[0, 800, 560, .74], [T.one - .1, 800, 580, .72]] },
    { t0: T.one, keys: [[T.one, 800, 760, .71], [T.two - .1, 800, 780, .7]] },
    { t0: T.two, keys: [[T.two, 800, 960, .71], [T.three - .1, 800, 980, .7]] },
    { t0: T.three, keys: [[T.three, 800, 1140, .71], [T.t1 - .3, 800, 1150, .7]] },
    { t0: T.t1 - .3, keys: [[T.t1 - .3, 800, 1000, .68], [T.again + .6, 800, 1010, .67], [T.again + 1.8, 790, 700, .5], [DUR, 790, 690, .495]] },
  ];
  const camAt = tt => {
    let i = 0; while (i + 1 < shots.length && tt >= shots[i + 1].t0) i++;
    const K = shots[i].keys; let k = 0; while (k + 1 < K.length - 1 && tt > K[k + 1][0]) k++;
    const a = K[k], b = K[Math.min(K.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((tt - a[0]) / (b[0] - a[0]))) : 1;
    return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i };
  };
  for (const st of S) {
    if (st.t1 <= 0 || st.t0 >= DUR) continue;
    const c = camAt((st.t0 + st.t1) / 2), p = st.at(st.len / 2), sx = (p[0] - c.cx) * c.s / 540;
    EV.push({ t: +st.t0.toFixed(3), type: 'chalk', d: +(st.t1 - st.t0).toFixed(3), len: Math.round(st.len * c.s), color: st.color, pan: +clamp(sx * .5, -.6, .6).toFixed(2) });
  }
  EV.sort((a, b) => a.t - b.t);
  return { S, TX, EV, SUBS, T, wipe: null, camAt, DUR };
}

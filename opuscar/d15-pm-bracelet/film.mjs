// PM1 "Expensive bracelet": Pop Art (vertical). Tue 15 Dec 2026, 7 PM ET, Instagram. Voice: Roxie.
// Provocation: you bought the watch, the ring, the scale; when did you last look? Data nobody reads = an expensive bracelet.
// Shots: three prints stamped (hook on frame 1) -> a wall of watch prints, one turns red: LAST CHECKED ??? -> push into the dots,
// the price tag swings in -> the three prints join one panel -> JOIN LYNXFLOW HEALTH poster.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS;
const at = (w, n = 1) => { let k = 0; for (const x of WD) if (x[0].toLowerCase().replace(/[^a-z0-9]/g, '') === w && ++k === n) return x[1]; throw new Error('word ' + w); };
const Tm = {
  watch: at('watch'), ring: at('ring'), smart: at('smart'), scale: at('scale'), now: at('now'), honest: at('honest'), when: at('when'), last: at('last'),
  look: at('look'), data: at('data'), nobody: at('nobody'), expensive: at('expensive'), bracelet: at('bracelet'), lets: at('lets'), together: at('together'),
  join: at('join'), health: at('health'), link: at('link', 1), bio: at('bio'), end: WD[WD.length - 1][2],
};
const DUR = +(Tm.end + 1.9).toFixed(2);
const SH = [0, Tm.now - .1, Tm.data - .1, Tm.lets - .12, Tm.join - .1];
const shot = (t) => { let i = 0; for (let k = 0; k < SH.length; k++) if (t >= SH[k]) i = k; return i; };
const caps = makeCaps(WD, { max: 22, fix: { "Link's": 'LynxFlow', 'Flow': '' } });
const OFF = (s) => [[0, 0], [1.4 + hash(s) * 1.2, -1 + hash(s + 1)], [-1.2 + hash(s + 2), 1.1 + hash(s + 3)]];

// a stamp: the print lands slightly big and settles (scale 1.06 -> 1)
const stamp = (t, t0) => (t < t0 ? 0 : 1 + .06 * (1 - eo(seg(t, t0, t0 + .16))));

function s1(t) {
  K.begin({ zoom: 1 + .02 * seg(t, 0, SH[1]) });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });                   // pale yellow sheet
  const rows = [[Tm.watch - .9, 'WATCH', T.blue, (s) => K.watch(s, T.yellow, T.red)], [Tm.ring - .3, 'RING', T.red, (s) => K.ring(s, T.yellow, T.blue)], [Tm.smart - .25, 'SMART\nSCALE', T.yellow, (s) => K.scale(s, T.white, T.red)]];
  rows.forEach(([t0, word, g, icon], k) => {
    const s = stamp(t, t0); if (!s) return;
    K.tile(540, 400 + k * 440, 900, 390, g, (w, h) => {
      pop.save(); pop.translate(-230, 0); icon(250); pop.restore();
      K.head('YOU BOUGHT THE', 40, -110, 52, { fill: T.white, outline: 7 });
      K.head(word, 40, word.includes('\n') ? 40 : 20, word.includes('\n') ? 120 : 170, { fill: g === T.yellow ? T.red : T.yellow, outline: 9, lh: .95 });
    }, { s, rot: (k - 1) * .012 });
  });
}
function s2(t) {
  const z = lerp(1.32, 1.0, eio(seg(t, SH[1], SH[1] + 2.2)));
  K.begin({ zoom: z, y: 980 });
  pop.fill(rectPts(-400, -400, W + 800, H + 800), T.blue);
  const cols = 3, rows = 6, tw = 340, th = 340, x0 = 540 - (cols - 1) / 2 * tw, y0 = 980 - (rows - 1) / 2 * th;
  const WAYS = [[T.yellow, T.red, T.blue], [T.red, T.yellow, T.blue], [T.blue, T.yellow, T.red], [T.yellow, T.blue, T.red]];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const me = i === 1 && j === 2, hit = me && t >= Tm.last;
    const w8 = [T.yellow, T.blue, T.red], ta = SH[1] + .06 * Math.hypot(i - 1, j - 2);
    const s = stamp(t, ta); if (!s) continue;
    K.tile(x0 + i * tw, y0 + j * th, tw - 22, th - 22, hit ? T.red : w8[0], () => { K.watch(210, hit ? T.yellow : w8[1], hit ? T.blue : w8[2]); }, { s: hit ? 1 + .08 * (1 - eo(seg(t, Tm.last, Tm.last + .25))) : s, frame: 8 });
  }
  K.screen(() => {
    if (t >= Tm.now - .05) K.label('NOW BE HONEST:', 96, 200, 54);
    if (t >= Tm.when - .05) {
      const b = rectPts(60, 1190, 960, 330); pop.fill(rectPts(74, 1204, 960, 330), T.red); pop.fill(b, T.white); pop.line(b, 8, { closed: true, taper: 0 });
      K.head('WHEN DID YOU', 540, 1285, 124, { align: 'center' }); K.head('LAST LOOK?', 540, 1420, 150, { align: 'center', fill: T.red, outline: 9 });
    }
    if (t >= Tm.last) K.label('LAST CHECKED: ???', 540, 610, 48, { align: 'center', plate: T.yellow });
  });
}
function s3(t) {
  const z = lerp(1.0, 2.1, eio(seg(t, SH[2], Tm.bracelet + .6)));
  K.begin({ zoom: z, x: 540, y: 900 });
  pop.fill(rectPts(-200, -200, W + 400, H + 400), { r: .55, y: 1 });          // orange sheet, dots grow as we push
  pop.save(); pop.translate(540, 900); pop.rotate(-.12); K.watch(820, T.yellow, T.blue); pop.restore();
  // the price tag swings in from the strap
  const tu = seg(t, Tm.expensive - .2, Tm.expensive + .9);
  
  K.screen(() => {
    K.label('DATA NOBODY READS', 96, 210, 56);
    if (t >= Tm.is - .05) { }
    if (tu > 0) { const a = .7 * Math.exp(-4 * tu) * Math.cos(tu * 14); K.tag(790, 300 - 260 * (1 - eo(seg(t, Tm.expensive - .2, Tm.expensive + .15))), a, '$$$', 110, T.yellow); }
    if (t >= Tm.bracelet - .1) {
      const b = rectPts(60, 1230, 960, 300); pop.fill(rectPts(74, 1244, 960, 300), T.blue); pop.fill(b, T.white); pop.line(b, 8, { closed: true, taper: 0 });
      K.head('= A VERY EXPENSIVE', 540, 1305, 92, { align: 'center' }); K.head('BRACELET.', 540, 1430, 160, { align: 'center', fill: T.red, outline: 9 });
    }
  });
}
Tm.is = at('is');
function s4(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  const u = eo(seg(t, SH[3], SH[3] + .5));
  K.tile(540, 860, 920, 820, T.blue, () => {
    const xs = [-260, 0, 260];
    const icons = [(s) => K.watch(s, T.yellow, T.red), (s) => K.ring(s, T.yellow, T.red), (s) => K.scale(s, T.white, T.red)];
    // one chart line across the panel: the three readings, read together
    const lu = seg(t, Tm.together - .2, Tm.together + .5);
    const P = [[-380, 230], [-200, 120], [-40, 170], [120, 40], [300, -30], [380, -90]];
    if (lu > 0) { const n = Math.max(2, Math.ceil(P.length * lu)); pop.line(P.slice(0, n), 16, { taper: 0 }); }
    icons.forEach((ic, k) => { pop.save(); pop.translate(lerp(xs[k] * 2.2, xs[k], u), -170); ic(190); pop.restore(); });
    K.head('ONE PLACE.', 0, 300, 120, { align: 'center', fill: T.yellow, outline: 9 });
  }, { s: 1 });
  K.screen(() => K.label("LET'S READ IT TOGETHER.", 540, 260, 52, { align: 'center' }));
}
function s5(t) {
  K.begin({ zoom: 1 + .03 * seg(t, SH[4], DUR) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), T.red);
  // sunburst of yellow dots behind the type
  for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.fill([[540, 760], [540 + Math.cos(a0) * 1500, 760 + Math.sin(a0) * 1500], [540 + Math.cos(a1) * 1500, 760 + Math.sin(a1) * 1500]], { r: 1, y: .45 }); }
  const u = (k) => back(seg(t, SH[4] + k * .12, SH[4] + k * .12 + .3));
  [['JOIN', 520, 190], ['LYNXFLOW', 740, 210], ['HEALTH.', 960, 210]].forEach(([s, y, size], k) => {
    const v = u(k); if (v <= 0) return;
    pop.save(); pop.translate(540, y); pop.scale(v); K.head(s, 0, 0, size, { align: 'center', fill: T.yellow, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); pop.restore();
  });
  K.screen(() => { if (t >= Tm.link - .1) K.label('LINK IN BIO  ·  LYNXFLOWHEALTH.COM', 540, 1180, 40, { align: 'center', plate: T.blue }); });
  K.logo(540 - 280, 1330, 560, eo(seg(t, Tm.health, Tm.health + .4)));
}

function render(t) {
  const i = shot(t);
  [s1, s2, s3, s4, s5][i](t);
  if (i < 4 || t < Tm.end + .2) K.caption(window.capAt(caps, t), t);
  K.present({ seed: 1 + i, off: OFF(i) });
}
const EV = [];
SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
[Tm.ring - .3, Tm.smart - .25].forEach((t) => EV.push({ t, type: 'stamp', v: 1 }));
for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2 === 0) EV.push({ t: +(SH[1] + .06 * Math.hypot(i - 1, j - 2)).toFixed(3), type: 'stamp', v: .45, pan: (i - 1.5) / 2 });
EV.push({ t: Tm.last, type: 'flip' }, { t: SH[2] + .05, type: 'zoom', d: Tm.bracelet + .6 - SH[2] }, { t: Tm.expensive - .2, type: 'swing' }, { t: Tm.bracelet - .1, type: 'hit' },
  { t: SH[3], type: 'slide' }, { t: Tm.together - .2, type: 'draw', d: .7 }, { t: SH[4], type: 'hit' }, { t: SH[4] + .12, type: 'stamp', v: 1 }, { t: SH[4] + .24, type: 'stamp', v: 1 }, { t: Tm.health, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

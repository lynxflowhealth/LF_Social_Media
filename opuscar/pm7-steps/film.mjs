// PM7 "10,000 steps": Pop Art (vertical). Sun 20 Dec 2026, 7 PM ET, Instagram. Voice: Roxie.
// Provocation: we throw confetti for 10,000 steps; 140 over 90 gets silence. We track what's fun and ignore what matters. Flip that.
// After "90?" the voice says a quiet "Silence." inside a ~2 s pause: the music drops out for it and the page says SILENCE.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H, words, shotOf, OFF } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS, { at, end } = words(WD);
const Tm = { celebrate: at('celebrate'), steps: at('steps'), confetti: at('confetti'), badges: at('badges'), trophy: at('trophy'), bp: at('140'), over: at('over'), n90: at('90'),
  we: at('we'), track: at('track'), fun: at('fun'), ignore: at('ignore'), matters: at('matters'), lets: at('lets'), flip: at('flip'), all: at('all'), numbers: at('numbers'),
  place: at('place'), finally: at('finally'), something: at('something'), join: at('join'), link: at('link'), end };
Tm.n90end = WD.find((w) => w[0].startsWith('90'))[2];
const DUR = +(end + 1.9).toFixed(2);
const SH = [0, Tm.bp - .1, Tm.we - .1, Tm.lets - .1, Tm.all - .1, Tm.join - .1];
const caps = makeCaps(WD, { max: 22, fix: { '10': '10,000', ',000': '', Lynxflow: 'LynxFlow' } });
const burst = (cx, cy, ink) => { for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.fill([[cx, cy], [cx + Math.cos(a0) * 1600, cy + Math.sin(a0) * 1600], [cx + Math.cos(a1) * 1600, cy + Math.sin(a1) * 1600]], ink); } };
const INKS = [T.red, T.blue, T.yellow, T.white];
function confetti(t, t0) {
  for (let k = 0; k < 46; k++) {
    const u = t - t0 - hash(k) * .5; if (u <= 0) continue;
    const x = 80 + hash(k + 7) * 920 + 40 * Math.sin(u * 3 + k), y = -60 + u * (380 + hash(k + 3) * 260), r = u * (2 + hash(k + 1) * 4);
    if (y > 2000) continue;
    pop.save(); pop.translate(x, y); pop.rotate(r); const p = rectPts(-16, -9, 32, 18); pop.fill(p, INKS[k % 4]); pop.line(p, 4, { closed: true, taper: 0 }); pop.restore();
  }
}
function s1(t) {
  K.begin({ zoom: 1 + .04 * seg(t, 0, SH[1]) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), T.red); burst(540, 860, { r: 1, y: .45 });
  const u = back(seg(t, .05, .35));
  if (u > 0) { pop.save(); pop.translate(540, 420); pop.scale(u); pop.rotate(-.05); K.head('10,000', 0, -40, 250, { align: 'center', fill: T.yellow, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); K.head('STEPS!', 0, 170, 170, { align: 'center', fill: T.white, outline: 12, shadow: { dx: 12, dy: 12, ink: T.blue, steps: 8 } }); pop.restore(); }
  const tr = back(seg(t, Tm.trophy - .1, Tm.trophy + .25));
  if (tr > 0) { pop.save(); pop.translate(540, 1020); pop.scale(tr); K.trophy(420, T.yellow); pop.restore(); }
  [[220, 980, -.2], [860, 1000, .25]].forEach(([x, y, r], k) => { const b = back(seg(t, Tm.badges - .1 + k * .12, Tm.badges + .2 + k * .12)); if (b > 0) { pop.save(); pop.translate(x, y); pop.rotate(r); pop.scale(b); const c = ellipsePts(0, 0, 90, 90); pop.fill(c, k ? T.blue : T.yellow); pop.line(c, 8, { closed: true }); const st = []; for (let q = 0; q < 10; q++) { const rr = q % 2 ? 22 : 52, aa = -Math.PI / 2 + q * Math.PI / 5; st.push([Math.cos(aa) * rr, Math.sin(aa) * rr]); } pop.fill(st, T.white); pop.line(st, 6, { closed: true, taper: 0 }); pop.restore(); } });
  if (t >= Tm.confetti - .1) confetti(t, Tm.confetti - .1);
}
function s2(t) {
  K.begin({ zoom: 1 + .02 * seg(t, SH[1], SH[2]) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), { y: .05 });                  // nearly bare paper: no party
  K.tile(540, 760, 760, 640, T.white, () => {
    pop.save(); pop.translate(-40, -60); K.cuff(520, { b: .25 }, T.white); pop.restore();
    K.head('140/90', 0, 210, 150, { align: 'center' });
  }, { s: K.stamp(t, SH[1] + .05), frame: 8 });
  K.screen(() => {
    if (t >= Tm.n90end + .25) { const u = eo(seg(t, Tm.n90end + .25, Tm.n90end + .6)); pop.save(); pop.translate(540, 1240); pop.scale(.9 + .1 * u); K.label('SILENCE.', 0, 0, 90, { align: 'center', plate: T.white }); pop.restore(); }
    if (t >= Tm.n90end + .9) K.label('NO CONFETTI. NO BADGE.', 540, 1400, 44, { align: 'center' });
  });
}
function s3(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), T.blue);
  const a = K.stamp(t, Tm.fun - .1), b = K.stamp(t, Tm.matters - .1);
  if (a) K.tile(540, 640, 860, 560, T.yellow, () => { pop.save(); pop.translate(-220, 10); K.trophy(330, T.red); pop.restore(); K.head('FUN:', 150, -80, 110, { align: 'center' }); K.head('TRACKED.', 150, 60, 110, { align: 'center', fill: T.red, outline: 8 }); }, { s: a, rot: -.02 });
  if (b) K.tile(540, 1170, 600, 380, { b: .15 }, () => { pop.save(); pop.translate(-150, 0); K.cuff(230, { b: .3 }, T.white); pop.restore(); K.small('MATTERS:', 100, -40, 40, { align: 'center' }); K.small('IGNORED.', 100, 30, 40, { align: 'center' }); }, { s: b, rot: .02 });
}
function s4(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), T.blue);
  // flip: the two panels swap sizes
  const u = eio(seg(t, Tm.flip - .05, Tm.flip + .5));
  K.tile(540, lerp(640, 1240, u), lerp(860, 560, u), lerp(560, 340, u), T.yellow, () => { pop.save(); pop.scale(lerp(1, .6, u)); pop.translate(-220, 10); K.trophy(330, T.red); pop.restore(); K.head('FUN', lerp(150, 90, u), 0, lerp(110, 70, u), { align: 'center' }); }, { rot: -.02 });
  K.tile(540, lerp(1170, 660, u), lerp(600, 880, u), lerp(380, 620, u), T.red, () => { pop.save(); pop.scale(lerp(1, 1.5, u)); pop.translate(-150, 0); K.cuff(230, T.blue, T.white); pop.restore(); K.head('140/90', lerp(100, 160, u), -30, lerp(60, 120, u), { align: 'center', fill: T.yellow, outline: 8 }); K.small('WORTH A LOOK', lerp(100, 160, u), 90, lerp(28, 40, u), { align: 'center' }); }, { rot: .02 });
  K.screen(() => K.label("LET'S FLIP THAT.", 540, 240, 72, { align: 'center', plate: T.yellow }));
}
function s5(t) {
  K.begin({ zoom: 1 + .03 * seg(t, SH[4], SH[5]) });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  const ROWS = [['STEPS', '10,000', T.blue], ['BLOOD PRESSURE', '140/90', T.red], ['SLEEP', '6H 10M', T.blue], ['RESTING HR', '74', T.blue]];
  K.tile(540, 820, 920, 820, T.white, () => {
    K.head('ALL YOUR NUMBERS.', 0, -320, 96, { align: 'center', fill: T.yellow, outline: 8 });
    ROWS.forEach(([k, v, ink], n) => {
      const u = back(seg(t, Tm.numbers + n * .18, Tm.numbers + n * .18 + .3)); if (u <= 0) return;
      const y = -170 + n * 140, r = rectPts(-400, y - 55, 800, 110); pop.fill(r, n === 1 ? T.red : { y: .15 }); pop.line(r, 7, { closed: true, taper: 0 });
      K.small(k, -370, y, 34, { align: 'left' }); K.head(v, 360, y + 4, 80, { align: 'right', fill: n === 1 ? T.yellow : ink, outline: 7 });
    });
  }, { s: K.stamp(t, SH[4]) });
  K.screen(() => {
    K.label('ONE PLACE.', 540, 240, 72, { align: 'center', plate: T.yellow });
    if (t >= Tm.finally - .1) K.band(1290, 230, [['WHERE THEY FINALLY', 76], ['MEAN SOMETHING.', 100, T.red]], { plate: T.blue });
    K.label('ILLUSTRATIVE', 540, 1250, 24, { align: 'center' });
  });
}
function render(t) {
  const i = shotOf(SH, t);
  if (i === 5) K.cta(t, SH[5] + .1, Tm.link, DUR); else [s1, s2, s3, s4, s5][i](t);
  if (i < 5 || t < end + .2) K.caption(window.capAt(caps, t), t);
  K.present({ seed: 1 + i, off: OFF(i) });
}
const EV = [];
SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
EV.push({ t: .05, type: 'hit' }, { t: Tm.badges - .1, type: 'stamp', v: .7, pan: -.4 }, { t: Tm.badges + .02, type: 'stamp', v: .7, pan: .4 }, { t: Tm.confetti - .1, type: 'swing' },
  { t: Tm.trophy - .1, type: 'hit' }, { t: SH[1] + .05, type: 'stamp', v: .6 }, { t: Tm.n90end + .1, type: 'hush', d: Tm.we - .2 - Tm.n90end - .1 },
  { t: Tm.fun - .1, type: 'stamp', v: 1 }, { t: Tm.matters - .1, type: 'stamp', v: .5 }, { t: Tm.flip - .05, type: 'flip' }, { t: Tm.flip, type: 'slide' },
  { t: SH[4], type: 'stamp', v: .8 }, ...[0, 1, 2, 3].map((n) => ({ t: Tm.numbers + n * .18, type: 'stamp', v: .5, pan: (n - 1.5) / 3 })), { t: Tm.finally - .1, type: 'stamp', v: 1 },
  { t: SH[5] + .1, type: 'hit' }, { t: SH[5] + .22, type: 'stamp', v: 1 }, { t: SH[5] + .34, type: 'stamp', v: 1 }, { t: SH[5] + .6, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

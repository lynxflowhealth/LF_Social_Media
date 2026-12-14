// PM2 "Hope is not a plan": Pop Art (vertical). Tue 15 Dec 2026, 7 PM ET, Instagram. Voice: Mark.
// Provocation: she says she took her pills. Did she? Everyone hopes so. Hope is not a plan -> see her medication and readings -> join.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H, words, shotOf, OFF } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS, { at, end } = words(WD);
const Tm = { says: at('says'), took: at('took'), pills: at('pills'), did: at('did'), you: at('you'), hope: at('hope'), doctor: at('doctor'), hopes: at('hopes'), hope2: at('hope', 2),
  not: at('not'), plan: at('plan'), with: at('with'), personal: at('personal'), medication: at('medication'), readings: at('readings'), calling: at('calling'), five: at('five'),
  day: at('day'), join: at('join'), link: at('link'), end };
const DUR = +(end + 1.9).toFixed(2);
const SH = [0, Tm.did - .1, Tm.hope2 - .1, Tm.with - .1, Tm.join - .1];
const caps = makeCaps(WD, { max: 22, fix: { "Link's": 'LynxFlow', flow: '' } });

function s1(t) {
  K.begin({ zoom: 1 + .03 * seg(t, 0, SH[1]) });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  K.tile(540, 760, 900, 900, T.blue, () => { pop.save(); pop.translate(0, 40); K.bottle(520, T.white, T.red, T.yellow); pop.restore(); }, { s: K.stamp(t, 0) });
  K.screen(() => {
    K.band(1240, 290, [['“SHE SAYS SHE', 104], ['TOOK HER PILLS.”', 118, T.red]], { plate: T.blue });
  });
}
function s2(t) {
  K.begin({ zoom: lerp(1.25, 1, eio(seg(t, SH[1], SH[1] + 2))), y: 900 });
  pop.fill(rectPts(-400, -400, W + 800, H + 800), T.red);
  const cols = 3, rows = 5, tw = 330, th = 330, x0 = 540 - tw, y0 = 900 - 2 * th;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const s = K.stamp(t, SH[1] + .05 * Math.hypot(i - 1, j - 2)); if (!s) continue;
    K.tile(x0 + i * tw, y0 + j * th, tw - 22, th - 22, (i + j) % 2 ? T.yellow : T.white, () => { K.bottle(200, T.white, T.blue, T.yellow); }, { s, frame: 8 });
  }
  K.screen(() => {
    K.label('DID SHE?', 540, 230, 70, { align: 'center', plate: T.yellow });
    if (t >= Tm.you - .05) K.label('YOU HOPE SO.', 540, 1130, 72, { align: 'center', plate: T.white });
    if (t >= Tm.doctor - .05) K.label('HER DOCTOR HOPES SO.', 540, 1290, 72, { align: 'center', plate: T.white });
  });
}
function s3(t) {
  K.begin({ zoom: 1 + .05 * seg(t, SH[2], SH[3]) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), T.yellow);
  const u = back(seg(t, SH[2], SH[2] + .3));
  if (u > 0) { pop.save(); pop.translate(540, 700); pop.scale(u); K.head('HOPE', 0, 0, 380, { align: 'center', fill: T.blue, outline: 12, shadow: { dx: 16, dy: 16, ink: T.red, steps: 8 } }); pop.restore(); }
  // the stamp: IS NOT A PLAN, slammed across at an angle
  const v = seg(t, Tm.not - .05, Tm.not + .2);
  if (v > 0) {
    const s = 1 + .5 * (1 - eo(v));
    pop.save(); pop.translate(540, 1080); pop.rotate(-.12); pop.scale(s);
    const b = rectPts(-450, -120, 900, 240); pop.fill(b, T.red); pop.line(b, 10, { closed: true, taper: 0 });
    K.head('IS NOT A PLAN.', 0, 10, 150, { align: 'center', fill: T.white, outline: 9 }); pop.restore();
  }
}
function s4(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  const a = K.stamp(t, SH[3] + .1), b = K.stamp(t, Tm.readings - .1);
  if (a) K.tile(300, 720, 440, 520, T.blue, () => { pop.save(); pop.translate(0, -70); K.bottle(240, T.white, T.red, T.yellow); pop.restore(); K.head('TAKEN', 0, 170, 90, { align: 'center', fill: T.yellow, outline: 8 }); }, { s: a, rot: -.02 });
  if (b) K.tile(780, 720, 440, 520, T.red, () => { pop.save(); pop.translate(0, -70); K.cuff(260, T.blue, T.white); pop.restore(); K.head('128/82', 0, 170, 90, { align: 'center', fill: T.yellow, outline: 8 }); }, { s: b, rot: .02 });
  // the phone, five missed calls, struck through
  const c = K.stamp(t, Tm.calling - .1);
  if (c) K.tile(540, 1230, 720, 300, T.yellow, () => {
    pop.save(); pop.translate(-200, 0); K.phone(220, T.white, T.blue); pop.restore();
    K.head('×5 CALLS', 110, 10, 110, { align: 'center', fill: T.white, outline: 8 });
    const u = seg(t, Tm.day - .1, Tm.day + .2); if (u > 0) pop.line([[-320, 100], [lerp(-320, 320, u), lerp(100, -100, u)]], 20, { taper: 0 });
  }, { s: c });
  K.screen(() => {
    K.label('LYNXFLOW PERSONAL', 540, 270, 56, { align: 'center', plate: T.yellow });
    if (t >= SH[3] + .1) K.label('ILLUSTRATIVE', 540, 1010, 26, { align: 'center' });
  });
}
function render(t) {
  const i = shotOf(SH, t);
  if (i === 4) K.cta(t, SH[4] + .1, Tm.link, DUR); else [s1, s2, s3, s4][i](t);
  if (i < 4 || t < end + .2) K.caption(window.capAt(caps, t), t);
  K.present({ seed: 1 + i, off: OFF(i) });
}
const EV = [];
SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
EV.push({ t: .02, type: 'stamp', v: 1 });
for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((i + j) % 2 === 0) EV.push({ t: +(SH[1] + .05 * Math.hypot(i - 1, j - 2)).toFixed(3), type: 'stamp', v: .45, pan: (i - 1) / 2 });
EV.push({ t: Tm.you - .05, type: 'flip' }, { t: Tm.doctor - .05, type: 'flip' }, { t: SH[2], type: 'hit' }, { t: Tm.not - .05, type: 'stamp', v: 1 },
  { t: SH[3] + .1, type: 'stamp', v: .8, pan: -.4 }, { t: Tm.readings - .1, type: 'stamp', v: .8, pan: .4 }, { t: Tm.calling - .1, type: 'slide' }, { t: Tm.day - .1, type: 'swing' },
  { t: SH[4] + .1, type: 'hit' }, { t: SH[4] + .22, type: 'stamp', v: 1 }, { t: SH[4] + .34, type: 'stamp', v: 1 }, { t: SH[4] + .6, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

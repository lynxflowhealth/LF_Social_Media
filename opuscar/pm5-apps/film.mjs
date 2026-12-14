// PM5 "Three arguments": Pop Art (vertical). Fri 18 Dec 2026, 7 PM ET, Instagram. Voice: Roxie.
// Provocation: three apps, three answers about your sleep. Pick one, average them, ignore all three. You deserve one clear picture, not three arguments.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H, words, shotOf, OFF } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS, { at, end } = words(WD);
const Tm = { three: at('three'), three2: at('three', 2), answers: at('answers'), sleep: at('sleep'), pick: at('pick'), average: at('average'), ignore: at('ignore'), three3: at('three', 3),
  thats: at('thats'), most: at('most'), you: at('you'), deserve: at('deserve'), clear: at('clear'), picture: at('picture'), not: at('not'), arguments: at('arguments'),
  join: at('join'), link: at('link'), end };
const DUR = +(end + 1.9).toFixed(2);
const SH = [0, Tm.pick - .1, Tm.thats - .1, Tm.you - .1, Tm.join - .1];
const caps = makeCaps(WD, { max: 22, fix: { "Link's": 'LynxFlow', Flow: '' } });
// the same moon, three colourways, three verdicts (illustrative)
const APP = [[T.blue, T.yellow, 'APP 1', 'SLEEP SCORE: 88', 'GREAT!'], [T.red, T.white, 'APP 2', 'SLEEP: 5H 52M', 'POOR.'], [T.yellow, T.blue, 'APP 3', 'RECOVERY: 41%', 'REST TODAY.']];
const tileAt = (t, k, x, y, w, h, s, rot = 0) => {
  const [g, ink, name, num, verdict] = APP[k];
  if (w < h) return K.tile(x, y, w, h, g, () => {          // narrow: stacked layout
    K.small(name, 0, -h * .4, w * .08, { align: 'center' });
    pop.save(); pop.translate(0, -h * .14); K.moon(w * .5, ink, g); pop.restore();
    K.head(verdict.replace('REST TODAY.', 'REST!'), 0, h * .17, w * .19, { align: 'center', fill: ink === T.white ? T.yellow : ink, outline: 7 });
    K.small(num.split(':')[1].trim(), 0, h * .36, w * .075, { align: 'center' });
  }, { s, rot, frame: 8 });
  K.tile(x, y, w, h, g, () => {
    pop.save(); pop.translate(-w * .26, -h * .05); K.moon(h * .55, ink, g); pop.restore();
    K.small(name, w * .2, -h * .3, h * .085, { align: 'center' });
    K.head(verdict, w * .2, h * .02, h * .17, { align: 'center', fill: ink === T.white ? T.yellow : ink, outline: 8 });
    K.small(num, w * .2, h * .3, h * .07, { align: 'center' });
  }, { s, rot, frame: 8 });
};

function s1(t) {
  K.begin({ zoom: 1 + .03 * seg(t, 0, SH[1]) });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  [0, 1, 2].forEach((k) => { const s = K.stamp(t, [.1, Tm.three2 - .1, Tm.answers - .1][k]); if (s) tileAt(t, k, 540, 450 + k * 390, 920, 360, s, (k - 1) * .015); });
  K.screen(() => { if (t >= Tm.sleep - .1) K.label('SAME NIGHT. ILLUSTRATIVE.', 540, 1430, 36, { align: 'center', plate: T.white }); });
}
function s2(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), T.blue);
  // the three tiles in a row; each option does something to them
  const mode = t < Tm.average - .1 ? 0 : t < Tm.ignore - .1 ? 1 : 2;
  [0, 1, 2].forEach((k) => {
    tileAt(t, k, 200 + k * 340, 560, 320, 420, mode === 0 && k === 1 ? 1.08 : 1, 0);
    if (mode === 2) { const u = seg(t, Tm.ignore + k * .15, Tm.ignore + k * .15 + .2); if (u > 0) pop.line([[60 + k * 340, 360], [lerp(60 + k * 340, 340 + k * 340, u), lerp(360, 760, u)]], 18, { taper: 0 }); }
  });
  K.screen(() => {
    const L = [['PICK ONE?', Tm.pick], ['AVERAGE THEM?', Tm.average], ['IGNORE ALL THREE?', Tm.ignore]];
    L.forEach(([s, tt], k) => { if (t >= tt - .1) K.label(s, 540, 960 + k * 150, 74, { align: 'center', plate: k === mode ? T.yellow : T.white }); });
    if (mode === 1) K.label('= ???', 540, 330, 60, { align: 'center', plate: T.red });
  });
}
function s3(t) {
  K.begin({ zoom: lerp(1, .85, eio(seg(t, SH[2], SH[3]))) });
  pop.fill(rectPts(-300, -300, W + 600, H + 600), T.red);
  for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.fill([[540, 700], [540 + Math.cos(a0) * 1600, 700 + Math.sin(a0) * 1600], [540 + Math.cos(a1) * 1600, 700 + Math.sin(a1) * 1600]], { r: 1, y: .45 }); }
  [0, 1, 2].forEach((k) => tileAt(t, k, 200 + k * 340, 700, 320, 420, 1, (k - 1) * .08));
  K.screen(() => K.band(1120, 330, [["THAT'S WHAT", 104], ['MOST PEOPLE DO.', 130, T.red]], { plate: T.blue }));
}
function s4(t) {
  K.begin({ zoom: 1 + .03 * seg(t, SH[3], SH[4]) });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  const s = K.stamp(t, Tm.clear - .1);
  if (s) K.tile(540, 800, 920, 760, T.blue, () => {
    pop.save(); pop.translate(-250, -150); K.moon(300, T.yellow, T.blue); pop.restore();
    K.head('ONE CLEAR', 160, -200, 120, { align: 'center', fill: T.white, outline: 8 }); K.head('PICTURE.', 160, -60, 140, { align: 'center', fill: T.yellow, outline: 9 });
    // one timeline: the nights, read together
    const n = 7; for (let k = 0; k < n; k++) { const h = [140, 90, 170, 120, 60, 150, 130][k]; const b = rectPts(-380 + k * 110, 300 - h, 70, h); pop.fill(b, k === 4 ? T.red : T.yellow); pop.line(b, 6, { closed: true, taper: 0 }); }
    pop.line([[-410, 300], [410, 300]], 7, { taper: 0 });
  }, { s });
  K.screen(() => {
    K.label('YOU DESERVE', 540, 260, 64, { align: 'center', plate: T.yellow });
    if (t >= Tm.not - .1) { const u = 1 + .4 * (1 - eo(seg(t, Tm.not - .1, Tm.not + .1))); pop.save(); pop.translate(540, 1330); pop.rotate(-.08); pop.scale(u); K.label('NOT THREE ARGUMENTS.', 0, 0, 66, { align: 'center', plate: T.red }); pop.restore(); }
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
EV.push({ t: .1, type: 'stamp', v: 1 }, { t: Tm.three2 - .1, type: 'stamp', v: 1, pan: .3 }, { t: Tm.answers - .1, type: 'stamp', v: 1, pan: -.3 },
  { t: Tm.pick - .1, type: 'flip' }, { t: Tm.average - .1, type: 'flip' }, { t: Tm.ignore - .1, type: 'flip' }, { t: Tm.ignore, type: 'swing' },
  { t: SH[2], type: 'hit' }, { t: Tm.clear - .1, type: 'stamp', v: 1 }, { t: Tm.not - .1, type: 'stamp', v: .9 },
  { t: SH[4] + .1, type: 'hit' }, { t: SH[4] + .22, type: 'stamp', v: 1 }, { t: SH[4] + .34, type: 'stamp', v: 1 }, { t: SH[4] + .6, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

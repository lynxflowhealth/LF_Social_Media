// PM6 "Nobody is coming": Pop Art (vertical). Sat 19 Dec 2026, 7 PM ET, Instagram. Voice: Mark.
// Provocation: nobody is coming to read your health data. It's on you; you are your own advocate. Good news: you don't have to do it alone.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H, words, shotOf, OFF } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS, { at, end } = words(WD);
const Tm = { nobody: at('nobody'), coming: at('coming'), read: at('read'), data: at('data'), your2: at('your', 2), doctor: at('doctor'), never: at('never'), apps: at('apps'), store: at('store'),
  so: at('so'), its: at('its'), you: at('you'), you2: at('you', 2), advocate: at('advocate'), good: at('good'), news: at('news'), dont: at('dont'), alone: at('alone'), join: at('join'), link: at('link'), end };
const DUR = +(end + 1.9).toFixed(2);
const SH = [0, Tm.your2 - .1, Tm.so - .1, Tm.good - .1, Tm.join - .1];
const caps = makeCaps(WD, { max: 22, fix: { "Link's": 'LynxFlow', Flow: '' } });
const cols = 3, rows = 4, tw = 320, th = 240, x0 = 540 - tw, y0 = 600;
function chairs(t, t0, last) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const me = i === 2 && j === 3, s = K.stamp(t, t0 + .05 * (i + j)); if (!s) continue;
    const hit = me && last > 0 && t >= last;
    K.tile(x0 + i * tw, y0 + j * th, tw - 22, th - 22, hit ? T.red : (i + j) % 2 ? T.white : { y: .35 }, () => {
      if (hit) { K.head('EXCEPT', 0, -45, 70, { align: 'center', fill: T.yellow, outline: 7 }); K.head('US.', 0, 50, 90, { align: 'center', fill: T.white, outline: 8 }); }
      else { pop.save(); pop.translate(0, 20); K.chair(170, (i + j) % 2 ? T.blue : T.red); pop.restore(); }
    }, { s: hit ? 1 + .1 * (1 - eo(seg(t, last, last + .25))) : s, frame: 8 });
  }
}
function s1(t) {
  K.begin({ zoom: lerp(1.15, 1, eio(seg(t, 0, SH[1]))), y: 960 });
  pop.fill(rectPts(-300, -300, W + 600, H + 600), T.blue);
  chairs(t, 0, 0);
  K.screen(() => {
    K.band(150, 300, [['NOBODY', 120], ['IS COMING.', 140, T.red]], { plate: T.yellow });
    if (t >= Tm.read - .1) K.label('TO READ YOUR HEALTH DATA', 540, 1490, 46, { align: 'center', plate: T.yellow });
  });
}
function s2(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  const a = K.stamp(t, Tm.doctor - .1), b = K.stamp(t, Tm.apps - .1);
  if (a) K.tile(540, 640, 900, 520, T.red, () => {
    pop.save(); pop.translate(-260, 0); K.calendar(300, 'VISIT', T.white, T.blue); pop.restore();
    K.head('YOUR DOCTOR', 170, -90, 90, { align: 'center', fill: T.white, outline: 7 }); K.head('NEVER SEES IT.', 170, 50, 90, { align: 'center', fill: T.yellow, outline: 7 });
  }, { s: a, rot: -.015 });
  if (b) K.tile(540, 1210, 900, 520, T.blue, () => {
    pop.save(); pop.translate(-280, 0); K.phone(380, T.white, T.yellow); pop.restore();
    K.head('YOUR APPS', 160, -90, 100, { align: 'center', fill: T.white, outline: 7 }); K.head('JUST STORE IT.', 160, 50, 90, { align: 'center', fill: T.yellow, outline: 7 });
  }, { s: b, rot: .015 });
}
function s3(t) {
  K.begin({ zoom: 1 + .05 * seg(t, SH[2], SH[3]) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), T.yellow);
  for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.fill([[540, 640], [540 + Math.cos(a0) * 1600, 640 + Math.sin(a0) * 1600], [540 + Math.cos(a1) * 1600, 640 + Math.sin(a1) * 1600]], { r: .9, y: .2 }); }
  const u = back(seg(t, Tm.its - .1, Tm.its + .25));
  if (u > 0) { pop.save(); pop.translate(540, 600); pop.scale(u); pop.rotate(-.05); K.head("IT'S ON", 0, -180, 180, { align: 'center', fill: T.white, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); K.head('YOU.', 0, 100, 290, { align: 'center', fill: T.red, outline: 12, shadow: { dx: 16, dy: 16, ink: T.blue, steps: 8 } }); pop.restore(); }
  K.screen(() => { if (t >= Tm.you2 - .1) K.band(1060, 320, [['YOU ARE YOUR OWN', 96], ['HEALTH ADVOCATE.', 124, T.blue]], { plate: T.red }); });
}
function s4(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-300, -300, W + 600, H + 600), T.blue);
  chairs(t, -10, Tm.alone - .2);
  K.screen(() => {
    K.band(150, 300, [['GOOD NEWS?', 120, T.red], ["YOU DON'T HAVE TO", 84]], { plate: T.yellow });
    if (t >= Tm.alone - .2) K.label('DO IT ALONE.', 540, 1490, 70, { align: 'center', plate: T.yellow });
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
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if ((i + j) % 2 === 0) EV.push({ t: +(.05 * (i + j)).toFixed(3), type: 'stamp', v: .45, pan: (i - 1) / 2 });
EV.push({ t: Tm.read - .1, type: 'flip' }, { t: Tm.doctor - .1, type: 'stamp', v: .9, pan: -.3 }, { t: Tm.apps - .1, type: 'stamp', v: .9, pan: .3 }, { t: Tm.its - .1, type: 'hit' },
  { t: Tm.you2 - .1, type: 'stamp', v: 1 }, { t: SH[3], type: 'slide' }, { t: Tm.alone - .2, type: 'flip' }, { t: Tm.alone - .2, type: 'stamp', v: 1 },
  { t: SH[4] + .1, type: 'hit' }, { t: SH[4] + .22, type: 'stamp', v: 1 }, { t: SH[4] + .34, type: 'stamp', v: 1 }, { t: SH[4] + .6, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

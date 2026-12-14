// PM3 "Now hiring: you": Pop Art (vertical). Wed 16 Dec 2026, 7 PM ET, Instagram. Voice: Roxie.
// Provocation: congratulations, you're your own medical secretary. Portals, apps, the spreadsheet. You're not lazy; the system handed you the job. We'll take it back.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H, words, shotOf, OFF } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS, { at, end } = words(WD);
const Tm = { congrats: at('congratulations'), youre: at('youre'), secretary: at('secretary'), lab: at('lab'), watch: at('watch'), ring: at('ring'), scale: at('scale'), and: at('and'),
  spreadsheet: at('spreadsheet'), swore: at('swore'), update: at('update'), youre2: at('youre', 2), lazy: at('lazy'), system: at('system'), job: at('job'), well: at('well'), back: at('back'),
  join: at('join'), link: at('link'), end };
const DUR = +(end + 1.9).toFixed(2);
const SH = [0, Tm.lab - .1, Tm.and - .1, Tm.youre2 - .1, Tm.well - .1, Tm.join - .1];
const caps = makeCaps(WD, { max: 22, fix: { "Link's": 'LynxFlow', Flow: '' } });
const burst = (cx, cy, ink) => { for (let k = 0; k < 18; k++) { const a0 = k / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.fill([[cx, cy], [cx + Math.cos(a0) * 1600, cy + Math.sin(a0) * 1600], [cx + Math.cos(a1) * 1600, cy + Math.sin(a1) * 1600]], ink); } };
const APPS = [['LAB PORTAL', 'lab', T.white, (s) => K.calendar(s, 'LABS', T.white, T.red)], ['WATCH APP', 'watch', T.yellow, (s) => K.watch(s, T.white, T.blue)],
  ['RING APP', 'ring', T.red, (s) => K.ring(s, T.yellow, T.blue)], ['SCALE APP', 'scale', T.blue, (s) => K.scale(s, T.white, T.red)]];
const AX = [[300, 640], [780, 640], [300, 1140], [780, 1140]];

function s1(t) {
  K.begin({ zoom: 1 + .04 * seg(t, 0, SH[1]) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), T.yellow); burst(540, 700, { r: .9, y: .2 });
  const u = back(seg(t, 0, .3));
  if (u > 0) { pop.save(); pop.translate(540, 560); pop.scale(u); pop.rotate(-.06); K.head('CONGRATU-', 0, -90, 190, { align: 'center', fill: T.white, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); K.head('LATIONS!', 0, 110, 210, { align: 'center', fill: T.white, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); pop.restore(); }
  K.screen(() => {
    if (t >= Tm.youre - .05) K.label('NOW HIRING: YOU', 540, 930, 70, { align: 'center', plate: T.blue });
    if (t >= Tm.secretary - .1) K.band(1100, 300, [['YOUR OWN', 96], ['MEDICAL SECRETARY.', 116, T.red]], { plate: T.blue });
  });
}
function apps(t, onlyIn) {
  APPS.forEach(([lab, w, ink, glyph], k) => {
    const s = onlyIn ? K.stamp(t, Tm[w] - .1) : 1; if (!s) return;
    K.tile(AX[k][0], AX[k][1], 440, 460, ink, () => { pop.save(); pop.translate(0, -40); glyph(250); pop.restore(); K.small(lab, 0, 180, 40, { align: 'center' }); }, { s, rot: (k % 2 ? 1 : -1) * .02 });
  });
}
function s2(t) {
  K.begin({ zoom: 1 + .03 * seg(t, SH[1], SH[2]) });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  apps(t, true);
  K.screen(() => K.label('YOUR NEW JOB:', 540, 260, 60, { align: 'center', plate: T.yellow }));
}
function s3(t) {
  K.begin({ zoom: lerp(1, 1.12, eio(seg(t, SH[2], SH[3]))), y: 900 });
  pop.fill(rectPts(-200, -200, W + 400, H + 400), T.blue);
  // the spreadsheet: a white sheet, three rows filled, then nothing
  const sh = rectPts(110, 420, 860, 980); pop.fill(rectPts(130, 440, 860, 980), T.red); pop.fill(sh, T.white); pop.line(sh, 9, { closed: true, taper: 0 });
  const hd = rectPts(110, 420, 860, 90); pop.fill(hd, T.yellow); pop.line(hd, 7, { closed: true, taper: 0 });
  ['DATE', 'BP', 'WEIGHT', 'PILLS'].forEach((s, k) => K.small(s, 220 + k * 215, 470, 30, { align: 'center' }));
  for (let r = 0; r < 9; r++) pop.line([[110, 510 + r * 98], [970, 510 + r * 98]], 4, { taper: 0 });
  for (let c = 1; c < 4; c++) pop.line([[110 + c * 215, 420], [110 + c * 215, 1400]], 4, { taper: 0 });
  [['MAR 2', '131/84', '182', 'YES'], ['MAR 3', '128/80', '181', 'YES'], ['MAR 5', '135/88', '', '']].forEach((row, r) => row.forEach((s, c) => s && K.small(s, 220 + c * 215, 560 + r * 98, 30, { align: 'center' })));
  K.screen(() => {
    if (t >= Tm.swore - .1) K.label('LAST UPDATED: MARCH', 540, 1250, 56, { align: 'center', plate: T.red });
    if (t >= Tm.spreadsheet - .1) K.label('THAT SPREADSHEET.', 540, 250, 64, { align: 'center', plate: T.yellow });
  });
}
function s4(t) {
  K.begin({ zoom: 1 + .04 * seg(t, SH[3], SH[4]) });
  pop.fill(rectPts(-60, -60, W + 120, H + 120), T.red); burst(540, 640, { r: 1, y: .45 });
  const u = back(seg(t, SH[3], SH[3] + .3));
  if (u > 0) { pop.save(); pop.translate(540, 520); pop.scale(u); K.head("YOU'RE NOT", 0, -170, 150, { align: 'center', fill: T.white, outline: 12, shadow: { dx: 12, dy: 12, ink: T.blue, steps: 8 } }); K.head('LAZY.', 0, 90, 260, { align: 'center', fill: T.yellow, outline: 12, shadow: { dx: 14, dy: 14, ink: T.blue, steps: 8 } }); pop.restore(); }
  K.screen(() => { if (t >= Tm.system - .1) K.band(1060, 320, [['THE SYSTEM HANDED', 92], ['YOU THE JOB.', 130, T.red]], { plate: T.blue }); });
}
function s5(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), { y: .12 });
  // the four jobs slide into one panel
  const u = eo(seg(t, Tm.take - .1, Tm.back + .3));
  K.tile(540, 880, 920, 820, T.blue, () => {
    APPS.forEach(([, , ink, glyph], k) => { pop.save(); pop.translate(lerp((AX[k][0] - 540) * 1.6, -270 + k * 180, u), lerp((AX[k][1] - 880) * 1.4, -120, u)); glyph(170); pop.restore(); });
    if (u > .6) K.head('ONE PLACE.', 0, 220, 140, { align: 'center', fill: T.yellow, outline: 9 });
  }, { s: K.stamp(t, SH[4]) });
  K.screen(() => K.label("WE'LL TAKE IT BACK.", 540, 260, 64, { align: 'center', plate: T.yellow }));
}
Tm.take = at('take');
function render(t) {
  const i = shotOf(SH, t);
  if (i === 5) K.cta(t, SH[5] + .1, Tm.link, DUR); else [s1, s2, s3, s4, s5][i](t);
  if (i < 5 || t < end + .2) K.caption(window.capAt(caps, t), t);
  K.present({ seed: 1 + i, off: OFF(i) });
}
const EV = [];
SH.slice(1).forEach((t) => EV.push({ t: +t.toFixed(3), type: 'cut' }));
EV.push({ t: .02, type: 'hit' }, { t: Tm.youre - .05, type: 'flip' }, { t: Tm.secretary - .1, type: 'stamp', v: 1 });
APPS.forEach(([, w], k) => EV.push({ t: Tm[w] - .1, type: 'stamp', v: .8, pan: k % 2 ? .4 : -.4 }));
EV.push({ t: Tm.spreadsheet - .1, type: 'slide' }, { t: Tm.swore - .1, type: 'stamp', v: .7 }, { t: SH[3], type: 'hit' }, { t: Tm.system - .1, type: 'stamp', v: 1 },
  { t: SH[4], type: 'stamp', v: .8 }, { t: Tm.take - .1, type: 'zoom', d: Tm.back + .4 - Tm.take }, { t: SH[5] + .1, type: 'hit' }, { t: SH[5] + .22, type: 'stamp', v: 1 }, { t: SH[5] + .34, type: 'stamp', v: 1 }, { t: SH[5] + .6, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

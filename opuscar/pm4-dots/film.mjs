// PM4 "Nobody had the dots": Pop Art (vertical). Thu 17 Dec 2026, 7 PM ET, Instagram. Voice: Mark.
// Provocation: high BP in March, June, September; nobody connected the dots because nobody had the dots. Your health doesn't wait for appointments.
import { makePop, T, rectPts, ellipsePts, clamp, lerp, seg, eo, eio, back, hash, W, H, words, shotOf, OFF } from './popkit.mjs';
const K = makePop(document.getElementById('c')), pop = K.pop;
const WD = window.WORDS, { at, end } = words(WD);
const Tm = { blood: at('blood'), high: at('high'), march: at('march'), june: at('june'), september: at('september'), nobody: at('nobody'), connected: at('connected'), dots: at('dots'),
  because: at('because'), nobody2: at('nobody', 2), had: at('had'), dots2: at('dots', 2), your2: at('your', 2), wait: at('wait'), appointments: at('appointments'), your3: at('your', 3),
  data: at('data'), either: at('either'), join: at('join'), link: at('link'), end };
const DUR = +(end + 1.9).toFixed(2);
const SH = [0, Tm.nobody - .1, Tm.because - .1, Tm.your2 - .1, Tm.join - .1];
const caps = makeCaps(WD, { max: 22, fix: { "Link's": 'LynxFlow', Flow: '', 'Health,': 'Health.', Bio: 'bio' } });
const CAL = [['MARCH', 'march', 300, 500, -.03], ['JUNE', 'june', 780, 820, .025], ['SEPT', 'september', 300, 1140, -.015]];
const DOT = [80, 60];   // the red dot's offset inside each calendar

function cals(t, fresh) {
  CAL.forEach(([m, w, x, y, rot]) => {
    const s = fresh ? K.stamp(t, w === 'march' ? .1 : Tm[w] - .1) : 1; if (!s) return;
    pop.save(); pop.translate(x, y); pop.rotate(rot); pop.scale(s); K.calendar(380, m, T.white, T.blue);
    const d = ellipsePts(DOT[0], DOT[1], 46, 46); pop.fill(d, T.red); pop.line(d, 7, { closed: true }); pop.restore();
  });
}
function s1(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), T.yellow);
  cals(t, true);
  K.screen(() => {
    K.label('BLOOD PRESSURE: HIGH', 540, 240, 62, { align: 'center', plate: T.white });
    CAL.forEach(([m, w, x, y], k) => { if (t >= Tm[w] + .2) K.label(k === 0 ? 'HIGH' : 'HIGH AGAIN', x + (k === 1 ? -330 : 330), y + 20, 44, { align: 'center', plate: T.red }); });
    if (t >= Tm.march) K.label('ILLUSTRATIVE', 540, 1420, 26, { align: 'center' });
  });
}
function s2(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), T.yellow);
  cals(t, false);
  // someone tries to connect the dots: a black line that breaks in the middle
  const P = CAL.map(([, , x, y]) => [x + DOT[0], y + DOT[1]]);
  const u = seg(t, Tm.connected - .1, Tm.dots + .3);
  if (u > 0) { const a = P[0], b = P[1]; const k = Math.min(1, u * 1.6); pop.line([a, [lerp(a[0], b[0], k * .45), lerp(a[1], b[1], k * .45)]], 12, { taper: 0 }); }
  K.screen(() => { K.band(1330, 230, [['NOBODY CONNECTED', 86], ['THE DOTS.', 116, T.red]], { plate: T.blue }); });
}
function s3(t) {
  // push into June's red dot until the print's own Ben-Day dots are huge
  const z = lerp(1, 7, eio(seg(t, SH[2], Tm.dots2 + .4)));
  const [, , x, y] = CAL[1];
  K.begin({ zoom: z, x: lerp(540, x + DOT[0], eo(seg(t, SH[2], SH[2] + .6))), y: lerp(960, y + DOT[1], eo(seg(t, SH[2], SH[2] + .6))) });
  pop.fill(rectPts(-200, -200, W + 400, H + 400), T.yellow);
  cals(t, false);
  K.screen(() => { if (t >= Tm.nobody2 - .1) K.band(1180, 360, [['BECAUSE NOBODY', 104], ['HAD THE DOTS.', 150, T.red]], { plate: T.blue }); });
}
function s4(t) {
  K.begin({ zoom: 1 });
  pop.fill(rectPts(-40, -40, W + 80, H + 80), T.white);
  // a year: three appointment dots vs a reading every day
  const y0 = 860, x0 = 110, x1 = 970;
  const tile = rectPts(70, 600, 940, 560); pop.fill(rectPts(86, 616, 940, 560), T.blue); pop.fill(tile, { y: .12 }); pop.line(tile, 9, { closed: true, taper: 0 });
  pop.line([[x0, y0 + 160], [x1, y0 + 160]], 6, { taper: 0 });
  [.2, .45, .7].forEach((f) => { const d = ellipsePts(lerp(x0, x1, f), y0 + 160, 24, 24); pop.fill(d, T.blue); pop.line(d, 6, { closed: true }); });
  const u = seg(t, Tm.your3 - .1, Tm.either + .3);
  if (u > 0) {
    const n = 60, P = []; for (let k = 0; k <= n * u; k++) { const f = k / n; P.push([lerp(x0, x1, f), y0 - 40 + 60 * Math.sin(f * 9) + 40 * Math.sin(f * 23 + 1) - 70 * f]); }
    if (P.length > 1) pop.fill(pop.ribbon(P, 16), T.red);
    if (P.length > 1) pop.line(P, 4, { taper: 0 });
  }
  K.screen(() => {
    K.label('APPOINTMENTS', 300, 1110, 34, { align: 'center', plate: T.white });
    if (t >= Tm.your3 - .1) K.label('YOUR DATA, EVERY DAY', 700, 660, 34, { align: 'center', plate: T.red });
    K.band(180, 330, [["YOUR HEALTH DOESN'T", 92], ['WAIT FOR APPOINTMENTS.', 92, T.red]], { plate: T.yellow });
    if (t >= Tm.data - .1) K.band(1230, 250, [["YOUR DATA SHOULDN'T", 88], ['EITHER.', 120, T.blue]], { plate: T.red });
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
CAL.forEach(([, w], k) => EV.push({ t: w === 'march' ? .1 : Tm[w] - .1, type: 'stamp', v: .9, pan: k === 1 ? .4 : -.4 }));
EV.push({ t: Tm.connected - .1, type: 'draw', d: .5 }, { t: Tm.dots, type: 'hit' }, { t: SH[2] + .05, type: 'zoom', d: Tm.dots2 + .4 - SH[2] }, { t: Tm.nobody2 - .1, type: 'stamp', v: 1 },
  { t: SH[3], type: 'slide' }, { t: Tm.your3 - .1, type: 'draw', d: Tm.either + .4 - Tm.your3 }, { t: Tm.data - .1, type: 'stamp', v: .8 },
  { t: SH[4] + .1, type: 'hit' }, { t: SH[4] + .22, type: 'stamp', v: 1 }, { t: SH[4] + .34, type: 'stamp', v: 1 }, { t: SH[4] + .6, type: 'logo' });
window.DUR = DUR; window.EV = EV; window.render = render;

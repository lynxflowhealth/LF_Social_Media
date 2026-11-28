// "The evening dose" — LynxFlow Health Friday short in Manga Panels (Lemo-Opuscar). 1080×1920, 24 fps, 20.25 s.
// Grid: 160 BPM, a beat = 0.375 s (9 frames). Every cut and hit is on a beat (b(n) = n beats).
// Picture: Canvas 2D. Higgsfield drawings screened by tools/prep.py (img/) + code-drawn panels, tone, focus lines, lettering, phone UI.
import {
  W, H, PAPER, INK, ACC, X, clamp, lerp, seg, eo, ei, eio, back, rng, boil, IMG, load, halo, tone, makeGrain, grain,
  TX, reg, path, bbox, panel, frame, put, cover, coverPt, focus, speed, rings, star, sfx, text, afBox, HITS, cam, flash
} from './kit.js';

const BPM = 160, B = 60 / BPM, b = n => n * B;
const DUR = b(54);
const SANS = 'NSans', SERIF = 'NSerif';

// ── voice lines (t = start, s) and whisper word timings (relative) ──
let LINES = [], WORDS = {};
function words(L) {
  const ws = WORDS[L.id];
  const toks = L.text.split(' ');
  if (ws && ws.length === toks.length) return toks.map((w, i) => ({ w, t: L.t + Math.max(0, i ? ws[i][1] : 0) }));
  const d = L.d || L.text.length * .055, tot = L.text.length; let acc = 0;
  return toks.map(w => { const r = { w, t: L.t + d * acc / tot }; acc += w.length + 1; return r; });
}

// ── caption: a narration box at the bottom (paper box, ink border, offset ink shadow), words ink in on the voice ──
function caption(t) {
  for (let i = 0; i < LINES.length; i++) {
    const L = LINES[i], nx = LINES[i + 1], t1 = nx ? nx.t - .05 : (window.DUR || DUR);
    if (t < L.t - .04 || t > t1) continue;
    const ws = words(L), size = 44, maxW = 880, lh = size * 1.22;
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
    X.font = `900 ${size}px ${SERIF}`;
    const sp = X.measureText(' ').width, lines = [[]]; let lw = 0;
    for (const w of ws) { const ww = X.measureText(w.w).width; if (lw + ww > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push({ ...w, ww }); lw += ww + sp; }
    const bw = Math.max(...lines.map(l => l.reduce((a, w) => a + w.ww + sp, -sp))) + 64, bh = lines.length * lh + 44;
    const cx = 540, top = 1530, x0 = cx - bw / 2;
    const k = back(seg(t, L.t - .04, L.t + .1), 1.5);
    X.translate(cx, top + bh / 2); X.scale(lerp(.8, 1, k), lerp(.8, 1, k)); X.translate(-cx, -(top + bh / 2));
    X.fillStyle = INK; X.fillRect(x0 + 9, top + 9, bw, bh);
    X.fillStyle = PAPER; X.fillRect(x0, top, bw, bh);
    X.lineWidth = 5; X.strokeStyle = INK; X.strokeRect(x0, top, bw, bh);
    X.fillStyle = INK; X.textBaseline = 'alphabetic';
    lines.forEach((ln, li) => {
      const lwid = ln.reduce((a, w) => a + w.ww + sp, -sp); let x = cx - lwid / 2;
      for (const w of ln) { const kk = eo(seg(t, w.t - .02, w.t + .08)); if (kk > 0) { X.globalAlpha = kk; X.fillText(w.w, x, top + 22 + size * .95 + li * lh + (1 - kk) * -8); } x += w.ww + sp; }
    });
    X.globalAlpha = 1;
    reg(L.id, L.text, x0, top, x0 + bw, top + bh);
    X.restore();
  }
}

// ── small printed tag (Barlow): ink on paper, or paper on orange when it speaks for the evening dose ──
function tag(t, s, x, y, tin, o = {}) {
  if (t < tin) return;
  const size = o.size || 40, k = back(seg(t, tin, tin + .14), 1.6);
  X.save(); X.translate(x, y); X.rotate(o.rot ?? -.04); X.scale(lerp(1.4, 1, k), lerp(1.4, 1, k));
  X.font = `italic 800 ${size}px Barlow`; const w = X.measureText(s).width + size * .7, h = size * 1.25;
  X.fillStyle = INK; X.fillRect(6, 6, w, h);
  X.fillStyle = o.acc ? ACC : PAPER; X.fillRect(0, 0, w, h); X.lineWidth = 4; X.strokeStyle = INK; X.strokeRect(0, 0, w, h);
  X.fillStyle = o.acc ? PAPER : INK; X.textBaseline = 'middle'; X.fillText(s, size * .35, h / 2 + 2);
  reg('tag' + s, s, 0, 0, w, h);
  X.restore();
}
const paper = () => { X.fillStyle = PAPER; X.fillRect(-2000, -2000, 6000, 6000); };

// ════ S1 (b0–b3): a single sound effect on an empty page — the clock at nine ════
function S1(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const z = lerp(1, 1.06, seg(t, 0, b(3)));
  cam(t, 540, 860, z, 0, () => {
    const cx = 540, cy = 860, R = 250, k = back(seg(t, 0, .16), 1.5);
    X.save(); X.translate(cx, cy); X.scale(k, k);
    X.fillStyle = INK; X.beginPath(); X.arc(9, 9, R, 0, Math.PI * 2); X.fill();
    X.fillStyle = PAPER; X.beginPath(); X.arc(0, 0, R, 0, Math.PI * 2); X.fill();
    X.lineWidth = 12; X.strokeStyle = INK; X.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; X.lineWidth = i % 3 ? 5 : 10; X.beginPath(); X.moveTo(Math.cos(a) * R * .8, Math.sin(a) * R * .8); X.lineTo(Math.cos(a) * R * .92, Math.sin(a) * R * .92); X.stroke(); }
    const tick = Math.floor(t / B) * .012;                                  // the minute hand ticks on every beat
    X.lineCap = 'round'; X.lineWidth = 16; X.beginPath(); X.moveTo(0, 0); X.lineTo(-R * .5, 0); X.stroke();   // hour: 9
    X.lineWidth = 9; X.beginPath(); X.moveTo(0, 0); const ma = -Math.PI / 2 + tick; X.lineTo(Math.cos(ma) * R * .74, Math.sin(ma) * R * .74); X.stroke();
    X.fillStyle = INK; X.beginPath(); X.arc(0, 0, 16, 0, Math.PI * 2); X.fill();
    X.restore();
    sfx(t, 'チク', 170, 470, 190, .02, { seed: 11, rot: -.12 });
    sfx(t, 'タク', 640, 1260, 190, b(1.5), { seed: 12, rot: .1 });
  });
}
// ════ S2 (b3–b8): asleep on the couch, the box on the side table ════
const P2 = [[50, 150], [1030, 150], [1030, 1380], [50, 1440]];
function S2(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const z = lerp(1, 1.05, eio(seg(t, b(3), b(8))));
  cam(t, 500, 820, z, 0, () => {
    panel(t, P2, b(3), 'D', (x0, y0, w, h) => cover('couch', x0, y0, w, h, { fu: .3, fv: .55 }));
    sfx(t, 'グー', 610, 330, 110, b(4), { seed: 21, rot: .08, from: 1.3 });
    tag(t, '9:12 PM', 80, 185, b(3.5));
  });
}
// ════ S3 (b8–b16): the same panel, three nights running ════
const STRIPS = [[[50, 150], [1030, 150], [1030, 545], [50, 575]], [[50, 600], [1030, 570], [1030, 985], [50, 1000]], [[50, 1025], [1030, 1010], [1030, 1440], [50, 1440]]];
const NIGHTS = [['MON · 9:04 PM', 8], ['TUE · 9:11 PM', 10], ['WED · 8:58 PM', 12]];
const BOXO = { z: 1.75, fu: .57, fv: .58 };
function S3(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  cam(t, 540, 800, 1, 0, () => {
    STRIPS.forEach((pts, i) => {
      const tin = b(NIGHTS[i][1]);
      panel(t, pts, tin, 'L', (x0, y0, w, h) => cover('box', x0, y0, w, h, BOXO));
      const [x0, y0] = bbox(pts);
      tag(t, NIGHTS[i][0], x0 + 30, y0 + 30, tin + .05, { acc: true, size: 38 });
    });
    // the pill, ringed in orange on the third night
    const [x0, y0, x1, y1] = bbox(STRIPS[2]);
    if (t >= b(13)) { const p = coverPt('box', x0, y0, x1 - x0, y1 - y0, BOXO, .57, .56); const k = back(seg(t, b(13), b(13) + .15), 1.4); afBox(p[0], p[1], 150 * lerp(1.6, 1, k), 150 * lerp(1.6, 1, k), PAPER, 16); afBox(p[0], p[1], 150 * lerp(1.6, 1, k), 150 * lerp(1.6, 1, k), INK, 8); }
    sfx(t, 'シーン', 560, 1300, 92, b(14), { seed: 31, rot: -.05, from: 1.2, stag: .06 });
  });
}
// ════ S4 (b16–b22): evening missed (top) vs morning taken (bottom), split on a slanted gutter ════
const P4a = [[50, 150], [1030, 150], [1030, 690], [50, 850]], P4b = [[50, 880], [1030, 720], [1030, 1440], [50, 1440]];
function S4(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const u = eio(seg(t, b(16), b(22)));
  cam(t, 540, lerp(720, 960, u), 1.04, 0, () => {
    panel(t, P4a, b(16), 'L', (x0, y0, w, h) => cover('box', x0, y0, w, h, { z: 1.15, fu: .5, fv: .5 }));
    tag(t, 'EVENING · MISSED', 80, 190, b(16) + .1, { acc: true });
    panel(t, P4b, b(19.5), 'L', (x0, y0, w, h) => cover('morning', x0, y0, w, h, { fu: .5, fv: .42 }));
    tag(t, 'MORNING · TAKEN', 600, 1350, b(19.5) + .1);
  });
}
// ════ S5 (b22–b26): the realisation — eyes; time stops; a quiet beat ════
const P5 = [[50, 640], [1030, 600], [1030, 1140], [50, 1180]];
function S5(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const stop = b(24), quiet = b(25);
  const z = lerp(1, 1.12, eio(seg(t, b(22), b(24.6))));
  cam(t, 540, 890, z, 0, () => {
    // emotion background: radial dot tone, wiped away from the centre at the time stop (light by removing tone)
    const wipe = eo(seg(t, stop, stop + .3));
    if (wipe < 1) {
      const tn = tone('rad5', 1400, 2200, (u, v) => .55 * clamp(Math.hypot(u - .5, (v - .5) * 1.5) * 1.6, 0, 1), 9);
      X.save(); X.beginPath(); X.rect(-160, -140, 1400, 2200); X.arc(540, 890, wipe * 1500, 0, Math.PI * 2, true); X.clip('evenodd'); X.drawImage(tn, -160, -140); X.restore();
    }
    if (t < stop) focus(540, 890, 560, 330, 140, boil(t) * 3 + 5, INK, 7, 1500);    // boiling focus lines, frozen by the stop
    panel(t, P5, b(22), 'D', (x0, y0, w, h) => cover('eyes', x0, y0, w, h, { fu: .5, fv: .55 }), { slam: 90 });
    if (t < quiet) sfx(t, 'ハッ', 250, 430, 230, b(22) + .04, { seed: 41, rot: -.1, frozen: t >= stop });
    if (t >= b(22.5) && t < quiet) star(830, 760, 46 + 8 * Math.sin(t * 20), .3);   // glint on the lens
  });
}
// ════ S6 (b26–b33): the phone breaks the frame — the reminder suggestion ════
const P6 = [[70, 250], [1010, 200], [1010, 1250], [70, 1300]];
const PH = { u: .36, v: .36, x: 540, y: 760, hgt: 1500 };
function phoneScreen(t, x0, y0, w, h) {
  X.save(); X.beginPath(); X.roundRect(x0, y0, w, h, 34); X.clip();
  X.fillStyle = PAPER; X.fillRect(x0, y0, w, h);
  const L = x0 + 30, s = t - b(26);
  if (IMG.icon) X.drawImage(IMG.icon, L, y0 + 52, 46, 46);
  X.font = `600 34px Barlow`; X.fillStyle = INK; X.textBaseline = 'middle'; X.fillText('LynxFlow', L + 60, y0 + 76);
  X.lineWidth = 3; X.strokeStyle = INK; X.beginPath(); X.moveTo(L, y0 + 126); X.lineTo(x0 + w - 30, y0 + 126); X.stroke();
  const at = n => b(26) + b(n);
  if (t >= at(1)) text(t, 'PATTERN SPOTTED', L, y0 + 196, 40, at(1), { f: 'Barlow', w: 'italic 800', col: ACC, id: 'ph1' });
  if (t >= at(2)) { text(t, 'Evening doses', L, y0 + 280, 46, at(2), { f: SERIF, id: 'ph2' }); text(t, 'are missed most.', L, y0 + 338, 46, at(2) + .1, { f: SERIF, id: 'ph3' }); }
  if (t >= at(4)) { text(t, 'Try a dinnertime', L, y0 + 450, 40, at(4), { f: SERIF, w: 600, id: 'ph4' }); text(t, 'reminder:', L, y0 + 500, 40, at(4) + .08, { f: SERIF, w: 600, id: 'ph5' }); }
  if (t >= at(5)) {
    const k = back(seg(t, at(5), at(5) + .16), 1.8), bx = L, by = y0 + 560, bw = w - 60, bh = 120;
    X.save(); X.translate(bx + bw / 2, by + bh / 2); X.scale(k, k);
    X.fillStyle = INK; X.beginPath(); X.roundRect(-bw / 2 + 7, -bh / 2 + 7, bw, bh, 60); X.fill();
    X.fillStyle = ACC; X.beginPath(); X.roundRect(-bw / 2, -bh / 2, bw, bh, 60); X.fill(); X.lineWidth = 5; X.strokeStyle = INK; X.stroke();
    X.font = `italic 800 70px Barlow`; X.fillStyle = PAPER; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('6:30 PM', 0, 4);
    X.restore(); reg('ph6', '6:30 PM', bx, by, bx + bw, by + bh);
  }
  X.restore();
}
function S6(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const z = lerp(1, 1.04, eio(seg(t, b(26), b(33))));
  cam(t, 540, 860, z, 0, () => {
    panel(t, P6, b(26), 'U', (x0, y0, w, h) => { X.fillStyle = PAPER; X.fillRect(x0, y0, w, h); focus(540, 760, 420, 520, 160, boil(t) * 5 + 9, INK, 8, 1600); });
    // the phone slams up from below and breaks the frame
    const k = back(seg(t, b(26), b(26) + .22), 1.4), dy = (1 - k) * 700;
    put('phoneH', PH.u, PH.v, PH.x, PH.y + dy, PH.hgt);
    const im = IMG.phone; if (im) {
      const s = PH.hgt / im.height, ox = PH.x - PH.u * im.width * s, oy = PH.y + dy - PH.v * im.height * s;
      phoneScreen(t, ox + .147 * im.width * s, oy + .045 * im.height * s, (.572 - .147) * im.width * s, (.676 - .045) * im.height * s);
    }
    sfx(t, 'ピピッ', 660, 160, 140, b(26) + .08, { seed: 61, rot: .1 });
  });
}
// ════ S7 (b33–b37): dinner — the evening dose, taken ════
const P7 = [[50, 150], [1030, 190], [1030, 1440], [50, 1440]];
function S7(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const z = lerp(1, 1.05, eio(seg(t, b(33), b(37))));
  cam(t, 540, 760, z, 0, () => {
    panel(t, P7, b(33), 'L', (x0, y0, w, h) => {
      cover('dinner', x0, y0, w, h, { fu: .5, fv: .45 });
      // emotion tone: sparkles and floating bubbles around his face
      const r = rng(71);
      for (let i = 0; i < 9; i++) { const ph = (t * .35 + r()) % 1, x = x0 + 120 + r() * (w - 240), y = y0 + 520 - ph * 380; X.globalAlpha = Math.sin(ph * Math.PI); X.lineWidth = 3; X.strokeStyle = INK; X.fillStyle = PAPER; X.beginPath(); X.arc(x, y, 10 + r() * 16, 0, Math.PI * 2); X.fill(); X.stroke(); }
      X.globalAlpha = 1;
      for (let i = 0; i < 4; i++) star(x0 + [180, 820, 760, 260][i], y0 + [230, 180, 470, 520][i], 34 + 10 * Math.sin(t * 6 + i), t * .6 + i);
    });
    tag(t, '6:30 PM · TAKEN', 80, 215, b(33) + .12, { acc: true });
    sfx(t, 'ゴクッ', 720, 300, 100, b(33.5), { seed: 72, rot: .08, from: 1.4 });
  });
}
// ════ S8 (b37–b47): a calm panel — the doctor line ════
const P8 = [[90, 170], [990, 170], [990, 1420], [90, 1420]];
function S8(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const z = lerp(1.07, 1, eio(seg(t, b(37), b(47))));
  cam(t, 540, 800, z, 0, () => {
    panel(t, P8, b(37), 'D', (x0, y0, w, h) => cover('call', x0, y0, w, h, { fu: .5, fv: .4 }), { slam: 30 });
    tag(t, 'ASK FIRST', 125, 205, b(38));
  });
}
// ════ S9 (b47–b54): pull back — two empty panels for the viewer, and the colophon ════
const PM = [[70, 190], [525, 190], [525, 830], [70, 860]], PE = [[555, 190], [1010, 190], [1010, 800], [555, 830]];
const CO = [[140, 920], [940, 920], [940, 1410], [140, 1410]];
function S9(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); paper();
  const u = eio(seg(t, b(47), b(49.5)));
  cam(t, lerp(300, 540, u), lerp(520, 960, u), lerp(1.55, 1, u), 0, () => {
    for (const [pts, tin] of [[PM, b(47)], [PE, b(48.3)]]) {
      if (t < tin) continue;
      const k = seg(t, tin, tin + .25);
      X.save(); path(pts); X.lineJoin = 'miter'; X.lineWidth = 7; X.strokeStyle = INK; X.setLineDash([26, 16]); X.lineDashOffset = -k * 60; X.globalAlpha = eo(k); X.stroke(); X.restore();
    }
    sfx(t, 'MORNING?', 104, 520, 66, b(47) + .1, { font: `900 $px ${SANS}`, seed: 81, rot: -.07, sp: .74, wob: .12, from: 1.5, stag: .03, sc: Array(8).fill(1) });
    sfx(t, 'EVENING?', 588, 490, 66, b(48.3) + .1, { font: `900 $px ${SANS}`, seed: 82, rot: .05, sp: .74, wob: .12, from: 1.5, stag: .03, fill: ACC, sc: Array(8).fill(1) });
    if (t >= b(48.3) + .5) { reg('mq', 'MORNING?', 90, 430, 520, 600); reg('eq', 'EVENING?', 570, 400, 1000, 580); }
    // colophon: inked on the last hit
    if (t >= b(50)) {
      const k = eo(seg(t, b(50), b(50) + .2));
      X.save(); X.globalAlpha = k;
      const [x0, y0, x1, y1] = bbox(CO);
      X.fillStyle = INK; X.fillRect(x0 + 10, y0 + 10, x1 - x0, y1 - y0); X.fillStyle = PAPER; X.fillRect(x0, y0, x1 - x0, y1 - y0);
      X.lineWidth = 6; X.strokeStyle = INK; X.strokeRect(x0, y0, x1 - x0, y1 - y0); X.lineWidth = 2; X.strokeRect(x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28);
      if (IMG.logo) { const s = 1.62, lw = IMG.logo.width * s; X.drawImage(IMG.logo, 540 - lw / 2, y0 + 70, lw, IMG.logo.height * s); }
      X.restore();
      X.save(); X.globalAlpha = k; X.strokeStyle = INK; X.lineWidth = 3; X.beginPath(); X.moveTo(x0 + 70, y0 + 200); X.lineTo(x1 - 70, y0 + 200); X.stroke(); X.restore();
      text(t, 'Which one do you forget?', 540, y0 + 268, 44, b(50.5), { f: SERIF, align: 'center', id: 'c1', noPop: true });
      text(t, 'Tell us in the comments ↓', 540, y0 + 330, 40, b(51), { f: 'Barlow', w: 'italic 800', col: ACC, align: 'center', id: 'c2', noPop: true });
      text(t, 'lynxflowhealth.com', 540, y0 + 420, 32, b(51.5), { f: 'Barlow', w: 600, align: 'center', id: 'c3', noPop: true });
    }
  });
}

const SCENES = [[0, S1], [b(3), S2], [b(8), S3], [b(16), S4], [b(22), S5], [b(26), S6], [b(33), S7], [b(37), S8], [b(47), S9]];
const FLASHES = [[b(3), false], [b(16), true], [b(22), true], [b(26), false]];
function render(t, tf = t) {
  TX.length = 0;
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  let fn = S1; for (const [t0, f] of SCENES) if (t >= t0) fn = f;
  fn(t);
  X.setTransform(1, 0, 0, 1, 0, 0);
  for (const [at, inv] of FLASHES) if (flash(t, at, inv)) { TX.length = 0; break; }
  X.setTransform(1, 0, 0, 1, 0, 0);
  caption(tf);
  grain();
}

// ── sound events (for mix.py) + beat shake ──
function buildEvents() {
  const EV = [], ev = (t, type, g = 1, pan = 0) => EV.push({ t: +t.toFixed(4), type, g, pan }), hit = (t, a) => HITS.push([t, a]);
  for (let i = 0; i < 8; i++) ev(b(i), i % 2 ? 'tock' : 'tick', i < 3 ? 1 : .5, i % 2 ? .25 : -.25);
  hit(0, 14); hit(b(1.5), 12);
  ev(b(3) - .08, 'brush', .7); ev(b(3), 'impact', .5); hit(b(3), 16); ev(b(3), 'tv', 1); ev(b(4), 'snore', .7, .2);
  for (const [, n] of NIGHTS) { ev(b(n) - .08, 'brush', .7, .3); ev(b(n), 'click', .6, -.2); hit(b(n), 10); }
  ev(b(13), 'kiin', .5, .3); ev(b(14), 'hush', .6);
  ev(b(16), 'impact', .7); hit(b(16), 18); ev(b(16) - .08, 'brush', .6); ev(b(19.5) - .08, 'brush', .6, -.3); hit(b(19.5), 10); ev(b(19.5), 'mug', .5, -.3);
  ev(b(22), 'impact', 1); hit(b(22), 30); ev(b(22.5), 'kiin', .8, .4); ev(b(23), 'heart', .8); ev(b(24), 'freeze', 1);
  ev(b(26), 'impact', .9); hit(b(26), 26); ev(b(26) + .08, 'pipi', 1, .3); ev(b(26) - .08, 'brush', .6);
  for (const n of [1, 2, 4, 5]) ev(b(26) + b(n), 'ui', .5, .1);
  ev(b(33) - .08, 'brush', .6); ev(b(33), 'lid', .7, .3); ev(b(33.5), 'gulp', .6, .2); hit(b(33), 8);
  ev(b(37) - .08, 'brush', .4); ev(b(37), 'kitchen', 1); ev(b(37.5), 'ring', .5, .3);
  ev(b(47), 'paper', .7); ev(b(48.3), 'brush', .5, .3); ev(b(50), 'final', 1); hit(b(50), 12);
  return EV;
}

(async () => {
  LINES = await (await fetch('lines.json')).json();
  // the ElevenLabs take (vo/take1_edit.wav, checked with opuscar/tools/vo_critique.py): captions follow its line spans
  const TM = await (await fetch('vo/timing.json')).json(); LINES.forEach(L => { L.t = TM[L.id].t; L.d = TM[L.id].d; });
  WORDS = {};
  // the picture is on a 160 BPM grid cut to an earlier voice: map film time -> picture time through warp.json
  const WJ = await (await fetch('warp.json')).json(), WP = WJ.pts;
  const pw = (t, A, B_) => { for (let i = 0; i < WP.length - 1; i++) { const a = WP[i], b2 = WP[i + 1]; if (t <= b2[A]) return a[B_] + (b2[B_] - a[B_]) * (t - a[A]) / ((b2[A] - a[A]) || 1); } return WP.at(-1)[B_]; };
  const warp = t => pw(t, 0, 1), unwarp = t => pw(t, 1, 0);
  window.DUR = WJ.film_dur;
  await Promise.all(['couch', 'box', 'morning', 'eyes', 'phone', 'dinner', 'call'].map(load));
  for (const [n, f] of [['logo', 'lynxflow-wordmark'], ['icon', 'lynxflow-icon']]) await new Promise(r => { const im = new Image(); im.onload = () => { IMG[n] = im; r(); }; im.onerror = r; im.src = `img/${f}.png`; });
  for (const f of [`900 40px ${SERIF}`, `600 40px ${SERIF}`, `900 40px ${SANS}`, '40px Dela', 'italic 800 40px Barlow', '600 40px Barlow']) await document.fonts.load(f, 'チクタクグーシンハッピゴaA');
  await document.fonts.ready;
  if (IMG.phone) IMG.phoneH = halo(IMG.phone, 12);
  makeGrain();
  window.EV = buildEvents().map(e => ({ ...e, t: +unwarp(e.t).toFixed(4) }));
  window.TEXTS = () => TX.slice();
  window.render = tf => render(warp(tf), tf);
  window.READY = true;
})();

// The LynxFlow board: three devices on three copper islands (WATCH, BP CUFF, SCALE), each with its own APP chip,
// routes from every island to an empty hub footprint U1 in the centre, a NEW DEVICE footprint on the left,
// and one TIMELINE bus at the bottom with seven day pads. Units ≈ px at zoom 1 (board 900 × 1560).
import { measure, octi } from './geo.js';
import { chip, box } from './parts.js';

export const BOARD = { x0: 0, y0: 0, x1: 900, y1: 1560, r: 18, inset: 3 };
export const CLR = 4, VIA_R = 3, FENCE_R = 2.4;

// devices and islands
export const DEV = {
  watch: { c: [220, 300], island: [60, 130, 380, 500], out: [300, 380], app: [220, 455], label: 'WATCH' },
  cuff: { c: [680, 300], island: [520, 130, 840, 500], out: [600, 380], app: [680, 455], label: 'BP CUFF' },
  scale: { c: [700, 960], island: [540, 830, 850, 1110], out: [600, 900], app: [700, 1075], label: 'SCALE' },
};
export const U1 = { c: [450, 700], s: 80 };            // the empty hub footprint (half-size)
export const NEW1 = { c: [170, 930] };

const tr = (id, pts, w, extra = {}) => ({ id, pts, w, m: measure(pts), ...extra });
export const TRACES = [];
export const PADS = [], SILK = [], KEEP = [], DESIG = [], VIAS = [], LABELS = [];

// ---- device footprints (silk art + gold pads) ----
function watch([x, y]) {
  SILK.push({ circle: [x, y, 72], w: 3.2 }, { circle: [x, y, 60], w: 1.4 });
  SILK.push({ pts: box(x - 36, y - 126, x + 36, y - 74), w: 2.4 }, { pts: box(x - 36, y + 74, x + 36, y + 126), w: 2.4 });
  for (let k = 0; k < 3; k++) SILK.push({ pts: [[x - 28, y - 116 + k * 18], [x + 28, y - 116 + k * 18]], w: 1 }, { pts: [[x - 28, y + 88 + k * 18], [x + 28, y + 88 + k * 18]], w: 1 });
  SILK.push({ pts: [[x - 44, y + 6], [x - 22, y + 6], [x - 12, y - 22], [x, y + 30], [x + 10, y - 8], [x + 18, y + 6], [x + 44, y + 6]], w: 2.2 });   // a pulse trace on the face
  SILK.push({ pts: [[x + 74, y - 14], [x + 84, y - 14], [x + 84, y + 14], [x + 74, y + 14]], w: 2.4 });            // crown
  for (const [dx, dy] of [[-30, -30], [30, -30], [-30, 40], [30, 40]]) PADS.push({ x: x + dx, y: y + dy, r: 5, shape: 'round', hole: 2 });
}
function cuff([x, y]) {
  SILK.push({ pts: [[x - 110, y - 70], [x + 30, y - 70], [x + 50, y - 50], [x + 50, y + 50], [x + 30, y + 70], [x - 110, y + 70], [x - 110, y - 70]], w: 3.2 });   // the cuff
  for (let k = 0; k < 6; k++) SILK.push({ pts: [[x - 96 + k * 22, y - 56], [x - 96 + k * 22, y + 56]], w: 1 });
  SILK.push({ pts: octi([[x + 50, y], [x + 80, y], [x + 110, y + 30, 'd'], [x + 110, y + 70]]), w: 2.4 });                      // the tube
  SILK.push({ circle: [x + 110, y + 92, 22], w: 2.6 });                                                                       // the bulb
  SILK.push({ circle: [x + 110, y - 60, 30], w: 2.6 }, { pts: [[x + 110, y - 60], [x + 126, y - 76]], w: 2.2 });             // the gauge
  for (const [dx, dy] of [[-70, -30], [-70, 30], [0, -30], [0, 30]]) PADS.push({ x: x + dx, y: y + dy, w: 14, h: 22, shape: 'rect', r: 2 });
}
function scale([x, y]) {
  SILK.push({ pts: [[x - 110, y - 90], [x + 110, y - 90], [x + 130, y - 70], [x + 130, y + 70], [x + 110, y + 90], [x - 110, y + 90], [x - 130, y + 70], [x - 130, y - 70], [x - 110, y - 90]], w: 3.2 });
  SILK.push({ pts: box(x - 46, y - 70, x + 46, y - 30), w: 2 });                                                                // display
  for (const [dx, dy] of [[-100, -60], [100, -60], [-100, 60], [100, 60]]) PADS.push({ x: x + dx, y: y + dy, w: 26, h: 26, shape: 'rect', r: 4 });   // load cells
  SILK.push({ pts: [[x - 70, y + 20], [x - 30, y + 20]], w: 2 }, { pts: [[x + 30, y + 20], [x + 70, y + 20]], w: 2 });        // feet marks
}
watch(DEV.watch.c); cuff(DEV.cuff.c); scale(DEV.scale.c);

// ---- each island: a local trace from the device to its own APP chip, and a dead-end via ----
for (const [k, d] of Object.entries(DEV)) {
  const a = chip(d.app, 46, 14, 20, { sw: 1.6 }); PADS.push(...a.pads); SILK.push(...a.silk); KEEP.push(...a.keep);
  const out = d.out, local = octi([[out[0], out[1]], [out[0], d.app[1] - 0.01], [d.app[0] + 23, d.app[1]]]);
  TRACES.push(tr('local_' + k, local, 6));
  PADS.push({ x: out[0], y: out[1], r: 7, shape: 'round', hole: 3 });
  const dead = [d.app[0] - 23 - 40, d.app[1]];
  TRACES.push(tr('dead_' + k, [[d.app[0] - 23, d.app[1]], dead], 6));
  VIAS.push([dead[0], dead[1], 6, 2.6]);
  LABELS.push({ id: 'app_' + k, text: 'APP', x: d.app[0], y: d.app[1] + 22, cap: 16, sw: 2.2, align: 'center' });
  const [x0, y0, x1, y1] = d.island;
  LABELS.push({ id: 'dev_' + k, text: d.label, x: (x0 + x1) / 2, y: y0 + 8, cap: 22, sw: 2.6, align: 'center' });
}

// ---- the hub footprint U1 (empty until LYNXFLOW is plotted) and its pins ----
const [ux, uy] = U1.c, s = U1.s;
export const PIN = { top1: [410, uy - s], top2: [490, uy - s], right1: [ux + s, 660], right2: [ux + s, 740], left: [ux - s, 700], bottom: [ux, uy + s] };
for (const [k, p] of Object.entries(PIN)) PADS.push({ x: p[0], y: p[1], w: k.startsWith('top') || k === 'bottom' ? 16 : 26, h: k.startsWith('top') || k === 'bottom' ? 26 : 16, shape: 'rect', r: 2, id: 'u1' + k });
for (let i = -3; i <= 3; i++) for (const side of [-1, 1]) {      // the rest of the hub's pins: a quad package
  if (Math.abs(i) <= 1) continue;
  PADS.push({ x: ux + i * 20, y: uy + side * s, w: 10, h: 22, shape: 'rect', r: 2 }, { x: ux + side * s, y: uy + i * 20, w: 22, h: 10, shape: 'rect', r: 2 });
}
DESIG.push({ text: 'U1', x: ux + s + 18, y: uy - s - 30, cap: 14, align: 'left' });
export const HUB_SILK = { pts: box(ux - s + 16, uy - s + 16, ux + s - 16, uy + s - 16), w: 2.6, plot: 'hub' };
SILK.push(HUB_SILK, { circle: [ux - s + 32, uy - s + 32, 6], w: 2, plot: 'hub' });
LABELS.push({ id: 'hub', text: 'LYNXFLOW', x: ux, y: uy - 10, cap: 17, sw: 2.6, align: 'center' });
LABELS.push({ id: 'q', text: '?', x: ux, y: uy - 26, cap: 52, sw: 5, align: 'center' });

// ---- routes from every island to U1 (dark until the hub is in) ----
TRACES.push(tr('r_watch', octi([[300, 380], [300, 520], [410, 620, 'd']]), 7));
TRACES.push(tr('r_cuff', octi([[600, 380], [600, 520], [490, 620, 'd']]), 7));
TRACES.push(tr('r_scale', octi([[600, 900], [600, 820], [530, 740, 'd']]), 7));
TRACES.push(tr('r_new', octi([[170, 880], [170, 760], [230, 700, 'd'], [370, 700]]), 7));
// the new-device footprint: pads exist, its outline is plotted dashed when it is announced
for (const [dx, dy] of [[-40, 40], [40, 40], [-40, 100], [40, 100]]) PADS.push({ x: NEW1.c[0] + dx, y: NEW1.c[1] + dy, r: 6, shape: 'round', hole: 2.4 });
PADS.push({ x: 170, y: 880, r: 7, shape: 'round', hole: 3 });
SILK.push({ pts: box(NEW1.c[0] - 125, NEW1.c[1] - 70, NEW1.c[0] + 125, NEW1.c[1] + 160), w: 2.4, dash: [12, 9], plot: 'new' });
LABELS.push({ id: 'new', text: '+ NEW DEVICE', x: NEW1.c[0], y: NEW1.c[1] + 122, cap: 18, sw: 2.4, align: 'center' });

// ---- the timeline: U1 down to one bus, seven day pads ----
export const BUS_Y = 1260;
TRACES.push(tr('feed', [[ux, uy + s], [ux, BUS_Y]], 9));
TRACES.push(tr('busL', [[ux, BUS_Y], [110, BUS_Y]], 9));
TRACES.push(tr('busR', [[ux, BUS_Y], [790, BUS_Y]], 9));
export const DAYS = [];
'MTWTFSS'.split('').forEach((d, i) => {
  const x = 150 + i * 100, y = BUS_Y + 52;
  TRACES.push(tr('stub' + i, [[x, BUS_Y], [x, y]], 4));
  PADS.push({ x, y, r: 12, shape: 'round', hole: 4, id: 'day' + i });
  LABELS.push({ id: 'day' + i, text: d, x, y: y + 22, cap: 16, sw: 2.2, align: 'center' });
  DAYS.push({ x, y, i });
});
LABELS.push({ id: 'tl', text: '1 TIMELINE', x: 110, y: BUS_Y - 62, cap: 28, sw: 3, align: 'left' });
LABELS.push({ id: 'cta1', text: 'WHICH DEVICES', x: 450, y: 34, cap: 30, sw: 3.2, align: 'center' });
LABELS.push({ id: 'cta2', text: 'DO YOU USE?', x: 450, y: 78, cap: 30, sw: 3.2, align: 'center' });

// ---- board furniture: mounting holes, fiducials, island channels, decoupling parts as texture ----
export const HOLES = [[40, 40], [860, 40], [40, 1520], [860, 1520]], HOLE_R = 12;
export const FIDS = [[90, 1480], [810, 1480]], FID_R = 6;
export const CLEARLINES = Object.values(DEV).map(d => { const [x0, y0, x1, y1] = d.island; return { pts: box(x0, y0, x1, y1), w: 5 }; });
for (const [x, y] of [[140, 600], [300, 1150], [620, 1180], [780, 1180]]) { const c = chip([x, y], 22, 8, 10, { sw: 1 }); PADS.push(...c.pads); SILK.push(...c.silk); KEEP.push(...c.keep); }
export function fence() {
  const out = [];
  for (const d of Object.values(DEV)) { const [x0, y0, x1, y1] = d.island; for (let x = x0 + 12; x < x1; x += 22) out.push([x, y0 - 10], [x, y1 + 10]); for (let y = y0 + 12; y < y1; y += 22) out.push([x0 - 10, y], [x1 + 10, y]); }
  return out.filter(([x, y]) => !TRACES.some(t => t.id.startsWith('r_') && t.pts.some((p, i) => i && segDist([x, y], t.pts[i - 1], p) < 16)));
}
export function stitch() {
  const out = [];
  for (let x = 30; x < 880; x += 56) for (let y = 120; y < 1500; y += 56) {
    if (Object.values(DEV).some(d => { const [a, b, c, e] = d.island; return x > a - 24 && x < c + 24 && y > b - 24 && y < e + 24; })) continue;
    if (Math.abs(x - U1.c[0]) < 120 && Math.abs(y - U1.c[1]) < 120) continue;
    if (TRACES.some(t => t.pts.some((p, i) => i && segDist([x, y], t.pts[i - 1], p) < 24))) continue;
    if (PADS.some(p => Math.hypot(p.x - x, p.y - y) < 30)) continue;
    if (y > BUS_Y - 90 && y < BUS_Y + 110) continue;
    if (y < 110) continue;
    out.push([x, y]);
  }
  return out;
}
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
export const byId = id => TRACES.find(t => t.id === id);
